import { ResumeContent, type SectionConfidence, emptyResumeContent } from '@eh/schema';
import { extractContact } from './contact';
import { parseEducation, parseExperience, parseProjects } from './entries';
import { detectFormat, extractText } from './extract';
import { segmentSections } from './segment';
import { parseCertifications, parseSkills, parseSummary } from './simple';
import type { ParseResult } from './types';

function flag(count: number): SectionConfidence {
  if (count === 0) return 'empty';
  return 'parsed';
}

export async function parseResumeBytes(
  bytes: Uint8Array,
  _mimeType: string,
  filename: string,
): Promise<ParseResult> {
  const fmt = detectFormat(bytes);
  if (!fmt) {
    throw Object.assign(new Error('Unsupported format'), { code: 'UNPROCESSABLE_CONTENT' });
  }
  const { lines } = await extractText(bytes, fmt);
  const contact = extractContact(lines);
  const sections = segmentSections(lines);

  const experience = parseExperience(sections.experience);
  const education = parseEducation(sections.education);
  const projects = parseProjects(sections.projects);
  const skills = parseSkills(sections.skills);
  const summary = parseSummary(sections.summary);
  const certifications = parseCertifications(sections.certifications);

  const draft = {
    contact,
    experience,
    education,
    skills,
    projects,
    certifications,
    ...(summary ? { summary } : {}),
  };

  // If contact name/email weren't found, fill placeholders so Zod validates.
  if (!draft.contact.fullName)
    draft.contact.fullName = filename.replace(/\.[^.]+$/, '') || 'Imported';
  if (!draft.contact.email) draft.contact.email = 'unknown@example.com';

  const validated = ResumeContent.safeParse(draft);
  const content = validated.success ? validated.data : { ...emptyResumeContent(), ...draft };

  return {
    content: ResumeContent.parse(content),
    confidence: {
      contact: contact.email && contact.fullName ? 'parsed' : 'partial',
      summary: summary ? 'parsed' : 'empty',
      experience: flag(experience.length),
      education: flag(education.length),
      skills: flag(skills.length),
      projects: flag(projects.length),
      certifications: flag(certifications.length),
    },
  };
}
