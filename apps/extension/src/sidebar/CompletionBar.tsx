interface Props {
  percent: number;
}

export function CompletionBar({ percent }: Props) {
  return (
    <footer className="border-t border-[var(--color-rule)] px-4 py-3">
      <div className="flex items-center justify-between text-xs text-[var(--color-text-2)]">
        <span>Completion</span>
        <span className="font-mono font-semibold text-[var(--color-text)]">{percent}%</span>
      </div>
      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-bg-2)]">
        <div
          className="h-full transition-all duration-500"
          style={{
            width: `${percent}%`,
            background: 'linear-gradient(to right, #c9a961, #a98c4a)',
          }}
        />
      </div>
    </footer>
  );
}
