import type { MatchBreakdown } from '../lib/match-score';

interface Props {
  breakdown: MatchBreakdown;
}

export function MatchScore({ breakdown }: Props) {
  const { score, matchedSkills, missingSkills, yearsHint } = breakdown;
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="text-[#c9a961]" aria-hidden>
          ★
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-2)]">
          Match
        </span>
        <span
          className="ml-auto rounded-full px-2.5 py-0.5 text-xs font-bold text-[#1a1a18]"
          style={{ background: 'linear-gradient(180deg, #c9a961, #a98c4a)' }}
        >
          {score}%
        </span>
      </div>
      {matchedSkills.length > 0 && (
        <p className="mt-2 text-xs text-[var(--color-text-2)]">
          Strong on:{' '}
          <span className="font-medium text-[var(--color-text)]">
            {matchedSkills.slice(0, 5).join(', ')}
          </span>
        </p>
      )}
      {missingSkills.length > 0 && (
        <p className="mt-1 text-xs text-[var(--color-text-2)]">
          Mentioned in JD:{' '}
          <span className="text-[var(--color-text)]">{missingSkills.join(', ')}</span>
        </p>
      )}
      {yearsHint !== null && (
        <p className="mt-1 text-xs text-[var(--color-text-2)]">
          JD requests:{' '}
          <span className="font-medium text-[var(--color-text)]">{yearsHint}+ years</span>
        </p>
      )}
    </div>
  );
}
