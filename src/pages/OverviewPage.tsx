import { useMemo, useState, type ReactNode } from 'react';
import {
  useCompare,
  useCompareGrouped,
  useScorecard,
  useDimensions,
} from '../hooks/useData';
import { errorMessage } from '../lib/api';
import { formatValue, humanise } from '../lib/format';
import { useAuth } from '../lib/auth';
import { usePeriod } from '../lib/period';
import { SERIES } from '../lib/chart';
import { WarningIcon } from '../components/ui/Icons';
import { Card, EmptyState, ErrorState, Skeleton, Spinner } from '../components/ui/Card';
import { Panel } from '../components/ui/Panel';
import { BarList } from '../components/charts/BarList';
import { DonutChart } from '../components/charts/DonutChart';
import { CompositionBar, CompositionLegend } from '../components/charts/CompositionBar';
import { RecordFigureDialog } from '../components/entry/RecordFigureDialog';

/**
 * Pan-African overview: the seven figures MEST reports on, in reporting order, then where they
 * come from.
 */

/**
 * A metric whose own catalog description flags it is read as unsettled.
 */
const UNCONFIRMED_MARKER = 'DEFINITION TO CONFIRM';

function definitionWarning(description: string | null): string | undefined {
  return description?.includes(UNCONFIRMED_MARKER) ? 'Definition unconfirmed' : undefined;
}

export function OverviewPage() {
  const { year } = usePeriod();
  const [recording, setRecording] = useState<string | null>(null);
  const { can } = useAuth();
  const canEdit = can('editor');

  const scorecard = useScorecard(year);
  const totals = scorecard.data?.totals ?? [];

  // The first four lead the row; the rest fill a second row of three, matching
  // the seven figures MEST reports rather than padding to a square grid.
  const lead = totals.slice(0, 4);
  const rest = totals.slice(4);

  return (
    <div className="space-y-6">
      {/* --------------------------------------------------------------- hero */}
      <header
        className="relative overflow-hidden rounded-2xl px-5 py-4 text-white shadow-sm sm:px-6 sm:py-5"
        style={{ background: `linear-gradient(120deg, ${BRAND} 0%, #0a6f7e 55%, #084f5a 100%)` }}
      >
        {/* Two soft rings, decoration only. */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border-[28px] border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 right-32 h-48 w-48 rounded-full border-[20px] border-white/5" />

        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-xl font-extrabold leading-tight tracking-tight sm:text-2xl">Impact Overview</h1>
          {canEdit ? (
            <button
              type="button"
              onClick={() => setRecording('')}
              className="no-print rounded-lg bg-white px-4 py-2 text-sm font-semibold text-[#0a6f7e] shadow-sm transition hover:bg-white/90"
            >
              Record a figure
            </button>
          ) : null}
        </div>
      </header>

      {/* ---------------------------------------------------------- scorecard */}
      <section className="space-y-3">
        {scorecard.isError ? (
          <Card>
            <ErrorState message={errorMessage(scorecard.error)} onRetry={() => void scorecard.refetch()} />
          </Card>
        ) : scorecard.isLoading ? (
          <div className="grid grid-cols-1 gap-card-gap sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 7 }).map((_, i) => (
              <Skeleton key={i} className="h-[112px]" />
            ))}
          </div>
        ) : (
          <div className="space-y-card-gap">
            <div className="grid grid-cols-1 gap-card-gap sm:grid-cols-2 xl:grid-cols-4">
              {lead.map((total, i) => (
                <HeadlineTile key={total.key} total={total} slot={i} canEdit={canEdit} onRecord={setRecording} />
              ))}
            </div>
            {rest.length > 0 ? (
              <div className="grid grid-cols-1 gap-card-gap sm:grid-cols-2 xl:grid-cols-4">
                {rest.map((total, i) => (
                  <HeadlineTile
                    key={total.key}
                    total={total}
                    slot={lead.length + i}
                    canEdit={canEdit}
                    onRecord={setRecording}
                  />
                ))}
              </div>
            ) : null}
          </div>
        )}
      </section>

      {/* -------------------------------------------------------- composition */}
      {/* Gender leads every breakdown on the dashboard. */}
      <LearnersByGender year={year} />

      {/* ---------------------------------------------------------- contribution */}
      <section className="space-y-3">
        <SectionHeading eyebrow="Reach" title="Where they trained" />
        <div className="grid grid-cols-1 gap-card-gap xl:grid-cols-2">
          <TrainedByProgramme year={year} className="h-full" />
          <TrainedByProfession year={year} />
        </div>
      </section>

      <RecordFigureDialog
        open={recording !== null}
        onClose={() => setRecording(null)}
        initialMetric={recording || undefined}
      />
    </div>
  );
}

/** The dashboard's teal, for the section headings' accent bar. */
const BRAND = SERIES[0];

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className="h-8 w-1 rounded-full" style={{ backgroundColor: BRAND }} />
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-on-surface-muted">{eyebrow}</p>
        <h2 className="text-lg font-bold leading-tight text-on-surface">{title}</h2>
      </div>
    </div>
  );
}

/** One icon per headline figure, drawn as 24×24 strokes. */
const TILE_ICONS: Record<string, ReactNode> = {
  learners_total: (
    <>
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c3 2 9 2 12 0v-5" />
    </>
  ),
  enterprises_total: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18" />
    </>
  ),
  jobs_created: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" />
    </>
  ),
  edtech_learners_impacted: (
    <>
      <path d="M2 5h7a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H2Z" />
      <path d="M22 5h-7a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h8Z" />
    </>
  ),
  amount_invested: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .8-3 2s1.3 1.7 3 2 3 .8 3 2-1.3 2-3 2c-1.4 0-2.5-.5-3-1.5M12 6v2M12 16v2" />
    </>
  ),
  edtech_advocacy: (
    <>
      <path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1Z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </>
  ),
  impressions: (
    <>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
};

const FALLBACK_ICON = <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />;

/**
 * A headline figure, in the same coloured-strip style as the programme pages'
 * tiles, with an icon to make the row scannable. The colour is decoration keyed
 * to the tile's place in the row, not an encoding.
 */
function HeadlineTile({
  total,
  slot,
  canEdit,
  onRecord,
}: {
  total: NonNullable<ReturnType<typeof useScorecard>['data']>['totals'][number];
  slot: number;
  canEdit: boolean;
  onRecord: (metricKey: string) => void;
}) {
  const colour = SERIES[slot % SERIES.length];
  const missing = total.value === null || total.basis === 'no_data';
  const warning = definitionWarning(total.description);

  return (
    <div
      className={`group flex h-full flex-col overflow-hidden rounded-xl border bg-surface-container-lowest shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        missing ? 'border-dashed border-outline' : 'border-outline-variant'
      }`}
      title={total.description ?? undefined}
    >
      <div aria-hidden="true" className="h-1 w-full" style={{ backgroundColor: colour }} />
      <div className="flex flex-1 flex-col px-4 py-3">
        <div className="flex items-start justify-between gap-3">
          <span className="text-[11px] font-semibold uppercase leading-snug tracking-wide text-on-surface-muted">{total.label}</span>
          <span
            aria-hidden="true"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
            style={{ backgroundColor: `${colour}1f`, color: colour }}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              {TILE_ICONS[total.key] ?? FALLBACK_ICON}
            </svg>
          </span>
        </div>

        <span
          className={`mt-1 text-[22px] font-bold leading-tight tracking-tight ${missing ? 'text-on-surface-muted' : 'text-on-surface'}`}
          aria-label={missing ? 'Not yet recorded' : undefined}
        >
          {missing ? '—' : formatValue(total.value, total)}
        </span>

        <div className="mt-auto flex items-center justify-between gap-2 pt-2 text-xs">
          {warning ? (
            <span className="flex items-center gap-1.5 text-status-serious">
              <WarningIcon className="h-3.5 w-3.5 shrink-0" />
              {warning}
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-on-surface-variant">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colour }} />
              {missing
                ? 'Not yet recorded'
                : `Across ${total.programCount} programme${total.programCount === 1 ? '' : 's'}`}
            </span>
          )}
          {missing && canEdit ? (
            <button
              type="button"
              onClick={() => onRecord(total.key)}
              className="shrink-0 font-medium text-primary transition hover:text-primary-hover hover:underline"
            >
              Add
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ panels */

/** Cross-programme ranking. The rows are the same figures the KPI above sums. */
function TrainedByProgramme({ year, className }: { year: number | undefined; className?: string }) {
  const compare = useCompare('learners_total', year);

  if (compare.isLoading) {
    return (
      <Card className={className}>
        <Spinner label="Loading programme comparison" />
      </Card>
    );
  }
  if (compare.isError) {
    return (
      <Card className={className}>
        <ErrorState message={errorMessage(compare.error)} onRetry={() => void compare.refetch()} />
      </Card>
    );
  }

  const { rows, total } = compare.data!;

  if (rows.length === 0) {
    return (
      <Card className={className}>
        <EmptyState
          title="No learner figures recorded"
          hint="Record a figure or import a workbook to see how training breaks down across programmes."
        />
      </Card>
    );
  }

  return (
    <Panel
      title="People trained by programme"
      subtitle={`${year ?? 'All time'} · ${formatValue(total)} total`}
      className={className}
      table={{
        columns: [
          { key: 'name', label: 'Programme' },
          { key: 'value', label: 'Learners', align: 'right' },
          { key: 'share', label: 'Share', align: 'right' },
          { key: 'basis', label: 'Basis' },
        ],
        rows: rows.map((r) => ({
          name: r.name,
          value: formatValue(r.value),
          share: r.share != null ? `${(r.share * 100).toFixed(1)}%` : '—',
          basis: r.basis === 'derived_from_breakdown' ? 'Summed from breakdown' : 'Recorded total',
        })),
      }}
    >
      <DonutChart
        centerLabel="people trained"
        slices={rows.map((row) => ({
          name: row.name,
          value: row.value,
          derived: row.basis === 'derived_from_breakdown',
        }))}
      />
    </Panel>
  );
}

/**
 * The AI Startup Program's 1,000 with no gender recorded are EIT's trainees,
 * whose roster states none (R&I team, 2026-12-14). They are stored as
 * undisclosed, which is true, and named EIT here so the bar says who they are.
 * Every other programme's undisclosed learners keep the catalog's label.
 */
const EIT_LABEL = 'EIT';
const UNDISCLOSED = 'undisclosed';
const isEit = (pageKey: string | null, value: string) => pageKey === 'ai-startup-lab' && value === 'undisclosed';

function LearnersByGender({ year }: { year: number | undefined }) {
  const grouped = useCompareGrouped('learners_total', 'gender', year);
  const { data: dimensions = [] } = useDimensions();

  const genderLabels = useMemo(() => {
    const gender = dimensions.find((d) => d.name === 'gender');
    return new Map((gender?.values ?? []).map((v) => [v.value, v.label]));
  }, [dimensions]);

  // The legend's order comes from the dimension catalog, so a segment keeps its
  // colour across every programme even when one records more men than women.
  const legendOrder = useMemo(() => {
    const gender = dimensions.find((d) => d.name === 'gender');
    const ordered = [...(gender?.values ?? [])].sort((a, b) => a.order - b.order);
    // Undisclosed goes last, after EIT: it is kept out of the legend (below),
    // and a colour is read off its place in this list, so anything after it
    // would show one colour in the legend and another in the bar.
    return [
      ...ordered.filter((v) => v.value !== UNDISCLOSED).map((v) => v.label),
      EIT_LABEL,
      ...ordered.filter((v) => v.value === UNDISCLOSED).map((v) => v.label),
    ];
  }, [dimensions]);

  const undisclosedLabel = genderLabels.get(UNDISCLOSED);

  if (grouped.isLoading) {
    return (
      <Card>
        <Spinner label="Loading gender split" />
      </Card>
    );
  }
  if (grouped.isError) {
    return (
      <Card>
        <ErrorState message={errorMessage(grouped.error)} onRetry={() => void grouped.refetch()} />
      </Card>
    );
  }

  const rows = (grouped.data?.rows ?? []).map((row) => ({
    name: row.name,
    total: row.total,
    segments: row.segments.map((s) => ({
      label: isEit(row.pageKey, s.value) ? EIT_LABEL : genderLabels.get(s.value) ?? humanise(s.value),
      value: s.amount,
      share: s.share,
    })),
  }));

  if (rows.length === 0) {
    return (
      <Panel title="Gender of people trained">
        <EmptyState
          title="Nothing recorded by gender"
          hint="Record learners against a gender to see the split here."
        />
      </Panel>
    );
  }

  const present = legendOrder.filter((label) => rows.some((row) => row.segments.some((s) => s.label === label)));

  return (
    <Panel
      title="Gender of people trained"
      action={
        present.length > 1 ? (
          // Without "not disclosed": Pre-MEST's three are a sliver of one bar,
          // and an entry for them read as a category of its own. They stay
          // in the bars and the table, so every row still adds up.
          <CompositionLegend legend={present.filter((label) => label !== undisclosedLabel)} />
        ) : undefined
      }
      table={{
        columns: [
          { key: 'name', label: 'Programme' },
          ...present.map((label) => ({ key: label, label, align: 'right' as const })),
          { key: 'total', label: 'Total', align: 'right' as const },
        ],
        rows: rows.map((row) => ({
          name: row.name,
          total: formatValue(row.total),
          ...Object.fromEntries(
            present.map((label) => {
              const segment = row.segments.find((s) => s.label === label);
              return [label, segment ? formatValue(segment.value) : '—'];
            })
          ),
        })),
      }}
    >
      <CompositionBar legend={present} rows={rows} />
    </Panel>
  );
}

/* --------------------------------------------------------- by profession */

/**
 * Everyone trained, by what they trained in, across every training programme.
 *
 * Each programme's split is built on the server and topped up to its own
 * figure, so the rows add up to the "Total number of people trained" tile:
 * GROW and Pre-MEST are read off their tracks, Web3, Hospitality and DIGILOGIC
 * train in one profession each, and the AI Startup Program records EIT and
 * its own cohort separately. Anything a programme's split leaves out is
 * "Not recorded" rather than dropped.
 */
function TrainedByProfession({ year }: { year: number | undefined }) {
  const grouped = useCompareGrouped('learners_total', 'profession', year);
  const { data: dimensions = [] } = useDimensions();

  const professions = useMemo(() => dimensions.find((d) => d.name === 'profession'), [dimensions]);

  if (grouped.isLoading) {
    return (
      <Panel title="People trained by profession">
        <Skeleton className="h-40" />
      </Panel>
    );
  }
  if (grouped.isError) {
    return (
      <Card>
        <ErrorState message={errorMessage(grouped.error)} onRetry={() => void grouped.refetch()} />
      </Card>
    );
  }

  const totals = new Map<string, number>();
  for (const row of grouped.data?.rows ?? []) {
    for (const s of row.segments) totals.set(s.value, (totals.get(s.value) ?? 0) + s.amount);
  }
  if (totals.size === 0) return null;

  const valueOf = (value: string) => professions?.values.find((v) => v.value === value);
  const total = [...totals.values()].reduce((sum, v) => sum + v, 0);

  // Largest first; "Not recorded" always last, whatever its size.
  const rows = [...totals.entries()]
    .map(([value, amount]) => ({ value, name: valueOf(value)?.label ?? humanise(value), amount }))
    .sort((a, b) => (a.value === 'unknown' ? 1 : 0) - (b.value === 'unknown' ? 1 : 0) || b.amount - a.amount);

  return (
    <Panel
      title="People trained by profession"
      subtitle={`${year ?? 'All time'} · ${formatValue(total, 'count')} total`}
      table={{
        columns: [
          { key: 'name', label: 'Profession' },
          { key: 'value', label: 'People trained', align: 'right' },
          { key: 'share', label: 'Share', align: 'right' },
        ],
        rows: rows.map((r) => ({
          name: r.name,
          value: formatValue(r.amount, 'count'),
          share: total ? `${((r.amount / total) * 100).toFixed(1)}%` : '—',
        })),
      }}
    >
      <BarList
        unit="count"
        rows={rows.map((r) => ({
          name: r.name,
          value: r.amount,
          share: total ? r.amount / total : null,
          // Colour follows the profession, so it is the same hue wherever it
          // appears; "Not recorded" is drawn muted, as a gap rather than a part.
          slot: r.value === 'unknown' ? -1 : (valueOf(r.value)?.order ?? 1) - 1,
        }))}
      />
    </Panel>
  );
}
