import { LazyMotion, Mdiv, Mh1, Mp, domAnimation } from '@/lib/motion';
import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Landing,
});

function Landing() {
  return (
    <>
      <div className="grain" aria-hidden="true" />
      <main className="relative z-10 min-h-screen">
        {/* Top nav */}
        <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-8 md:px-12">
          <span className="font-display text-xl italic">Eagles Hunt</span>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/demo" className="link-underline">
              Templates
            </Link>
            <Link to="/login" className="link-underline">
              Log in
            </Link>
            <Link to="/signup" className="btn-primary">
              Get started
            </Link>
          </div>
        </nav>

        {/* Hero — asymmetric editorial */}
        <LazyMotion features={domAnimation}>
          <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 pt-20 pb-32 md:grid-cols-12 md:px-12 md:pt-32">
            <div className="md:col-span-1 md:pt-4">
              <span className="section-mark hidden md:inline">§ I.</span>
            </div>

            <div className="md:col-span-7">
              <Mp
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.2, 0.6, 0.2, 1] }}
                className="eyebrow mb-8"
              >
                The resume, reconsidered
              </Mp>

              <Mh1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.08, ease: [0.2, 0.6, 0.2, 1] }}
                className="font-display text-balance text-5xl font-medium leading-[0.95] tracking-tight md:text-7xl lg:text-8xl"
                style={{ fontVariationSettings: '"opsz" 96' }}
              >
                Write a résumé that{' '}
                <em className="text-[var(--terracotta)]">reads like a person.</em>
              </Mh1>

              <Mp
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16, ease: [0.2, 0.6, 0.2, 1] }}
                className="mt-10 max-w-xl text-lg leading-relaxed text-[var(--ink)]/80"
              >
                Upload a PDF. We parse it, you edit it, the typography sorts itself out. Two
                templates that do the heavy lifting — and a PDF that prints the way it looked on
                screen.
              </Mp>

              <Mdiv
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.24, ease: [0.2, 0.6, 0.2, 1] }}
                className="mt-12 flex flex-wrap items-center gap-4"
              >
                <Link to="/signup" className="btn-primary">
                  Start writing →
                </Link>
                <Link to="/demo" className="btn-ghost">
                  See the templates
                </Link>
              </Mdiv>
            </div>

            <div className="md:col-span-4 md:pl-8">
              <Mdiv
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1, delay: 0.4 }}
                className="border-l border-[var(--rule)] pl-6"
              >
                <p className="eyebrow mb-3">No. 01</p>
                <p className="font-display text-2xl italic leading-snug">
                  "The first algorithm intended to be carried out by a machine."
                </p>
                <p className="mt-3 font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
                  — sample resume entry
                </p>
              </Mdiv>
            </div>
          </section>
        </LazyMotion>

        {/* Three columns — what it does */}
        <section className="border-t border-[var(--rule)] bg-[var(--paper-2)]">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px bg-[var(--rule)] px-0 md:grid-cols-3 md:px-0">
            {[
              {
                num: '01',
                title: 'Import',
                body: 'Drop your existing PDF or DOCX. We pull out contact, experience, education, and skills automatically.',
              },
              {
                num: '02',
                title: 'Edit',
                body: 'Type into structured fields. The preview updates as you write — what you see is exactly what gets printed.',
              },
              {
                num: '03',
                title: 'Export',
                body: 'A polished PDF in either the Modern or Classic template. Letter-sized, ATS-friendly, ready to send.',
              },
            ].map((c) => (
              <div key={c.num} className="bg-[var(--paper-2)] p-10 md:p-12">
                <p className="font-mono-tab text-xs tracking-widest text-[var(--terracotta)]">
                  {c.num}
                </p>
                <h3 className="mt-6 font-display text-3xl">{c.title}</h3>
                <p className="mt-4 leading-relaxed text-[var(--ink)]/80">{c.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing CTA — quiet, confident */}
        <section className="mx-auto max-w-3xl px-6 py-32 text-center md:px-12">
          <p className="eyebrow mb-6">Ready when you are</p>
          <h2 className="font-display text-balance text-4xl font-medium leading-tight md:text-5xl">
            Your résumé deserves the same care <em>you put into the work.</em>
          </h2>
          <div className="mt-10">
            <Link to="/signup" className="btn-primary">
              Begin →
            </Link>
          </div>
        </section>

        <footer className="border-t border-[var(--rule)] py-8 text-center font-mono-tab text-xs uppercase tracking-widest text-[var(--muted)]">
          Eagles Hunt · 2026 · Made with care
        </footer>
      </main>
    </>
  );
}
