import type { ReactNode } from 'react';
import { SERIES } from '../../lib/chart';

/**
 * The icons on the dashboard's coloured figure tiles, drawn as 24×24 strokes.
 * Looked up by metric key, then by the metric's category, then a bar chart.
 */
const PEOPLE = (
  <>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" />
  </>
);
const CAP = (
  <>
    <path d="M22 10 12 5 2 10l10 5 10-5Z" />
    <path d="M6 12v5c3 2 9 2 12 0v-5" />
  </>
);
const BRIEFCASE = (
  <>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
  </>
);
const BOOK = (
  <>
    <path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2Z" />
    <path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8Z" />
  </>
);
const MONEY = (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2" />
  </>
);
const MEGAPHONE = (
  <>
    <path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
  </>
);
const EYE = (
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>
);
const SMILE = (
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
  </>
);
const SPARK = <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" />;
const CHART = <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />;

const BY_KEY: Record<string, ReactNode> = {
  learners_total: CAP,
  graduates: CAP,
  people_trained: CAP,
  enterprises_total: BRIEFCASE,
  jobs_created: PEOPLE,
  graduates_employed: PEOPLE,
  mothers: PEOPLE,
  edtech_learners_impacted: BOOK,
  amount_invested: MONEY,
  investment_promised: MONEY,
  revenue: MONEY,
  monthly_revenue: MONEY,
  edtech_advocacy: MEGAPHONE,
  impressions: EYE,
  reach: EYE,
  satisfaction: SMILE,
  satisfaction_general: SMILE,
  satisfaction_team: SMILE,
  active_companies: <path d="M3 12h4l3-8 4 16 3-8h4" />,
  female_led: (
    <>
      <circle cx="12" cy="7" r="4" />
      <path d="M5 21a7 7 0 0 1 14 0" />
    </>
  ),
  skill_confidence_before: SPARK,
  skill_confidence_after: SPARK,
  eit: CAP,
  ai_startup: SPARK,
};

const BY_CATEGORY: Record<string, ReactNode> = {
  people: PEOPLE,
  enterprise: BRIEFCASE,
  investment: MONEY,
  social: MEGAPHONE,
  ecosystem: MEGAPHONE,
};

/** The tile colour for a position in a row, cycling through the series palette. */
export const tileColour = (slot: number) => SERIES[slot % SERIES.length];

export function TileIcon({
  metricKey,
  category,
  colour,
  size = 'md',
}: {
  metricKey: string;
  category?: string | null;
  colour: string;
  size?: 'sm' | 'md';
}) {
  const box = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  const glyph = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  return (
    <span
      aria-hidden="true"
      className={`flex ${box} shrink-0 items-center justify-center rounded-full`}
      style={{ backgroundColor: `${colour}1f`, color: colour }}
    >
      <svg viewBox="0 0 24 24" className={glyph} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {BY_KEY[metricKey] ?? (category ? BY_CATEGORY[category] : undefined) ?? CHART}
      </svg>
    </span>
  );
}
