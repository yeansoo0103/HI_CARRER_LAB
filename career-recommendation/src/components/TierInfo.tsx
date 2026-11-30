import type { TierResult } from "../lib/tier";

export function TierBadge({ result }: { result: TierResult }) {
  return (
    <div className="gap-chips">
      <span className="gap-chip" style={{ background: result.tier.bg, color: result.tier.fg }}>
        {result.tier.label}
      </span>
      <span>{result.score}/{result.max}점</span>
    </div>
  );
}
