import type { CSSProperties } from "react";
import { diagramWindow, type ChordShape } from "@/lib/guitar/chords";
import { STRING_LABELS } from "@/lib/guitar/theory";

type Props = {
  shape: ChordShape;
  caption?: boolean;
  /** Increments when the chord is played. 0 stays still, so the diagram does not strum on first paint. */
  sweep?: number;
};

export function ChordDiagram({ shape, caption = true, sweep = 0 }: Props) {
  const window = diagramWindow(shape.frets);
  const left = 26;
  const top = 28;
  const gapX = 22;
  const gapY = 26;
  const rows = window.rows;
  const width = left + gapX * 5 + 18;
  const height = top + gapY * rows + 8;
  const nut = window.start === 1;

  return (
    <figure className="w-fit">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-40 text-fg"
        role="img"
        aria-label={`${shape.name} chord diagram`}
      >
        <title>{shape.name}</title>
        {shape.frets.map((fret, string) => {
          const x = left + string * gapX;
          if (fret === null) {
            return (
              <text key={`m-${string}`} x={x} y={16} textAnchor="middle" fill="currentColor" fontSize="12">
                ×
              </text>
            );
          }
          if (fret === 0) {
            return (
              <circle
                key={sweep > 0 ? `o-${sweep}-${string}` : `o-${string}`}
                className={sweep > 0 ? "strum-dot" : undefined}
                style={sweep > 0 ? ({ "--i": string } as CSSProperties) : undefined}
                cx={x}
                cy={12}
                r={4}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
            );
          }
          return null;
        })}
        {Array.from({ length: 6 }, (_, string) => (
          <line
            key={`s-${string}`}
            x1={left + string * gapX}
            x2={left + string * gapX}
            y1={top}
            y2={top + rows * gapY}
            stroke="currentColor"
            strokeWidth={string === 0 || string === 5 ? 1.6 : 1}
            opacity={0.8}
          />
        ))}
        {Array.from({ length: rows + 1 }, (_, index) => (
          <line
            key={`f-${index}`}
            x1={left}
            x2={left + gapX * 5}
            y1={top + index * gapY}
            y2={top + index * gapY}
            stroke="currentColor"
            strokeWidth={index === 0 && nut ? 4 : 1.2}
          />
        ))}
        {window.start > 1 && (
          <text x={8} y={top + gapY * 0.72} fill="currentColor" fontSize="11" fontFamily="Outfit, sans-serif">
            {window.start}
          </text>
        )}
        {shape.barre && shape.barre.fret >= window.start && shape.barre.fret < window.start + rows && (
          <rect
            x={left + shape.barre.from * gapX - 7}
            y={top + (shape.barre.fret - window.start) * gapY + gapY / 2 - 6}
            width={(shape.barre.to - shape.barre.from) * gapX + 14}
            height={12}
            rx={6}
            fill="currentColor"
          />
        )}
        {shape.frets.map((fret, string) => {
          if (fret === null || fret === 0) return null;
          if (fret < window.start || fret >= window.start + rows) return null;
          const x = left + string * gapX;
          const y = top + (fret - window.start) * gapY + gapY / 2;
          const finger = shape.fingers[string];
          return (
            <g
              key={sweep > 0 ? `dot-${sweep}-${string}` : `dot-${string}`}
              className={sweep > 0 ? "strum-dot" : undefined}
              style={sweep > 0 ? ({ "--i": string } as CSSProperties) : undefined}
            >
              <circle cx={x} cy={y} r={8} fill="currentColor" />
              {finger ? (
                <text x={x} y={y + 3.5} textAnchor="middle" fontSize="10" fill="var(--color-brass-ink)" fontFamily="Outfit, sans-serif">
                  {finger}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>
      {caption && (
        <figcaption className="mt-1 text-center">
          <span className="font-display text-lg text-fg">{shape.name}</span>
          <span className="mt-0.5 block text-xs tracking-wide text-faint">
            {STRING_LABELS.map((label, index) => {
              const fret = shape.frets[index];
              return `${label}${fret === null ? "×" : fret}`;
            }).join("  ")}
          </span>
        </figcaption>
      )}
    </figure>
  );
}
