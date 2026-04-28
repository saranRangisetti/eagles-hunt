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
    <div className="space-y-8">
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
    <fieldset className="space-y-2">
      <legend className="text-lg font-semibold">Contact</legend>
      <input
        className="w-full rounded border px-3 py-2"
        placeholder="Full name"
        {...register('contact.fullName')}
      />
      <input
        className="w-full rounded border px-3 py-2"
        placeholder="Email"
        {...register('contact.email')}
      />
      <input
        className="w-full rounded border px-3 py-2"
        placeholder="Phone"
        {...register('contact.phone')}
      />
      <input
        className="w-full rounded border px-3 py-2"
        placeholder="Location"
        {...register('contact.location')}
      />
    </fieldset>
  );
}

function SummarySection({ register }: { register: UseFormRegister<FormValues> }) {
  return (
    <fieldset>
      <legend className="text-lg font-semibold">Summary</legend>
      <textarea
        rows={4}
        className="w-full rounded border px-3 py-2"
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
    <fieldset>
      <div className="flex items-center justify-between">
        <legend className="text-lg font-semibold">Experience</legend>
        <button
          type="button"
          className="text-sm text-blue-700 underline"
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
          Add role
        </button>
      </div>
      <div className="mt-3 space-y-4">
        {fields.map((f, i) => (
          <div key={f.id} className="space-y-2 rounded border p-3">
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="Title"
              {...register(`experience.${i}.title`)}
            />
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="Company"
              {...register(`experience.${i}.company`)}
            />
            <div className="flex gap-2">
              <input
                className="flex-1 rounded border px-3 py-2"
                placeholder="Start (YYYY-MM)"
                {...register(`experience.${i}.startDate`)}
              />
              <input
                className="flex-1 rounded border px-3 py-2"
                placeholder="End (YYYY-MM, blank = present)"
                {...register(`experience.${i}.endDate`, {
                  setValueAs: (v: unknown) => (v === '' ? null : v),
                })}
              />
            </div>
            <BulletEditor index={i} setValue={setValue} watch={watch} />
            <button type="button" className="text-sm text-red-600" onClick={() => remove(i)}>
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
    <div className="space-y-1">
      {bullets.map((b, j) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: stable index for primitive list
        <div key={j} className="flex gap-2">
          <input
            className="flex-1 rounded border px-3 py-2"
            placeholder="Bullet"
            value={b}
            onChange={(e) => updateBullet(j, e.target.value)}
          />
          <button type="button" className="text-red-600" onClick={() => removeBullet(j)}>
            ×
          </button>
        </div>
      ))}
      <button type="button" className="text-sm text-blue-700 underline" onClick={addBullet}>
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
    <fieldset>
      <div className="flex items-center justify-between">
        <legend className="text-lg font-semibold">Education</legend>
        <button
          type="button"
          className="text-sm text-blue-700 underline"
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
          Add education
        </button>
      </div>
      <div className="mt-3 space-y-3">
        {fields.map((f, i) => (
          <div key={f.id} className="space-y-2 rounded border p-3">
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="School"
              {...register(`education.${i}.school`)}
            />
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="Degree"
              {...register(`education.${i}.degree`)}
            />
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="Field (optional)"
              {...register(`education.${i}.field`)}
            />
            <div className="flex gap-2">
              <input
                className="flex-1 rounded border px-3 py-2"
                placeholder="Start"
                {...register(`education.${i}.startDate`)}
              />
              <input
                className="flex-1 rounded border px-3 py-2"
                placeholder="End"
                {...register(`education.${i}.endDate`, {
                  setValueAs: (v: unknown) => (v === '' ? null : v),
                })}
              />
            </div>
            <button type="button" className="text-sm text-red-600" onClick={() => remove(i)}>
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
    <fieldset>
      <div className="flex items-center justify-between">
        <legend className="text-lg font-semibold">Skills</legend>
        <button type="button" className="text-sm text-blue-700 underline" onClick={addSkill}>
          Add skill
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {skills.map((s, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: stable index for primitive list
          <div key={i} className="flex gap-2">
            <input
              className="flex-1 rounded border px-3 py-2"
              value={s}
              onChange={(e) => updateSkill(i, e.target.value)}
            />
            <button type="button" className="text-red-600" onClick={() => removeSkill(i)}>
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
    <fieldset>
      <div className="flex items-center justify-between">
        <legend className="text-lg font-semibold">Projects</legend>
        <button
          type="button"
          className="text-sm text-blue-700 underline"
          onClick={() => append({ id: nanoid(10), name: '', description: '', bullets: [] })}
        >
          Add project
        </button>
      </div>
      <div className="mt-3 space-y-3">
        {fields.map((f, i) => (
          <div key={f.id} className="space-y-2 rounded border p-3">
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="Name"
              {...register(`projects.${i}.name`)}
            />
            <input
              className="w-full rounded border px-3 py-2"
              placeholder="URL (optional)"
              {...register(`projects.${i}.url`)}
            />
            <textarea
              className="w-full rounded border px-3 py-2"
              rows={2}
              placeholder="Description"
              {...register(`projects.${i}.description`)}
            />
            <button type="button" className="text-sm text-red-600" onClick={() => remove(i)}>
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
    <fieldset>
      <div className="flex items-center justify-between">
        <legend className="text-lg font-semibold">Certifications</legend>
        <button
          type="button"
          className="text-sm text-blue-700 underline"
          onClick={() => append({ id: nanoid(10), name: '', issuer: '', date: '2024-01' })}
        >
          Add certification
        </button>
      </div>
      <div className="mt-3 space-y-2">
        {fields.map((f, i) => (
          <div key={f.id} className="flex gap-2">
            <input
              className="flex-1 rounded border px-3 py-2"
              placeholder="Name"
              {...register(`certifications.${i}.name`)}
            />
            <input
              className="flex-1 rounded border px-3 py-2"
              placeholder="Issuer"
              {...register(`certifications.${i}.issuer`)}
            />
            <input
              className="w-32 rounded border px-3 py-2"
              placeholder="YYYY-MM"
              {...register(`certifications.${i}.date`)}
            />
            <button type="button" className="text-red-600" onClick={() => remove(i)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </fieldset>
  );
}
