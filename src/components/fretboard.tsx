import { createContext, useContext, useEffect, useRef, useState } from "react";
import { playMidi } from "@/lib/guitar/audio";
import { cn } from "@/lib/cn";
import {
  DOUBLE_INLAY,
  INLAY_FRETS,
  STRING_LABELS,
  noteName,
  preferFlats,
} from "@/lib/guitar/theory";

export type FretMark = {
  string: number;
  fret: number;
  role?: "root" | "tone" | "target" | "good" | "bad" | "miss" | "held" | "lick";
  label?: string;
  /** Stable for a held tone so the dot does not remount. A new value replays the arrive motion. */
  pulse?: string;
};

export type PlayCue = {
  id: number;
  notes: { string: number; fret: number }[];
  /** Milliseconds between notes. A tap is 0. A scale should match the playback gap. */
  gap?: number;
};

type Wave = PlayCue;

const WaveCtx = createContext<Wave | null>(null);

type Props = {
  tuning: readonly number[];
  fretCount?: number;
  marks?: FretMark[];
  rootName?: string;
  showNames?: boolean;
  shakeKey?: string | null;
  onSelect?: (string: number, fret: number) => void;
  /** Lesson copy says low E is on the left. Wide screens used to flip that and make the prompt false. */
  layout?: "auto" | "vertical";
  /** Open-string names. Defaults to standard E A D G B e, which is wrong in Drop D and open tunings. */
  stringNames?: readonly string[];
  /** Frets below this are dead. 0 is no capo. */
  capo?: number;
  /** A chord, scale, or lick lighting the strings in sounding order. Taps pluck on their own. */
  cue?: PlayCue | null;
};

export function Fretboard({
  tuning,
  fretCount = 15,
  marks = [],
  rootName = "C",
  showNames = false,
  shakeKey = null,
  onSelect,
  layout = "auto",
  stringNames,
  capo = 0,
  cue = null,
}: Props) {
  const [wide, setWide] = useState(false);
  const [wave, setWave] = useState<Wave | null>(null);
  const flats = preferFlats(rootName);
  const appliedCue = useRef(0);
  const localCue = useRef(0);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 900px)");
    const apply = () => setWide(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (!cue || cue.id === appliedCue.current) return;
    appliedCue.current = cue.id;
    setWave(cue);
  }, [cue]);

  const markAt = (string: number, fret: number) =>
    marks.find((mark) => mark.string === string && mark.fret === fret);

  function tap(string: number, fret: number) {
    if (fret < capo) return;
    const open = tuning[string];
    if (open === undefined) return;
    playMidi(open + fret);
    localCue.current += 1;
    setWave({ id: -localCue.current, notes: [{ string, fret }], gap: 0 });
    onSelect?.(string, fret);
  }

  const nameAt = (string: number) => stringNames?.[string] ?? STRING_LABELS[string] ?? "";

  const board =
    layout !== "vertical" && wide ? (
      <div className="overflow-x-auto rounded-lg border border-line bg-bg-raised">
        <div className="min-w-[880px] p-3">
          <p className="mb-2 text-sm text-faint">
            High {nameAt(5)} on top, same as tab. Low {nameAt(0)} on the bottom.
          </p>
          <div
            className="grid items-stretch"
            style={{ gridTemplateColumns: `52px repeat(${fretCount + 1}, minmax(48px, 1fr))` }}
          >
            <div />
            {Array.from({ length: fretCount + 1 }, (_, fret) => (
              <div key={`num-${fret}`} className="pb-1 text-center text-sm tabular-nums text-faint">
                {fret === 0 ? "open" : fret}
                {INLAY_FRETS.has(fret) ? " ·" : ""}
                {DOUBLE_INLAY.has(fret) ? " ··" : ""}
              </div>
            ))}
            {[5, 4, 3, 2, 1, 0].map((string) => (
              <StringRow
                key={string}
                string={string}
                fretCount={fretCount}
                tuning={tuning}
                flats={flats}
                showNames={showNames}
                shakeKey={shakeKey}
                markAt={markAt}
                nameAt={nameAt}
                capo={capo}
                onTap={tap}
              />
            ))}
          </div>
        </div>
      </div>
    ) : (
      <div className="max-h-[68dvh] overflow-auto rounded-lg border border-line bg-bg-raised">
        <div className="p-3">
          <p className="mb-2 text-sm text-faint">
            Low {nameAt(0)} on the left, high {nameAt(5)} on the right.
          </p>
          <div className="grid" style={{ gridTemplateColumns: "28px repeat(6, minmax(44px, 1fr))" }}>
            <div />
            {STRING_LABELS.map((_, index) => (
              <div key={index} className="pb-1 text-center text-sm text-muted">
                {nameAt(index)}
              </div>
            ))}
            {Array.from({ length: fretCount + 1 }, (_, fret) => (
              <FretRow
                key={fret}
                fret={fret}
                tuning={tuning}
                flats={flats}
                showNames={showNames}
                shakeKey={shakeKey}
                markAt={markAt}
                nameAt={nameAt}
                capo={capo}
                onTap={tap}
              />
            ))}
          </div>
        </div>
      </div>
    );

  return <WaveCtx.Provider value={wave}>{board}</WaveCtx.Provider>;
}

function StringRow({
  string,
  fretCount,
  tuning,
  flats,
  showNames,
  shakeKey,
  markAt,
  nameAt,
  capo,
  onTap,
}: {
  string: number;
  fretCount: number;
  tuning: readonly number[];
  flats: boolean;
  showNames: boolean;
  shakeKey: string | null;
  markAt: (string: number, fret: number) => FretMark | undefined;
  nameAt: (string: number) => string;
  capo: number;
  onTap: (string: number, fret: number) => void;
}) {
  return (
    <>
      <div className="flex items-center justify-end pr-2 text-sm text-muted">{nameAt(string)}</div>
      {Array.from({ length: fretCount + 1 }, (_, fret) => (
        <FretCell
          key={`${string}-${fret}`}
          string={string}
          fret={fret}
          horizontal
          tuning={tuning}
          flats={flats}
          showNames={showNames}
          mark={markAt(string, fret)}
          shake={shakeKey === `${string}:${fret}`}
          stringName={nameAt(string)}
          capo={capo}
          onTap={onTap}
        />
      ))}
    </>
  );
}

function FretRow({
  fret,
  tuning,
  flats,
  showNames,
  shakeKey,
  markAt,
  nameAt,
  capo,
  onTap,
}: {
  fret: number;
  tuning: readonly number[];
  flats: boolean;
  showNames: boolean;
  shakeKey: string | null;
  markAt: (string: number, fret: number) => FretMark | undefined;
  nameAt: (string: number) => string;
  capo: number;
  onTap: (string: number, fret: number) => void;
}) {
  return (
    <>
      <div className="flex items-center justify-end pr-1 text-sm tabular-nums text-faint">
        {fret === 0 ? "" : fret}
        {INLAY_FRETS.has(fret) ? "·" : ""}
        {DOUBLE_INLAY.has(fret) ? "·" : ""}
      </div>
      {STRING_LABELS.map((_, string) => (
        <FretCell
          key={`${string}-${fret}`}
          string={string}
          fret={fret}
          horizontal={false}
          tuning={tuning}
          flats={flats}
          showNames={showNames}
          mark={markAt(string, fret)}
          shake={shakeKey === `${string}:${fret}`}
          stringName={nameAt(string)}
          capo={capo}
          onTap={onTap}
        />
      ))}
    </>
  );
}

function waveDelays(wave: Wave | null, string: number, fret: number) {
  if (!wave) return { id: 0, stringDelay: null as number | null, noteDelay: null as number | null };
  const gap = wave.gap ?? 64;
  let stringDelay: number | null = null;
  let noteDelay: number | null = null;
  wave.notes.forEach((note, index) => {
    if (note.string !== string) return;
    const delay = index * gap;
    if (stringDelay === null) stringDelay = delay;
    if (note.fret === fret) noteDelay = delay;
  });
  return { id: wave.id, stringDelay, noteDelay };
}

function FretCell({
  string,
  fret,
  horizontal,
  tuning,
  flats,
  showNames,
  mark,
  shake,
  stringName,
  capo,
  onTap,
}: {
  string: number;
  fret: number;
  horizontal: boolean;
  tuning: readonly number[];
  flats: boolean;
  showNames: boolean;
  mark?: FretMark;
  shake: boolean;
  stringName: string;
  capo: number;
  onTap: (string: number, fret: number) => void;
}) {
  const open = tuning[string];
  const dead = fret < capo;
  const name = open === undefined ? "" : noteName((open + fret) % 12, flats);
  const role = mark?.role ?? (mark ? "tone" : undefined);
  const wave = useContext(WaveCtx);
  const { id: waveId, stringDelay, noteDelay } = waveDelays(wave, string, fret);
  const pluck = stringDelay !== null;
  const pop = noteDelay !== null && role !== "held" && role !== "lick";
  // String 6 is the lowest. Drop D has two open Ds; the note name alone was one label.
  return (
    <button
      type="button"
      disabled={dead}
      onClick={() => onTap(string, fret)}
      aria-label={
        dead
          ? `${name}, string ${6 - string} (${stringName}), fret ${fret}, under the capo`
          : `${name}, string ${6 - string} (${stringName}), fret ${fret}`
      }
      className={cn(
        "relative flex min-h-11 items-center justify-center",
        fret === 0 ? "bg-transparent" : "bg-board",
        horizontal && fret === 0 && "border-r-4 border-fg/80",
        !horizontal && fret === 1 && "border-t-4 border-fg/80",
        horizontal && fret > 0 && "border-r border-brass-dim/50",
        !horizontal && fret > 0 && "border-b border-brass-dim/50",
        dead && "opacity-30",
        capo > 0 && fret === capo && "capo-bar",
        shake && "fret-shake",
      )}
    >
      <span
        key={pluck ? `pluck-${waveId}-${string}` : `string-${string}`}
        className={cn(
          "pointer-events-none absolute bg-muted/70",
          horizontal ? "inset-x-0 top-1/2 h-px" : "inset-y-0 left-1/2 w-px",
          string === 0 && !horizontal && "w-0.5",
          string === 5 && !horizontal && "w-px",
          pluck && (horizontal ? "string-pluck-y" : "string-pluck-x"),
        )}
        style={{
          ...(horizontal ? { height: `${1 + (5 - string) * 0.4}px` } : null),
          animationDelay: pluck ? `${stringDelay}ms` : undefined,
        }}
      />
      {(mark || showNames) && !dead && (
        <span
          key={`${mark?.pulse ?? role ?? "name"}-${pop ? waveId : "rest"}`}
          className={cn(
            "relative z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium tabular-nums",
            role === "root" && "bg-brass text-brass-ink",
            role === "target" && "bg-brass text-brass-ink ring-2 ring-fg",
            role === "good" && "bg-brass text-brass-ink",
            role === "bad" && "bg-surface-2 text-muted ring-1 ring-line",
            role === "miss" && "bg-fg text-brass-ink miss-glow",
            role === "held" && "bg-brass text-brass-ink tone-hold",
            role === "lick" && "bg-brass text-brass-ink tone-arrive",
            (role === "tone" || (!role && showNames)) && "bg-fg text-brass-ink",
            !mark && showNames && "bg-surface text-muted ring-1 ring-line",
          noteDelay !== null && role !== "held" && role !== "lick" && "note-pop",
          )}
          style={pop ? { animationDelay: `${noteDelay}ms` } : undefined}
        >
          {mark?.label ?? name}
        </span>
      )}
    </button>
  );
}
