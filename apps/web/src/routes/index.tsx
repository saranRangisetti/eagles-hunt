import { Link, createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/')({
  component: Landing,
});

function Mark({ size = 26 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 26 26"
      fill="none"
      role="img"
      style={{ width: size, height: size, flex: 'none' }}
    >
      <title>Eagles Hunt</title>
      <rect width="26" height="26" rx="8" fill="#1D1D1F" />
      <path d="M13 7.2 L19.2 18.4 L13 15 L6.8 18.4 Z" fill="#fff" />
    </svg>
  );
}

function Landing() {
  return (
    <>
      {/* NAV */}
      <nav className="nav">
        <div className="nav-in">
          <Link to="/" className="brand">
            <Mark />
            Eagles Hunt
          </Link>
          <div className="nav-links">
            <a href="#features">Features</a>
            <a href="#extension">Extension</a>
            <Link to="/demo">Templates</Link>
            <a href="#cta">Pricing</a>
          </div>
          <div className="row" style={{ gap: 18 }}>
            <Link to="/login" style={{ fontSize: 14, color: 'var(--text-2)' }}>
              Sign in
            </Link>
            <Link to="/signup" className="btn btn-primary btn-sm">
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO — Direction C, layered product */}
      <header className="heroC">
        <div className="wrap">
          <div className="heroC-grid">
            <div>
              <div className="eyebrow rise d1">Résumés · Matches · One-click apply</div>
              <h1 className="rise d2" style={{ marginTop: 16 }}>
                Every job gets
                <br />
                your best résumé.
              </h1>
              <p className="lead rise d3">
                Eagles Hunt keeps a library of tailored résumés, scores each against the role, and
                applies for you — without the copy-paste marathon.
              </p>
              <div className="cta-row rise d4">
                <Link to="/signup" className="btn btn-primary btn-lg">
                  Get started — free
                </Link>
                <a href="#features" className="btn-link" style={{ fontSize: 18 }}>
                  Take the tour <span className="arr">→</span>
                </a>
              </div>
              <div className="pill-row rise d5">
                <span className="chip">
                  <span className="tick">✓</span> Honest match scores
                </span>
                <span className="chip">
                  <span className="tick">✓</span> ATS-safe exports
                </span>
                <span className="chip">
                  <span className="tick">✓</span> Works on any board
                </span>
              </div>
            </div>

            <div className="rise d4">
              <div className="compose">
                <div className="frame">
                  <div className="frame-bar">
                    <div className="tl">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="url">
                      <span>app.eagleshunt.com/editor</span>
                    </div>
                    <div style={{ width: 54 }} />
                  </div>
                  <div className="editor2">
                    <div className="ef">
                      <span className="seg">Experience · bullet 2</span>
                      <div>
                        <div className="lbl">Tailored to: Senior PM — Stripe</div>
                        <div className="inp area focus">
                          Led a 6-person squad to ship a billing migration that lifted activation
                          23% and cut churn for 40k merchants.
                        </div>
                      </div>
                      <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                        <span className="score good">
                          <span className="dot" />
                          +12 match
                        </span>
                        <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                          + billing, activation
                        </span>
                      </div>
                    </div>
                    <div className="ep">
                      <div className="pbar">
                        <span className="seg">Live preview</span>
                        <span className="score good">
                          <span className="dot" />
                          94
                        </span>
                      </div>
                      <div className="paper2">
                        <div className="pn">Jordan Avery</div>
                        <div className="pr">Senior Product Manager</div>
                        <div className="pl" style={{ width: '82%', marginTop: 12 }} />
                        <div className="pl" style={{ width: '94%' }} />
                        <div className="pl hl" style={{ width: '88%' }} />
                        <div className="pl hl" style={{ width: '70%' }} />
                        <div className="pl" style={{ width: '90%', marginTop: 12 }} />
                        <div className="pl" style={{ width: '58%' }} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="fl-card fl-score">
                  <div className="role">Senior PM — Stripe</div>
                  <div className="co">Remote · 2 days ago</div>
                  <div className="big">
                    <span className="n">94</span>
                    <span className="up">▲ +12 today</span>
                  </div>
                </div>

                <div className="fl-card fl-ext">
                  <div className="eh">
                    <Mark size={18} />
                    <span className="t">Apply on LinkedIn</span>
                  </div>
                  <div className="opt">
                    <div className="ri" />
                    <span className="nm">PM — Stripe</span>
                    <span className="score good">
                      <span className="dot" />
                      94
                    </span>
                  </div>
                  <div className="go">Autofill application</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* FEATURE ROWS — Direction A */}
      <section className="section" id="features">
        <div className="wrap">
          {/* Tailoring */}
          <div className="feat">
            <div className="feat-copy">
              <div className="kicker">Tailoring</div>
              <h2 className="h2" style={{ marginTop: 10 }}>
                One résumé in.
                <br />A perfect fit out.
              </h2>
              <p className="lead">
                Paste a job description and Eagles Hunt rewrites your bullets to match — keeping
                every word true to your experience. Edit on the left, watch the preview update live
                on the right.
              </p>
              <Link to="/dashboard" className="btn-link" style={{ marginTop: 22, fontSize: 17 }}>
                Try the editor <span className="arr">→</span>
              </Link>
            </div>
            <div className="frame">
              <div className="frame-bar">
                <div className="tl">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="url">
                  <span>résumé editor</span>
                </div>
                <div style={{ width: 54 }} />
              </div>
              <div className="ed">
                <div className="ed-form">
                  <span className="seg">Experience · bullet 2</span>
                  <div className="field">
                    <div className="flbl">Role</div>
                    <div className="inp">Product Manager, Growth</div>
                  </div>
                  <div className="field">
                    <div className="flbl">Tailored to: Senior PM — Stripe</div>
                    <div className="inp area focus">
                      Led a 6-person squad to ship a billing migration that lifted activation 23%
                      and cut churn for 40k merchants.
                    </div>
                  </div>
                  <div className="row" style={{ gap: 8 }}>
                    <span className="score good">
                      <span className="dot" />
                      +12 match
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                      Keywords added: billing, activation
                    </span>
                  </div>
                </div>
                <div className="ed-prev">
                  <div className="pbar">
                    <span className="seg">Live preview</span>
                    <span className="score good">
                      <span className="dot" />
                      94
                    </span>
                  </div>
                  <div className="ed-paper">
                    <div className="pn">Jordan Avery</div>
                    <div className="pr">Senior Product Manager</div>
                    <div className="pl" style={{ width: '80%', marginTop: 14 }} />
                    <div className="pl" style={{ width: '95%' }} />
                    <div className="pl hl" style={{ width: '88%' }} />
                    <div className="pl hl" style={{ width: '72%' }} />
                    <div className="pl" style={{ width: '90%', marginTop: 14 }} />
                    <div className="pl" style={{ width: '60%' }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Match scores */}
          <div className="feat flip">
            <div className="feat-copy">
              <div className="kicker">Match scores</div>
              <h2 className="h2" style={{ marginTop: 10 }}>
                Know your odds
                <br />
                before you apply.
              </h2>
              <p className="lead">
                Every résumé gets a live match score against the role — green means go, orange means
                there's a gap worth closing. Spend your energy on the applications that count.
              </p>
              <Link to="/jobs" className="btn-link" style={{ marginTop: 22, fontSize: 17 }}>
                See scoring <span className="arr">→</span>
              </Link>
            </div>
            <div className="card" style={{ padding: 28 }}>
              <div className="row" style={{ justifyContent: 'space-between', marginBottom: 18 }}>
                <div>
                  <div style={{ fontWeight: 600, letterSpacing: '-0.01em' }}>
                    Senior PM — Stripe
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-3)' }}>
                    Remote · Posted 2 days ago
                  </div>
                </div>
                <span className="score good" style={{ fontSize: 16, padding: '7px 14px' }}>
                  <span className="dot" />
                  94
                </span>
              </div>
              <div className="stack-sm" style={{ gap: 10 }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="muted" style={{ fontSize: 14 }}>
                    Skills overlap
                  </span>
                  <span className="tnum" style={{ fontWeight: 600 }}>
                    17 / 18
                  </span>
                </div>
                <div style={{ height: 1, background: 'var(--hairline)' }} />
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="muted" style={{ fontSize: 14 }}>
                    Keyword coverage
                  </span>
                  <span className="tnum" style={{ fontWeight: 600 }}>
                    96%
                  </span>
                </div>
                <div style={{ height: 1, background: 'var(--hairline)' }} />
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="muted" style={{ fontSize: 14 }}>
                    Seniority fit
                  </span>
                  <span className="score good" style={{ fontSize: 13 }}>
                    <span className="dot" />
                    Strong
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Extension */}
          <div className="feat" id="extension">
            <div className="feat-copy">
              <div className="kicker">Browser extension</div>
              <h2 className="h2" style={{ marginTop: 10 }}>
                Apply anywhere,
                <br />
                without retyping.
              </h2>
              <p className="lead">
                On LinkedIn, Indeed or any careers page, open Eagles Hunt in the sidebar, pick the
                right résumé, and autofill the application. No copy-paste, no tab juggling.
              </p>
              <Link to="/signup" className="btn-link" style={{ marginTop: 22, fontSize: 17 }}>
                Add to browser <span className="arr">→</span>
              </Link>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <div className="ext">
                <div className="ext-h">
                  <Mark size={22} />
                  <span className="t">Eagles Hunt</span>
                  <span className="score good" style={{ marginLeft: 'auto' }}>
                    <span className="dot" />
                    Ready
                  </span>
                </div>
                <div className="ext-job">
                  <div className="r">Senior Product Manager</div>
                  <div className="c">Stripe · linkedin.com/jobs</div>
                </div>
                <div className="ext-body">
                  <div className="pick">Choose a résumé to apply with</div>
                  <div className="ext-opt sel">
                    <div className="ri" />
                    <span className="nm">Senior PM — Stripe</span>
                    <span className="score good">
                      <span className="dot" />
                      94
                    </span>
                  </div>
                  <div className="ext-opt">
                    <div className="ri" />
                    <span className="nm">Growth PM — general</span>
                    <span className="score warn">
                      <span className="dot" />
                      76
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    style={{ width: '100%', marginTop: 6 }}
                  >
                    Autofill application
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* WORKS ON */}
      <section className="workson">
        <div className="workson-in">
          <span className="lbl">Works on</span>
          <span className="wm">LinkedIn</span>
          <span className="wm">Indeed</span>
          <span className="wm">Greenhouse</span>
          <span className="wm">Lever</span>
          <span className="wm">Workday</span>
          <span className="wm">Ashby</span>
        </div>
      </section>

      {/* BENTO — Direction C */}
      <section className="section" style={{ paddingTop: 'clamp(40px,6vw,72px)' }}>
        <div className="wrap">
          <div className="kicker" style={{ marginBottom: 12 }}>
            Everything in one place
          </div>
          <h2 className="h1" style={{ maxWidth: '18ch', marginBottom: 38 }}>
            A whole job hunt, on one calm canvas.
          </h2>
          <div className="bento">
            <div className="b b-tailor">
              <div className="bk">Tailoring</div>
              <h3>Rewrite once, fit every role.</h3>
              <p>
                Paste a job and Eagles Hunt rewrites your bullets to match — truthfully. Watch the
                score climb as you accept each suggestion.
              </p>
              <div className="viz-fill">
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    marginTop: 18,
                  }}
                >
                  <div className="row" style={{ gap: 8 }}>
                    <span className="score good">
                      <span className="dot" />
                      +12 match
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
                      billing · activation · churn
                    </span>
                  </div>
                  <div style={{ height: 7, borderRadius: 5, background: 'var(--surface-2)' }}>
                    <div
                      style={{
                        height: '100%',
                        width: '94%',
                        borderRadius: 5,
                        background: 'var(--good)',
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="b b-score">
              <div className="bk">Match score</div>
              <h3>Know your odds.</h3>
              <div className="ring">
                <span className="v tnum">94</span>
              </div>
            </div>
            <div className="b b-ext">
              <div className="bk">Extension</div>
              <h3>Apply without retyping.</h3>
              <p>Open the sidebar on any board, pick a résumé, autofill.</p>
              <div className="minibars">
                <i style={{ height: '40%' }} />
                <i style={{ height: '62%' }} />
                <i className="on" style={{ height: '88%' }} />
                <i style={{ height: '54%' }} />
                <i style={{ height: '72%' }} />
                <i className="on" style={{ height: '96%' }} />
              </div>
            </div>
            <div className="b b-jobs">
              <div className="bk">Job board</div>
              <h3>Roles that actually fit.</h3>
              <div className="joblist">
                <div className="j">
                  <div>
                    <div className="jt">Senior PM</div>
                    <div className="jc">Stripe · Remote</div>
                  </div>
                  <span className="score good">
                    <span className="dot" />
                    94
                  </span>
                </div>
                <div className="j">
                  <div>
                    <div className="jt">Growth PM</div>
                    <div className="jc">Notion · NYC</div>
                  </div>
                  <span className="score warn">
                    <span className="dot" />
                    78
                  </span>
                </div>
              </div>
            </div>
            <div className="b b-templates">
              <div className="bk">Templates</div>
              <h3>ATS-safe looks.</h3>
              <div className="tpl-mini">
                <div className="m sel">
                  <div className="l" style={{ width: '60%', background: 'var(--accent)' }} />
                  <div className="l" style={{ width: '80%' }} />
                  <div className="l" style={{ width: '70%' }} />
                  <div className="l" style={{ width: '84%' }} />
                </div>
                <div className="m">
                  <div className="l" style={{ width: '50%', background: 'var(--text-3)' }} />
                  <div className="l" style={{ width: '78%' }} />
                  <div className="l" style={{ width: '66%' }} />
                  <div className="l" style={{ width: '82%' }} />
                </div>
              </div>
            </div>
            <div className="b b-import">
              <div className="bk">Import</div>
              <h3>Start from what you have.</h3>
              <div className="dropz">
                <div className="ic">↑</div>
                <div>
                  <b style={{ color: 'var(--text)', fontWeight: 600 }}>
                    Drop a PDF or paste LinkedIn
                  </b>
                  <div style={{ color: 'var(--text-3)' }}>
                    Parsed into clean, editable sections in seconds.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="card" style={{ padding: 'clamp(40px,6vw,72px)', textAlign: 'center' }}>
            <div
              className="h2"
              style={{
                maxWidth: '24ch',
                margin: '0 auto',
                fontWeight: 500,
                letterSpacing: '-0.02em',
              }}
            >
              “I went from rewriting résumés all weekend to sending five tailored applications
              before lunch.”
            </div>
            <div className="row" style={{ justifyContent: 'center', marginTop: 26 }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: '50%',
                  background: 'linear-gradient(135deg,#9ac2f5,#0071E3)',
                }}
              />
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>Maya R.</div>
                <div style={{ fontSize: 13, color: 'var(--text-3)' }}>
                  Product Manager · hired at Stripe
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section" id="cta" style={{ paddingTop: 0 }}>
        <div className="wrap center">
          <h2
            className="display"
            style={{ fontSize: 'clamp(40px,5.5vw,76px)', maxWidth: '16ch', margin: '0 auto' }}
          >
            Go hunt your next role.
          </h2>
          <p className="lead" style={{ maxWidth: '40ch', margin: '18px auto 0' }}>
            Four tailored résumés free. No card, no catch.
          </p>
          <div className="cta-row" style={{ justifyContent: 'center', marginTop: 30 }}>
            <Link to="/signup" className="btn btn-primary btn-lg">
              Get started — free
            </Link>
            <Link to="/demo" className="btn btn-secondary btn-lg">
              View templates
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Link to="/" className="brand" style={{ fontSize: 16 }}>
                <Mark size={22} />
                Eagles Hunt
              </Link>
              <p style={{ margin: '14px 0 0', maxWidth: '30ch' }}>
                Tailored résumés, honest match scores, and one-click applications.
              </p>
            </div>
            <div>
              <h4>Product</h4>
              <ul>
                <li>
                  <Link to="/dashboard">Résumé editor</Link>
                </li>
                <li>
                  <Link to="/jobs">Job board</Link>
                </li>
                <li>
                  <a href="#features">Match scores</a>
                </li>
                <li>
                  <Link to="/demo">Templates</Link>
                </li>
              </ul>
            </div>
            <div>
              <h4>Extension</h4>
              <ul>
                <li>
                  <a href="#extension">Chrome</a>
                </li>
                <li>
                  <a href="#extension">Edge</a>
                </li>
                <li>
                  <a href="#extension">Firefox</a>
                </li>
                <li>
                  <a href="#extension">Safari</a>
                </li>
              </ul>
            </div>
            <div>
              <h4>Company</h4>
              <ul>
                <li>
                  <a href="#cta">About</a>
                </li>
                <li>
                  <a href="#cta">Careers</a>
                </li>
                <li>
                  <a href="#cta">Privacy</a>
                </li>
                <li>
                  <a href="#cta">Contact</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer-base">
            <span>© 2026 Eagles Hunt</span>
            <span>Made for people who'd rather be interviewing.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
