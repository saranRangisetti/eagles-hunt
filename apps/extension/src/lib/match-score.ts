import type { ResumeContent } from '@eh/schema';

export interface MatchBreakdown {
  score: number; // 0–100
  matchedSkills: string[];
  missingSkills: string[]; // top 5 from JD that aren't in resume
  yearsHint: number | null; // years required from JD if extractable
}

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'has',
  'have',
  'in',
  'is',
  'it',
  'its',
  'of',
  'on',
  'or',
  'that',
  'the',
  'to',
  'with',
  'will',
  'we',
  'you',
  'your',
  'our',
  'this',
  'these',
  'those',
  'they',
  'them',
  'their',
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./\s-]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

/**
 * Pull skill-shaped phrases from JD: bullet-style, capitalized phrases,
 * common tech keywords. Returns frequency-weighted bag.
 */
function extractKeywords(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const token of tokenize(text)) {
    counts.set(token, (counts.get(token) ?? 0) + 1);
  }
  return counts;
}

function extractYearsRequired(jdText: string): number | null {
  const m = jdText.match(/(\d+)\s*\+?\s*(?:years?|yrs?)\s+(?:of\s+)?(?:experience|exp)/i);
  if (m?.[1]) return Number(m[1]);
  return null;
}

export function computeMatch(opts: {
  jdText: string;
  resume: ResumeContent;
}): MatchBreakdown {
  const { jdText, resume } = opts;
  if (!jdText.trim()) {
    return { score: 0, matchedSkills: [], missingSkills: [], yearsHint: null };
  }

  const jdKeywords = extractKeywords(jdText);
  const resumeBlob = [
    ...resume.skills,
    ...resume.experience.flatMap((e) => [e.title, e.company, ...e.bullets]),
    ...resume.projects.flatMap((p) => [p.name, p.description, ...p.bullets]),
    resume.summary ?? '',
  ].join(' ');
  const resumeTokens = new Set(tokenize(resumeBlob));

  const skills = resume.skills.map((s) => s.toLowerCase().trim()).filter(Boolean);
  const skillSet = new Set(skills);

  // Skills explicitly mentioned in JD
  const matchedSkills = skills.filter((s) => jdText.toLowerCase().includes(s.toLowerCase()));

  // Top JD keywords not in resume — surface as gaps
  const sortedJdKeywords = [...jdKeywords.entries()]
    .filter(([k, n]) => n >= 2 && !resumeTokens.has(k) && !skillSet.has(k))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k]) => k);

  // Score: weighted overlap
  let totalWeight = 0;
  let matchedWeight = 0;
  for (const [token, count] of jdKeywords) {
    if (count < 2) continue; // ignore singletons
    totalWeight += count;
    if (resumeTokens.has(token) || skillSet.has(token)) {
      matchedWeight += count;
    }
  }
  const baseScore = totalWeight === 0 ? 0 : (matchedWeight / totalWeight) * 100;

  // Bonus for explicit skill matches
  const skillBonus = Math.min(matchedSkills.length * 2, 20);
  const score = Math.min(Math.round(baseScore + skillBonus), 99);

  return {
    score,
    matchedSkills,
    missingSkills: sortedJdKeywords,
    yearsHint: extractYearsRequired(jdText),
  };
}
