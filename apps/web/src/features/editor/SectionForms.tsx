import type { ResumeContent } from '@eh/schema';
import { nanoid } from 'nanoid';
import type { Control, UseFormRegister, UseFormSetValue, UseFormWatch } from 'react-hook-form';
import { useFieldArray, useWatch } from 'react-hook-form';

type FormValues = ResumeContent;

interface Props {
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
}

export function SectionForms({ register, control, setValue, watch }: Props) {
  return (
    <div className="space-y-0">
      <ContactSection register={register} />
      <SummarySection register={register} />
      <ExperienceSection register={register} control={control} setValue={setValue} watch={watch} />
      <EducationSection register={register} control={control} />
      <SkillsSection register={register} control={control} setValue={setValue} watch={watch} />
      <ProjectsSection register={register} control={control} />
      <CertificationsSection register={register} control={control} />
    </div>
  );
}

function ContactSection({ register }: { register: UseFormRegister<FormValues> }) {
  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <legend className="font-display text-2xl font-semibold mb-4">Contact</legend>
      <div className="grid grid-cols-2 gap-6">
        <input className="field" placeholder="Full name" {...register('contact.fullName')} />
        <input className="field" placeholder="Email" {...register('contact.email')} />
        <input className="field" placeholder="Phone" {...register('contact.phone')} />
        <input className="field" placeholder="Location" {...register('contact.location')} />
      </div>
    </fieldset>
  );
}

function SummarySection({ register }: { register: UseFormRegister<FormValues> }) {
  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <legend className="font-display text-2xl font-semibold mb-4">Summary</legend>
      <textarea
        rows={4}
        className="field"
        placeholder="A short professional summary…"
        {...register('summary')}
      />
    </fieldset>
  );
}

function ExperienceSection({
  register,
  control,
  setValue,
  watch,
}: {
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: 'experience' });
  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <div className="flex items-center justify-between mb-4">
        <legend className="font-display text-2xl font-semibold">Experience</legend>
        <button
          type="button"
          className="link-underline text-sm text-[var(--violet-soft)]"
          onClick={() =>
            append({
              id: nanoid(10),
              company: '',
              title: '',
              startDate: '2024-01',
              endDate: null,
              bullets: [],
            })
          }
        >
          + Add role
        </button>
      </div>
      <div className="mt-3 space-y-8">
        {fields.map((f, i) => (
          <div
            key={f.id}
            className="space-y-4 border-l-2 border-[var(--violet)] pl-4"
            style={{ borderColor: 'color-mix(in oklab, var(--violet) 40%, transparent)' }}
          >
            <div className="grid grid-cols-2 gap-6">
              <input className="field" placeholder="Title" {...register(`experience.${i}.title`)} />
              <input
                className="field"
                placeholder="Company"
                {...register(`experience.${i}.company`)}
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <input
                className="field"
                placeholder="Start (YYYY-MM)"
                {...register(`experience.${i}.startDate`)}
              />
              <input
                className="field"
                placeholder="End (YYYY-MM, blank = present)"
                {...register(`experience.${i}.endDate`, {
                  setValueAs: (v: unknown) => (v === '' ? null : v),
                })}
              />
            </div>
            <BulletEditor index={i} setValue={setValue} watch={watch} />
            <button
              type="button"
              className="text-sm text-[var(--pink)] link-underline"
              onClick={() => remove(i)}
            >
              Remove role
            </button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function BulletEditor({
  index,
  setValue,
  watch,
}: {
  index: number;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
}) {
  const bullets: string[] =
    (watch(`experience.${index}.bullets` as const) as string[] | undefined) ?? [];

  const updateBullet = (j: number, val: string) => {
    const next = bullets.map((b, bi) => (bi === j ? val : b));
    setValue(
      `experience.${index}.bullets` as const,
      next as ResumeContent['experience'][number]['bullets'],
      {
        shouldDirty: true,
      },
    );
  };

  const addBullet = () => {
    setValue(
      `experience.${index}.bullets` as const,
      [...bullets, ''] as ResumeContent['experience'][number]['bullets'],
      {
        shouldDirty: true,
      },
    );
  };

  const removeBullet = (j: number) => {
    setValue(
      `experience.${index}.bullets` as const,
      bullets.filter((_, bi) => bi !== j) as ResumeContent['experience'][number]['bullets'],
      { shouldDirty: true },
    );
  };

  return (
    <div className="space-y-2">
      {bullets.map((b, j) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable index for primitive list
        <div key={j} className="flex gap-3 items-center">
          <input
            className="field flex-1"
            placeholder="Bullet"
            value={b}
            onChange={(e) => updateBullet(j, e.target.value)}
          />
          <button
            type="button"
            className="text-[var(--pink)] hover:text-[var(--pink-soft)]"
            onClick={() => removeBullet(j)}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        className="link-underline text-sm text-[var(--violet-soft)]"
        onClick={addBullet}
      >
        + Bullet
      </button>
    </div>
  );
}

function EducationSection({
  register,
  control,
}: {
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: 'education' });
  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <div className="flex items-center justify-between mb-4">
        <legend className="font-display text-2xl font-semibold">Education</legend>
        <button
          type="button"
          className="link-underline text-sm text-[var(--violet-soft)]"
          onClick={() =>
            append({
              id: nanoid(10),
              school: '',
              degree: '',
              startDate: '2020-09',
              endDate: '2024-06',
            })
          }
        >
          + Add education
        </button>
      </div>
      <div className="mt-3 space-y-8">
        {fields.map((f, i) => (
          <div
            key={f.id}
            className="space-y-4 border-l-2 pl-4"
            style={{ borderColor: 'color-mix(in oklab, var(--cyan) 40%, transparent)' }}
          >
            <div className="grid grid-cols-2 gap-6">
              <input
                className="field"
                placeholder="School"
                {...register(`education.${i}.school`)}
              />
              <input
                className="field"
                placeholder="Degree"
                {...register(`education.${i}.degree`)}
              />
            </div>
            <input
              className="field"
              placeholder="Field (optional)"
              {...register(`education.${i}.field`)}
            />
            <div className="grid grid-cols-2 gap-6">
              <input
                className="field"
                placeholder="Start"
                {...register(`education.${i}.startDate`)}
              />
              <input
                className="field"
                placeholder="End"
                {...register(`education.${i}.endDate`, {
                  setValueAs: (v: unknown) => (v === '' ? null : v),
                })}
              />
            </div>
            <button
              type="button"
              className="text-sm text-[var(--pink)] link-underline"
              onClick={() => remove(i)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function SkillsSection({
  control,
  setValue,
}: {
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
  setValue: UseFormSetValue<FormValues>;
  watch: UseFormWatch<FormValues>;
}) {
  const skills: string[] = (useWatch({ control, name: 'skills' }) as string[] | undefined) ?? [];

  const updateSkill = (i: number, val: string) => {
    const next = skills.map((s, si) => (si === i ? val : s));
    setValue('skills', next as ResumeContent['skills'], { shouldDirty: true });
  };

  const addSkill = () => {
    setValue('skills', [...skills, ''] as ResumeContent['skills'], { shouldDirty: true });
  };

  const removeSkill = (i: number) => {
    setValue('skills', skills.filter((_, si) => si !== i) as ResumeContent['skills'], {
      shouldDirty: true,
    });
  };

  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <div className="flex items-center justify-between mb-4">
        <legend className="font-display text-2xl font-semibold">Skills</legend>
        <button
          type="button"
          className="link-underline text-sm text-[var(--violet-soft)]"
          onClick={addSkill}
        >
          + Add skill
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4">
        {skills.map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: stable index for primitive list
          <div key={i} className="flex gap-2 items-center">
            <input
              className="field flex-1"
              value={s}
              onChange={(e) => updateSkill(i, e.target.value)}
            />
            <button
              type="button"
              className="text-[var(--pink)] hover:text-[var(--pink-soft)]"
              onClick={() => removeSkill(i)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function ProjectsSection({
  register,
  control,
}: {
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: 'projects' });
  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <div className="flex items-center justify-between mb-4">
        <legend className="font-display text-2xl font-semibold">Projects</legend>
        <button
          type="button"
          className="link-underline text-sm text-[var(--violet-soft)]"
          onClick={() => append({ id: nanoid(10), name: '', description: '', bullets: [] })}
        >
          + Add project
        </button>
      </div>
      <div className="mt-3 space-y-8">
        {fields.map((f, i) => (
          <div
            key={f.id}
            className="space-y-4 border-l-2 pl-4"
            style={{ borderColor: 'color-mix(in oklab, var(--lime) 40%, transparent)' }}
          >
            <div className="grid grid-cols-2 gap-6">
              <input className="field" placeholder="Name" {...register(`projects.${i}.name`)} />
              <input
                className="field"
                placeholder="URL (optional)"
                {...register(`projects.${i}.url`)}
              />
            </div>
            <textarea
              className="field"
              rows={2}
              placeholder="Description"
              {...register(`projects.${i}.description`)}
            />
            <button
              type="button"
              className="text-sm text-[var(--pink)] link-underline"
              onClick={() => remove(i)}
            >
              Remove
            </button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}

function CertificationsSection({
  register,
  control,
}: {
  register: UseFormRegister<FormValues>;
  control: Control<FormValues>;
}) {
  const { fields, append, remove } = useFieldArray({ control, name: 'certifications' });
  return (
    <fieldset className="border-b border-[var(--rule)] pb-10 mb-10">
      <div className="flex items-center justify-between mb-4">
        <legend className="font-display text-2xl font-semibold">Certifications</legend>
        <button
          type="button"
          className="link-underline text-sm text-[var(--violet-soft)]"
          onClick={() => append({ id: nanoid(10), name: '', issuer: '', date: '2024-01' })}
        >
          + Add certification
        </button>
      </div>
      <div className="mt-3 space-y-4">
        {fields.map((f, i) => (
          <div key={f.id} className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 items-end">
            <input className="field" placeholder="Name" {...register(`certifications.${i}.name`)} />
            <input
              className="field"
              placeholder="Issuer"
              {...register(`certifications.${i}.issuer`)}
            />
            <input
              className="field w-28"
              placeholder="YYYY-MM"
              {...register(`certifications.${i}.date`)}
            />
            <button
              type="button"
              className="text-[var(--pink)] hover:text-[var(--pink-soft)] pb-2"
              onClick={() => remove(i)}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
