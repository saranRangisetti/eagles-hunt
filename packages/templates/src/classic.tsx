import type { ResumeContent } from '@eh/schema';
import React from 'react';
import { formatRange } from './format';

interface Props {
  content: ResumeContent;
}

export function ClassicTemplate({ content }: Props) {
  const c = content;
  return (
    <div className="resume-page font-serif text-[10.5pt] leading-snug">
      <header className="mb-3 text-center">
        <h1 className="text-3xl font-semibold">{c.contact.fullName}</h1>
        <p className="mt-1 text-[10pt]">
          {[c.contact.email, c.contact.phone, c.contact.location].filter(Boolean).join(' | ')}
        </p>
      </header>

      <div className="grid grid-cols-[1fr_2fr] gap-x-6">
        <aside>
          {c.skills.length > 0 && (
            <section className="mb-3">
              <h2 className="text-[12pt] font-bold uppercase border-b border-ink mb-1">Skills</h2>
              <ul className="list-disc pl-4">
                {c.skills.map((s, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skills are plain strings with no stable id
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </section>
          )}
          {c.education.length > 0 && (
            <section className="mb-3">
              <h2 className="text-[12pt] font-bold uppercase border-b border-ink mb-1">
                Education
              </h2>
              {c.education.map((ed) => (
                <div key={ed.id} className="mb-2">
                  <p className="font-semibold">{ed.school}</p>
                  <p>
                    {ed.degree}
                    {ed.field ? `, ${ed.field}` : ''}
                  </p>
                  <p className="text-muted text-[9.5pt]">{formatRange(ed.startDate, ed.endDate)}</p>
                </div>
              ))}
            </section>
          )}
          {c.certifications.length > 0 && (
            <section>
              <h2 className="text-[12pt] font-bold uppercase border-b border-ink mb-1">
                Certifications
              </h2>
              <ul className="list-disc pl-4">
                {c.certifications.map((cert) => (
                  <li key={cert.id}>{cert.name}</li>
                ))}
              </ul>
            </section>
          )}
        </aside>

        <main>
          {c.summary && (
            <section className="mb-3">
              <h2 className="text-[12pt] font-bold uppercase border-b border-ink mb-1">Profile</h2>
              <p>{c.summary}</p>
            </section>
          )}

          {c.experience.length > 0 && (
            <section className="mb-3">
              <h2 className="text-[12pt] font-bold uppercase border-b border-ink mb-1">
                Experience
              </h2>
              {c.experience.map((e) => (
                <div key={e.id} className="mb-3">
                  <p className="font-semibold">
                    {e.title} — {e.company}
                  </p>
                  <p className="text-muted text-[9.5pt]">
                    {formatRange(e.startDate, e.endDate)}
                    {e.location ? ` · ${e.location}` : ''}
                  </p>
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

          {c.projects.length > 0 && (
            <section>
              <h2 className="text-[12pt] font-bold uppercase border-b border-ink mb-1">Projects</h2>
              {c.projects.map((p) => (
                <div key={p.id} className="mb-2">
                  <p className="font-semibold">{p.name}</p>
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
        </main>
      </div>
    </div>
  );
}
