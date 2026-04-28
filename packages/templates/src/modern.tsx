import type { ResumeContent } from '@eh/schema';
import React from 'react';
import { formatRange } from './format';

interface Props {
  content: ResumeContent;
}

export function ModernTemplate({ content }: Props) {
  const c = content;
  return (
    <div className="resume-page font-sans text-[10.5pt] leading-snug">
      <header className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight">{c.contact.fullName}</h1>
        <p className="mt-1 text-muted text-[10pt]">
          {[c.contact.email, c.contact.phone, c.contact.location].filter(Boolean).join('  ·  ')}
        </p>
        {c.contact.links.length > 0 && (
          <p className="text-muted text-[10pt]">
            {c.contact.links.map((l, i) => (
              <span key={l.url}>
                {i > 0 && '  ·  '}
                <a href={l.url} className="underline">
                  {l.label}
                </a>
              </span>
            ))}
          </p>
        )}
      </header>

      {c.summary && (
        <section className="mb-4">
          <h2 className="text-[12pt] font-semibold uppercase tracking-wide border-b border-ink pb-0.5 mb-1">
            Summary
          </h2>
          <p>{c.summary}</p>
        </section>
      )}

      {c.experience.length > 0 && (
        <section className="mb-4">
          <h2 className="text-[12pt] font-semibold uppercase tracking-wide border-b border-ink pb-0.5 mb-2">
            Experience
          </h2>
          {c.experience.map((e) => (
            <div key={e.id} className="mb-3">
              <div className="flex justify-between">
                <span className="font-semibold">
                  {e.title} · {e.company}
                </span>
                <span className="text-muted">{formatRange(e.startDate, e.endDate)}</span>
              </div>
              {e.location && <p className="text-muted">{e.location}</p>}
              <ul className="list-disc pl-5 mt-1">
                {e.bullets.map((b, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: bullets are plain strings with no stable id
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {c.education.length > 0 && (
        <section className="mb-4">
          <h2 className="text-[12pt] font-semibold uppercase tracking-wide border-b border-ink pb-0.5 mb-2">
            Education
          </h2>
          {c.education.map((ed) => (
            <div key={ed.id} className="mb-2 flex justify-between">
              <span>
                <span className="font-semibold">{ed.school}</span> — {ed.degree}
                {ed.field ? `, ${ed.field}` : ''}
              </span>
              <span className="text-muted">{formatRange(ed.startDate, ed.endDate)}</span>
            </div>
          ))}
        </section>
      )}

      {c.skills.length > 0 && (
        <section className="mb-4">
          <h2 className="text-[12pt] font-semibold uppercase tracking-wide border-b border-ink pb-0.5 mb-1">
            Skills
          </h2>
          <p>{c.skills.join(' · ')}</p>
        </section>
      )}

      {c.projects.length > 0 && (
        <section className="mb-4">
          <h2 className="text-[12pt] font-semibold uppercase tracking-wide border-b border-ink pb-0.5 mb-2">
            Projects
          </h2>
          {c.projects.map((p) => (
            <div key={p.id} className="mb-2">
              <p className="font-semibold">
                {p.name}
                {p.url ? ` — ${p.url}` : ''}
              </p>
              {p.description && <p>{p.description}</p>}
              <ul className="list-disc pl-5">
                {p.bullets.map((b, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: bullets are plain strings with no stable id
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {c.certifications.length > 0 && (
        <section>
          <h2 className="text-[12pt] font-semibold uppercase tracking-wide border-b border-ink pb-0.5 mb-1">
            Certifications
          </h2>
          <ul className="list-disc pl-5">
            {c.certifications.map((cert) => (
              <li key={cert.id}>
                {cert.name} — {cert.issuer} ({formatRange(cert.date, cert.date)})
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
