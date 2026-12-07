import { TileIcon } from './TileIcon';

/**
 * A headline figure in the Overview's style: a coloured strip, the label with
 * an icon in a tinted circle, a large figure and a short footer line.
 */
export function IconTile({
  label,
  display,
  colour,
  icon,
  footer,
}: {
  label: string;
  /** The figure, already formatted. */
  display: string;
  colour: string;
  /** Icon lookup key (a metric key, e.g. `enterprises_total`). */
  icon: string;
  footer?: string;
}) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div aria-hidden="true" className="h-1.5 w-full" style={{ backgroundColor: colour }} />
      <div className="flex flex-1 flex-col p-card-padding">
        <div className="flex items-start justify-between gap-3">
          <span className="min-h-[2rem] text-label-caps uppercase text-on-surface-muted">{label}</span>
          <TileIcon metricKey={icon} colour={colour} />
        </div>
        <span className="mt-2 text-[28px] font-bold leading-tight tracking-tight text-on-surface">{display}</span>
        {footer ? (
          <span className="mt-auto flex items-center gap-1.5 pt-4 text-secondary-text text-on-surface-variant">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colour }} />
            {footer}
          </span>
        ) : null}
      </div>
    </div>
  );
}
