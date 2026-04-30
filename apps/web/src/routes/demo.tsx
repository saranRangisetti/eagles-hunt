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
      <main className="relative min-h-screen overflow-hidden">
        <div className="orb left-[-10%] top-[-5%] h-[400px] w-[400px] bg-[var(--violet)]" />
        <div className="orb right-[-10%] bottom-[-5%] h-[400px] w-[400px] bg-[var(--cyan)]" />
        <div className="noise" aria-hidden />

        <header className="relative z-10 border-b border-[var(--rule)] bg-[color-mix(in_oklab,var(--bg)_80%,transparent)] backdrop-blur-xl">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 md:px-12">
            <Link to="/" className="font-display text-lg font-semibold gradient-text">
              ← Eagles Hunt
            </Link>
            <p className="font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
              Templates · Sample data
            </p>
          </div>
        </header>

        <section className="relative z-10 mx-auto max-w-6xl px-6 py-16 md:px-12 md:py-24">
          <span className="chip" data-color="amber">
            § Templates
          </span>
          <h1 className="font-display mt-4 text-balance text-5xl font-semibold leading-tight md:text-6xl">
            Two templates, <span className="gradient-text">written by hand.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-[var(--text-2)]">
            These are the same React components used to render the live editor preview AND the
            exported PDF. What you see is what you get.
          </p>

          <div className="mt-16 grid gap-8 lg:grid-cols-2">
            <div className="glass card-hover relative overflow-hidden p-6">
              <div className="absolute inset-0 rounded-[1rem] bg-gradient-to-br from-[var(--violet)] via-transparent to-[var(--cyan)] opacity-10 pointer-events-none" />
              <div className="relative z-10 mb-6 flex items-baseline justify-between">
                <div>
                  <span className="chip" data-color="violet">
                    01
                  </span>
                  <h2 className="font-display mt-2 text-3xl font-semibold">Modern</h2>
                </div>
              </div>
              <div className="relative z-10 overflow-hidden rounded-lg border border-[var(--rule)] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                <div
                  className="origin-top-left scale-[0.6]"
                  style={{ width: '167%', height: '650px', overflow: 'hidden' }}
                >
                  <ModernTemplate content={SAMPLE} />
                </div>
              </div>
              <p className="relative z-10 mt-4 text-sm leading-relaxed text-[var(--text-2)]">
                Clean single-column layout. Sans-serif. Best for engineering, design, and
                tech-adjacent roles where ATS readability matters.
              </p>
            </div>

            <div className="glass card-hover relative overflow-hidden p-6">
              <div className="absolute inset-0 rounded-[1rem] bg-gradient-to-br from-[var(--pink)] via-transparent to-[var(--amber)] opacity-10 pointer-events-none" />
              <div className="relative z-10 mb-6 flex items-baseline justify-between">
                <div>
                  <span className="chip" data-color="amber">
                    02
                  </span>
                  <h2 className="font-display mt-2 text-3xl font-semibold">Classic</h2>
                </div>
              </div>
              <div className="relative z-10 overflow-hidden rounded-lg border border-[var(--rule)] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
                <div
                  className="origin-top-left scale-[0.6]"
                  style={{ width: '167%', height: '650px', overflow: 'hidden' }}
                >
                  <ClassicTemplate content={SAMPLE} />
                </div>
              </div>
              <p className="relative z-10 mt-4 text-sm leading-relaxed text-[var(--text-2)]">
                Two-column with sidebar for skills and credentials. Serif. Traditional, lawyerly,
                well-suited to consulting and academia.
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  },
});
