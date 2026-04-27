import type { ResumeContent } from '@eh/schema';
import { ClassicTemplate, ModernTemplate } from '@eh/templates';
import { Link, createFileRoute } from '@tanstack/react-router';
import '@eh/templates/styles.css';

const SAMPLE: ResumeContent = {
  contact: {
    fullName: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '+1 (555) 010-0100',
    location: 'London, UK',
    links: [
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/ada' },
      { label: 'GitHub', url: 'https://github.com/ada' },
    ],
  },
  summary:
    "Mathematician and the world's first programmer. Designed an algorithm intended for use by a mechanical computer.",
  experience: [
    {
      id: 'exp-1',
      title: 'Programmer',
      company: 'Analytical Engines Ltd.',
      location: 'London, UK',
      startDate: '2024-01',
      endDate: null,
      bullets: [
        'Designed the first algorithm intended to be carried out by a machine.',
        "Translated and annotated Menabrea's memoir on the Analytical Engine, adding seven appendices.",
        'Pioneered the concept of a general-purpose computing device.',
      ],
    },
    {
      id: 'exp-2',
      title: 'Tutor in Mathematics',
      company: 'University of London',
      startDate: '2020-09',
      endDate: '2023-12',
      bullets: [
        'Taught calculus and analytical geometry to undergraduate students.',
        'Authored two textbooks on differential equations.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: 'Cambridge University',
      degree: 'B.Sc.',
      field: 'Computer Science',
      startDate: '2020-09',
      endDate: '2024-06',
    },
  ],
  skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Python', 'Machine Learning'],
  projects: [
    {
      id: 'proj-1',
      name: 'Difference Engine',
      description: 'A mechanical computer designed to compute polynomial functions.',
      bullets: [
        'Designed the gear assembly and storage mechanism.',
        'Documented the operating procedure in a 200-page manual.',
      ],
    },
  ],
  certifications: [
    {
      id: 'cert-1',
      name: 'Certified Algorithm Designer',
      issuer: 'Royal Society',
      date: '2024-03',
    },
  ],
};

export const Route = createFileRoute('/demo')({
  component: function Demo() {
    return (
      <div className="min-h-screen bg-zinc-100">
        <header className="border-b bg-white px-8 py-4">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <Link to="/" className="font-bold">
              ← Eagles Hunt
            </Link>
            <p className="text-sm text-zinc-600">Template preview · Sample data</p>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-8">
          <h1 className="mb-2 text-2xl font-bold">Resume templates</h1>
          <p className="mb-6 text-zinc-600">
            Below are the two templates that ship with V1, rendered with sample resume data. These
            are the same React components used to render the live editor preview AND the exported
            PDF — so what you see is what you get.
          </p>

          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 text-lg font-semibold">Modern</h2>
              <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
                <div className="origin-top scale-[0.65] [transform-origin:top_left]">
                  <ModernTemplate content={SAMPLE} />
                </div>
              </div>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Classic</h2>
              <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
                <div className="origin-top scale-[0.65] [transform-origin:top_left]">
                  <ClassicTemplate content={SAMPLE} />
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    );
  },
});
