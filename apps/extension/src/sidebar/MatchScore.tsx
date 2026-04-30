import type { MatchBreakdown } from '../lib/match-score';

interface Props {
  breakdown: MatchBreakdown;
}

export function MatchScore({ breakdown }: Props) {
  const { score, matchedSkills, missingSkills, yearsHint } = breakdown;
  const color = score >= 75 ? 'bg-emerald-500' : score >= 50 ? 'bg-amber-500' : 'bg-rose-500';

  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="text-amber-500" aria-hidden>
          ★
        </span>
        <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-text-2)]">
          Match
        </span>
        <span
          className={`ml-auto rounded-full ${color} px-2.5 py-0.5 text-xs font-bold text-white`}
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
