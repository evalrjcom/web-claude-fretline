import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ChordDiagram } from "@/components/chord-diagram";
import { Fretboard, type FretMark, type PlayCue } from "@/components/fretboard";
import { PhrasePlayer } from "@/components/phrase-player";
import { useShellCycle } from "@/components/shell-motion";
import { ensureAudio, playMidi, playMidis, playSequence } from "@/lib/guitar/audio";
import {
  CHORDS,
  GROUP_LABEL,
  QUALITIES,
  QUALITY_INTERVALS,
  gripFor,
  gripMarks,
  shapeMidis,
  soundingNotes,
  tonesGrip,
  withCapo,
  type ChordGroup,
  type QualityId,
} from "@/lib/guitar/chords";
import type { FretNote } from "@/lib/guitar/practice";
import {
  INTERVAL_NAMES,
  ROOTS,
  SCALES,
  STRING_FULL,
  TUNINGS,
  noteName,
  pcOf,
  positionsFor,
  preferFlats,
  tuningById,
  type ScaleId,
  type TuningId,
} from "@/lib/guitar/theory";
import { cn } from "@/lib/cn";
import { useProgress } from "@/lib/progress";

export const Route = createFileRoute("/neck")({
  component: NeckPage,
});

type View = "explore" | "chords";
type Asked = { interval: number; options: number[] };

const INTERVAL_LONG = [
  "unison",
  "minor 2nd",
  "major 2nd",
  "minor 3rd",
  "major 3rd",
  "perfect 4th",
  "tritone",
  "perfect 5th",
  "minor 6th",
  "major 6th",
  "minor 7th",
  "major 7th",
] as const;

function NeckPage() {
  const [view, setView] = useState<View>("explore");
  const [tuningId, setTuningId] = useState<TuningId>("standard");
  const [root, setRoot] = useState<(typeof ROOTS)[number]>("A");
  const [mode, setMode] = useState<"scale" | "chord" | "note">("chord");
  const [scaleId, setScaleId] = useState<ScaleId>("min-pent");
  const [quality, setQuality] = useState<QualityId>("major");
  const [names, setNames] = useState(false);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<ChordGroup | "all">("all");
  const [selectedId, setSelectedId] = useState("G");
  const [capo, setCapo] = useState(0);
  const [shells, setShells] = useState(false);
  const [drone, setDrone] = useState(false);
  const [cue, setCue] = useState<PlayCue | null>(null);
  const [sweep, setSweep] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [draft, setDraft] = useState<FretNote[]>([]);
  const [spot, setSpot] = useState<number | null>(null);
  const [asked, setAsked] = useState<Asked | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const misses = useProgress((state) => state.misses);
  const lick = useProgress((state) => state.lick);
  const setLick = useProgress((state) => state.setLick);

  const tuning = tuningById(tuningId);
  const flats = preferFlats(root);
  const scale = SCALES.find((item) => item.id === scaleId) ?? SCALES[0];
  const shellsOk = tuning.id === "standard" && capo === 0;
  const shell = useShellCycle(shells && shellsOk);

  useEffect(() => {
    if (!shells || !shellsOk) return;
    setCue({
      id: Date.now(),
      gap: 48,
      notes: shell.marks.map((mark) => ({ string: mark.string, fret: mark.fret })),
    });
    // The mark array is new every render. The chord name is when the voicing actually moves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shells, shellsOk, shell.name]);
  const droneOk = mode === "scale" && (scaleId === "min-pent" || scaleId === "maj-pent") && !(shells && shellsOk);
  const stuck = misses.find((miss) => miss.count >= 2);
  const heard = drawing ? draft : lick;

  useEffect(() => {
    if (!drone || !droneOk) return;
    const rootPc = pcOf(root);
    const rootMidi = 40 + ((rootPc - 4 + 12) % 12);
    let fifthMidi = 40 + ((((rootPc + 7) % 12) - 4 + 12) % 12);
    if (fifthMidi <= rootMidi) fifthMidi += 12;
    const hit = () => {
      playMidi(rootMidi, 0, 0.28, 2.4);
      playMidi(fifthMidi, 0, 0.16, 2.4);
    };
    hit();
    const timer = window.setInterval(hit, 2000);
    return () => window.clearInterval(timer);
  }, [drone, droneOk, root]);

  const baseMarks: FretMark[] = (() => {
    if (shells && shellsOk) return shell.marks;
    if (mode === "note") {
      const pc = pcOf(root);
      const all: FretMark[] = [];
      tuning.midis.forEach((open, string) => {
        for (let fret = capo; fret <= 15; fret += 1) {
          if ((open + fret) % 12 === pc) {
            all.push({ string, fret, role: "root", label: names ? noteName(pc, flats) : undefined });
          }
        }
      });
      return all;
    }
    if (mode === "chord") {
      const frets =
        tuning.id === "standard" ? gripFor(root, quality) : tonesGrip(tuning.midis, root, QUALITY_INTERVALS[quality]);
      const soundingRoot = (pcOf(root) + capo) % 12;
      return gripMarks(withCapo(frets, capo))
        .filter((mark) => mark.fret <= 15)
        .map((mark) => {
          const pc = (tuning.midis[mark.string] + mark.fret) % 12;
          return {
            ...mark,
            role: pc === soundingRoot ? ("root" as const) : ("tone" as const),
            label: names ? noteName(pc, flats) : undefined,
          };
        });
    }
    const soundingRoot = (pcOf(root) + capo) % 12;
    return positionsFor(tuning.midis, root, scale.intervals, 15)
      .map((mark) => ({ ...mark, fret: mark.fret + capo }))
      .filter((mark) => mark.fret <= 15)
      .map((mark) => {
        const pc = (tuning.midis[mark.string] + mark.fret) % 12;
        const isRoot = pc === soundingRoot;
        return {
          string: mark.string,
          fret: mark.fret,
          role: isRoot ? ("root" as const) : ("tone" as const),
          label: names ? (isRoot ? "R" : noteName(pc, flats)) : undefined,
        };
      });
  })();

  const lickMarks: FretMark[] = heard.map((note, index) => ({
    string: note.string,
    fret: note.fret,
    role: spot === index ? "target" : "lick",
    pulse: spot === index ? `spot-${index}` : `lick-${note.string}-${note.fret}-${index}`,
  }));
  const showMiss = tuning.id === "standard" && capo === 0 && !(shells && shellsOk) && !drawing;
  const missMarks: FretMark[] = showMiss
    ? misses.map((miss) => ({
        string: miss.string,
        fret: miss.fret,
        role: "miss" as const,
        pulse: `miss-${miss.string}-${miss.fret}`,
      }))
    : [];
  const marks = [...lickMarks, ...missMarks, ...baseMarks];

  const filtered = CHORDS.filter((chord) => {
    const matchesGroup = group === "all" || chord.group === group;
    const matchesQuery = chord.name.toLowerCase().includes(query.trim().toLowerCase());
    return matchesGroup && matchesQuery;
  });
  const selected = filtered.find((chord) => chord.id === selectedId) ?? filtered[0];

  function playCurrent() {
    if (mode === "chord") {
      const frets =
        tuning.id === "standard" ? gripFor(root, quality) : tonesGrip(tuning.midis, root, QUALITY_INTERVALS[quality]);
      const voiced = withCapo(frets, capo);
      playMidis(shapeMidis(voiced, tuning.midis));
      setCue({
        id: Date.now(),
        gap: 48,
        notes: gripMarks(voiced),
      });
      return;
    }
    const shift = mode === "note" ? 0 : capo;
    const positions = positionsFor(tuning.midis, root, mode === "note" ? [0] : scale.intervals, 12).filter(
      (mark) => mark.fret >= (mode === "note" ? capo : 0) && mark.fret + shift <= 12,
    );
    const byMidi = new Map<number, { string: number; fret: number; midi: number }>();
    for (const mark of positions) {
      const midi = mark.midi + shift;
      if (!byMidi.has(midi)) byMidi.set(midi, { string: mark.string, fret: mark.fret + shift, midi });
    }
    const notes = [...byMidi.values()].sort((a, b) => a.midi - b.midi).slice(0, 16);
    playSequence(
      notes.map((note) => note.midi),
      0.14,
    );
    setCue({ id: Date.now(), gap: 140, notes });
  }

  function onFret(string: number, fret: number) {
    if (fret < capo) return;
    if (drawing) {
      setDraft((notes) => (notes.length >= 12 ? notes : [...notes, { string, fret }]));
      setAsked(null);
      return;
    }
    const open = tuning.midis[string];
    if (open === undefined) return;
    const soundingRoot = (pcOf(root) + capo) % 12;
    const interval = (((open + fret) % 12) - soundingRoot + 12) % 12;
    const pool = INTERVAL_NAMES.map((_, index) => index).filter((index) => index !== interval);
    for (let index = pool.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(Math.random() * (index + 1));
      const held = pool[index];
      pool[index] = pool[swap];
      pool[swap] = held;
    }
    setAsked({ interval, options: [...pool.slice(0, 3), interval].sort((a, b) => a - b) });
    setGuess(null);
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-6 md:px-8 md:py-10">
      <p className="text-sm text-brass">The neck</p>
      <h1 className="mt-2 text-4xl text-fg">See it, then hear it.</h1>
      <div className="mt-4 flex gap-2">
        {(["explore", "chords"] as View[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setView(item)}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm capitalize",
              view === item ? "bg-brass text-brass-ink" : "border border-line text-muted",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {view === "explore" ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            {TUNINGS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTuningId(item.id)}
                className={cn(
                  "min-h-11 rounded-full px-3 text-sm",
                  tuningId === item.id ? "bg-fg text-brass-ink" : "border border-line text-muted",
                )}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-faint">
            {tuning.label}
            {tuning.id !== "standard" && mode === "chord"
              ? " · chord tones for this tuning, not a standard-shape diagram"
              : ""}
          </p>
          <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
            <span className="shrink-0 text-sm text-muted">Capo</span>
            {Array.from({ length: 8 }, (_, fret) => (
              <button
                key={fret}
                type="button"
                onClick={() => {
                  setCapo(fret);
                  setAsked(null);
                }}
                className={cn(
                  "min-h-11 min-w-11 shrink-0 rounded-full text-sm",
                  capo === fret ? "bg-brass text-brass-ink" : "border border-line text-muted",
                )}
              >
                {fret}
              </button>
            ))}
          </div>
          {capo > 0 && (
            <p key={capo} className="phase-in mt-2 text-sm text-faint">
              This shape sounds {capo} {capo === 1 ? "fret" : "frets"} higher. The bar is the new nut.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                ["chord", "Chord"],
                ["scale", "Scale"],
                ["note", "Single note"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={cn(
                  "min-h-11 rounded-full px-4 text-sm",
                  mode === id ? "bg-brass text-brass-ink" : "border border-line text-muted",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
            {ROOTS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setRoot(item)}
                className={cn(
                  "min-h-11 min-w-11 shrink-0 rounded-full text-sm",
                  root === item ? "bg-brass text-brass-ink" : "border border-line text-muted",
                )}
              >
                {item}
              </button>
            ))}
          </div>
          {mode === "scale" && (
            <label className="mt-3 block text-sm text-muted">
              Scale
              <select
                value={scaleId}
                onChange={(event) => setScaleId(event.target.value as ScaleId)}
                className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-fg"
              >
                {SCALES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name} — {item.hint}
                  </option>
                ))}
              </select>
            </label>
          )}
          {mode === "chord" && (
            <div className="mt-3 flex flex-wrap gap-2">
              {QUALITIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setQuality(item.id)}
                  className={cn(
                    "min-h-11 rounded-full px-3 text-sm",
                    quality === item.id ? "bg-fg text-brass-ink" : "border border-line text-muted",
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={playCurrent}
              className="min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
            >
              {mode === "chord" ? "Play chord" : "Play notes"}
            </button>
            <button
              type="button"
              onClick={() => setNames((value) => !value)}
              className="min-h-11 rounded-full border border-line px-4 text-sm text-fg"
            >
              {names ? "Hide names" : "Show names"}
            </button>
            <button
              type="button"
              disabled={!shellsOk && !shells}
              onClick={() => {
                ensureAudio();
                setShells((value) => !value);
              }}
              className="min-h-11 rounded-full border border-line px-4 text-sm text-fg disabled:opacity-40"
            >
              {shells ? "Stop shells" : "Shells"}
            </button>
            {(droneOk || drone) && (
              <button
                type="button"
                onClick={() => {
                  ensureAudio();
                  setDrone((value) => !value);
                }}
                className="min-h-11 rounded-full border border-line px-4 text-sm text-fg"
              >
                {drone ? "Stop drone" : "Drone"}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setDrawing((value) => {
                  if (!value) setDraft(lick);
                  return !value;
                });
                setAsked(null);
              }}
              className="min-h-11 rounded-full border border-line px-4 text-sm text-fg"
            >
              {drawing ? "Done drawing" : "Draw a lick"}
            </button>
          </div>
          {shells && shellsOk && (
            <p className="phase-in mt-3 text-sm text-muted">
              {shell.name}. A tone that stays holds. A tone that moves arrives.
            </p>
          )}
          {stuck && showMiss && (
            <p className="mt-3 text-sm text-muted">
              {STRING_FULL[stuck.string]}, fret {stuck.fret}, is on the neck. It was missed more than once.
            </p>
          )}
          {drawing && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="text-sm tabular-nums text-muted">{draft.length} of 12</p>
              <button
                type="button"
                onClick={() => setDraft((notes) => notes.slice(0, -1))}
                className="min-h-11 rounded-full border border-line px-4 text-sm text-fg"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={() => setDraft([])}
                className="min-h-11 rounded-full border border-line px-4 text-sm text-fg"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={draft.length === 0}
                onClick={() => setLick(draft)}
                className="min-h-11 rounded-full bg-brass px-4 text-sm font-medium text-brass-ink disabled:opacity-40"
              >
                Save
              </button>
            </div>
          )}
          <div className="mt-4">
            <Fretboard
              tuning={tuning.midis}
              marks={marks}
              rootName={root}
              fretCount={15}
              showNames={false}
              onSelect={onFret}
              capo={capo}
              stringNames={soundingStringNames(tuning.midis, capo, flats, tuning.label)}
              cue={cue}
            />
          </div>
          {asked && !drawing && (
            <div key={`${asked.interval}-${asked.options.join("-")}`} className="phase-in mt-3">
              <p className="text-sm text-muted">From the {root} shape, this note is…</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {asked.options.map((option) => {
                  const chosen = guess === option;
                  const right = guess !== null && option === asked.interval;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={guess !== null}
                      onClick={() => setGuess(option)}
                      className={cn(
                        "min-h-11 rounded-full px-3 text-sm",
                        right && "bg-brass text-brass-ink",
                        chosen && !right && "border border-line bg-surface-2 text-muted",
                        !right && !chosen && "border border-line text-fg",
                      )}
                    >
                      {INTERVAL_NAMES[option]}
                    </button>
                  );
                })}
              </div>
              {guess !== null && (
                <p className="mt-2 text-sm text-fg">
                  {INTERVAL_NAMES[asked.interval]} · {INTERVAL_LONG[asked.interval]}
                </p>
              )}
            </div>
          )}
          {heard.length > 0 && (
            <PhrasePlayer
              notes={heard}
              name={drawing ? "This lick" : "Saved lick"}
              bpm={60}
              tuning={tuning.midis}
              onSpot={(index) => {
                setSpot(index);
                if (index === null) return;
                const note = heard[index];
                if (note) setCue({ id: Date.now(), notes: [note], gap: 0 });
              }}
            />
          )}
        </>
      ) : (
        <>
          <label className="mt-4 block text-sm text-muted">
            Search
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="G, Am7, shell…"
              className="mt-1 block min-h-11 w-full rounded-lg border border-line bg-surface px-3 text-fg placeholder:text-faint"
            />
          </label>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            <FilterChip active={group === "all"} onClick={() => setGroup("all")} label="All" />
            {(Object.keys(GROUP_LABEL) as ChordGroup[]).map((item) => (
              <FilterChip
                key={item}
                active={group === item}
                onClick={() => setGroup(item)}
                label={GROUP_LABEL[item]}
              />
            ))}
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-[180px_1fr]">
            <ul className="max-h-80 overflow-auto rounded-lg border border-line">
              {filtered.map((chord) => (
                <li key={chord.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(chord.id)}
                    className={cn(
                      "flex min-h-11 w-full items-center px-3 text-left text-sm",
                      selected?.id === chord.id ? "bg-surface text-brass" : "text-fg",
                    )}
                  >
                    {chord.name}
                  </button>
                </li>
              ))}
              {filtered.length === 0 && <li className="px-3 py-4 text-sm text-muted">No chord by that name.</li>}
            </ul>
            {selected && (
              <div>
                <ChordDiagram shape={selected} sweep={sweep} />
                <p className="mt-2 text-sm text-muted">
                  {soundingNotes(selected.frets, preferFlats(selected.root)).join(" · ") || "Muted"}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playMidis(shapeMidis(selected.frets));
                    setSweep((value) => value + 1);
                  }}
                  className="mt-3 min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
                >
                  Hear {selected.name}
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </main>
  );
}

function openStringNames(label: string): string[] {
  const parts = label.split(" ");
  if (parts.length >= 2 && parts[0] === parts[parts.length - 1]) {
    parts[parts.length - 1] = parts[parts.length - 1].toLowerCase();
  }
  return parts;
}

function soundingStringNames(midis: readonly number[], capo: number, flats: boolean, label: string): string[] {
  if (capo <= 0) return openStringNames(label);
  const names = midis.map((midi) => noteName((midi + capo) % 12, flats));
  if (names.length >= 2 && names[0] === names[names.length - 1]) {
    names[names.length - 1] = names[names.length - 1].toLowerCase();
  }
  return names;
}

function FilterChip({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "min-h-11 shrink-0 rounded-full px-3 text-sm",
        active ? "bg-brass text-brass-ink" : "border border-line text-muted",
      )}
    >
      {label}
    </button>
  );
}
