import { LazyMotion, Marticle, Mdiv, Mh1, Mp, domAnimation } from '@/lib/motion';
import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Landing,
});

function Landing() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Orbs */}
      <div className="orb left-[-10%] top-[-10%] h-[600px] w-[600px] bg-[var(--violet)]" />
      <div className="orb right-[-15%] top-[20%] h-[500px] w-[500px] bg-[var(--pink)]" />
      <div className="orb bottom-[-20%] left-[20%] h-[700px] w-[700px] bg-[var(--cyan)]" />
      <div className="noise" aria-hidden />

      {/* Nav */}
      <nav className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-6 md:px-12">
        <span className="font-display text-2xl font-semibold gradient-text">Eagles Hunt</span>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/demo" className="link-underline">
            Templates
          </Link>
          <Link to="/login" className="link-underline">
            Log in
          </Link>
          <Link to="/signup" className="btn-primary">
            Get started →
          </Link>
        </div>
      </nav>

      <LazyMotion features={domAnimation}>
        {/* Hero */}
        <section className="relative z-10 mx-auto max-w-6xl px-6 pt-20 pb-32 md:px-12 md:pt-32">
          <Mdiv
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex"
          >
            <span className="chip" data-color="violet">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--violet)] animate-pulse" />
              9,300+ jobs · 6,200 from Workday
            </span>
          </Mdiv>

          <Mh1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="font-display text-balance text-6xl font-semibold leading-[0.95] md:text-8xl"
          >
            Build a résumé.
            <br />
            <span className="gradient-text">Land the job.</span>
          </Mh1>

          <Mp
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-[var(--text-2)]"
          >
            Upload your résumé. Browse 9,000+ live jobs from Greenhouse, Lever, and Workday.
            Auto-fill applications with one click. All in one place.
          </Mp>

          <Mdiv
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Link to="/signup" className="btn-primary">
              Start free →
            </Link>
            <Link to="/demo" className="btn-ghost">
              View templates
            </Link>
          </Mdiv>
        </section>

        {/* Bento feature grid */}
        <section className="relative z-10 mx-auto max-w-6xl px-6 pb-32 md:px-12">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:grid-rows-2">
            {/* Big — Editor */}
            <Marticle
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="glass card-hover relative overflow-hidden p-8 md:col-span-2 md:row-span-2"
            >
              <span className="chip" data-color="violet">
                01 · Editor
              </span>
              <h3 className="font-display mt-6 text-4xl font-semibold leading-tight">
                <span className="gradient-text">Live preview.</span> Auto-saving. Two templates.
              </h3>
              <p className="mt-4 max-w-md text-[var(--text-2)]">
                Type into structured fields. The PDF preview updates as you write. Export when
                you're done — what you see is exactly what's printed.
              </p>
              <div className="absolute right-[-40px] bottom-[-40px] h-64 w-64 rounded-full bg-gradient-to-br from-[var(--violet)] via-[var(--pink)] to-[var(--amber)] opacity-30 blur-3xl" />
            </Marticle>

            <Marticle
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="glass card-hover p-6"
            >
              <span className="chip" data-color="cyan">
                02 · Import
              </span>
              <h3 className="font-display mt-4 text-2xl font-semibold">PDF or DOCX.</h3>
              <p className="mt-2 text-sm text-[var(--text-2)]">
                We parse it into structured fields. You review and ship.
              </p>
            </Marticle>

            <Marticle
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="glass card-hover p-6"
            >
              <span className="chip" data-color="lime">
                03 · Jobs
              </span>
              <h3 className="font-display mt-4 text-2xl font-semibold">9,000+ live.</h3>
              <p className="mt-2 text-sm text-[var(--text-2)]">
                Greenhouse, Lever, Workday — refreshed daily.
              </p>
            </Marticle>

            <Marticle
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="glass card-hover p-6 md:col-span-2"
            >
              <div className="flex items-center justify-between">
                <span className="chip" data-color="pink">
                  04 · Auto-fill
                </span>
                <span className="chip" data-color="amber">
                  Chrome extension
                </span>
              </div>
              <h3 className="font-display mt-4 text-2xl font-semibold">One click. Form filled.</h3>
              <p className="mt-2 max-w-md text-sm text-[var(--text-2)]">
                Open any application page on Greenhouse, Lever, or Workday — the extension fills
                your contact info, work history, and links from your saved résumé.
              </p>
            </Marticle>
          </div>
        </section>
      </LazyMotion>

      {/* Closing CTA */}
      <section className="relative z-10 mx-auto max-w-4xl px-6 pb-32 text-center md:px-12">
        <h2 className="font-display text-balance text-5xl font-semibold leading-tight md:text-6xl">
          Ready to apply <span className="gradient-text-cool">at speed?</span>
        </h2>
        <div className="mt-10 flex justify-center gap-4">
          <Link to="/signup" className="btn-primary">
            Sign up — free
          </Link>
        </div>
      </section>

      <footer className="relative z-10 border-t border-[var(--rule)] py-8 text-center font-mono-tab text-xs uppercase tracking-widest text-[var(--text-3)]">
        Eagles Hunt · 2026
      </footer>
    </main>
  );
}
