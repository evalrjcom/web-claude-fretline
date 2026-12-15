import { useEffect, useRef, useState } from "react";
import { ensureAudio, playClick } from "@/lib/guitar/audio";
import { CHORDS, chordById, type ChordShape } from "@/lib/guitar/chords";
import { ChordDiagram } from "@/components/chord-diagram";
import { cn } from "@/lib/cn";

const CHOICES = CHORDS.filter((chord) => chord.group === "open" || chord.group === "power");

type Props = {
  chordA?: string;
  chordB?: string;
  seconds?: number;
  bpm?: number;
  locked?: boolean;
  onFinished?: (count: number) => void;
};

function shapeOf(id: string, fallback: string): ChordShape {
  try {
    return chordById(id);
  } catch {
    return chordById(fallback);
  }
}

export function ChangeClock({ chordA = "G", chordB = "C", seconds = 60, bpm = 72, locked = false, onFinished }: Props) {
  const [a, setA] = useState(chordA);
  const [b, setB] = useState(chordB);
  const [tempo, setTempo] = useState(bpm);
  const [running, setRunning] = useState(false);
  const [left, setLeft] = useState(seconds);
  const [bar, setBar] = useState(0);
  const [cleans, setCleans] = useState(0);
  const [done, setDone] = useState(false);
  const [runId, setRunId] = useState(0);
  const cleansRef = useRef(0);
  const finished = useRef(false);
  const finishRef = useRef(onFinished);
  finishRef.current = onFinished;

  useEffect(() => {
    setA(chordA);
    setB(chordB);
    setTempo(bpm);
    setLeft(seconds);
  }, [chordA, chordB, bpm, seconds]);

  useEffect(() => {
    if (!running) return;
    const audio = ensureAudio();
    const started = performance.now();
    let next = audio.currentTime + 0.08;
    let index = 0;
    const step = 60 / tempo;
    const timer = window.setInterval(() => {
      const remain = seconds - (performance.now() - started) / 1000;
      setLeft(Math.max(0, remain));
      if (remain <= 0) {
        window.clearInterval(timer);
        setRunning(false);
        setDone(true);
        if (!finished.current) {
          finished.current = true;
          finishRef.current?.(cleansRef.current);
        }
        return;
      }
      const now = audio.currentTime;
      if (next < now - 0.05) {
        const skipped = Math.floor((now - next) / step);
        index += skipped;
        next += skipped * step;
      }
      while (next < now + 0.12) {
        const beat = index % 4;
        playClick(next, beat === 0);
        if (beat === 0) setBar(Math.floor(index / 4));
        next += step;
        index += 1;
      }
    }, 25);
    return () => window.clearInterval(timer);
  }, [running, runId, seconds, tempo]);

  const shape = shapeOf(bar % 2 === 0 ? a : b, "G");

  function begin() {
    ensureAudio();
    cleansRef.current = 0;
    finished.current = false;
    setCleans(0);
    setBar(0);
    setLeft(seconds);
    setDone(false);
    setRunId((value) => value + 1);
    setRunning(true);
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-end justify-between gap-3">
        <p key={shape.id} className="phase-in font-display text-4xl text-fg">
          {shape.name}
        </p>
        <p className="text-sm tabular-nums text-muted">
          {done ? `${cleans} clean` : running ? `${Math.ceil(left)}s` : `${seconds}s`}
        </p>
      </div>
      <p className="mt-2 text-sm text-muted">Change on beat one. Tap only when the new chord is clean.</p>
      <div className="mt-4 flex justify-center">
        <ChordDiagram shape={shape} sweep={running ? bar + 1 : 0} />
      </div>
      {!locked && (
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <ChordPick label="First" value={a} onChange={setA} />
          <ChordPick label="Second" value={b} onChange={setB} />
        </div>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTempo((value) => Math.max(40, value - 4))}
          disabled={running}
          className="min-h-11 rounded-full border border-line px-4 text-sm text-fg disabled:opacity-40"
        >
          Slower
        </button>
        <p className="flex min-h-11 items-center text-sm tabular-nums text-muted">{tempo} bpm</p>
        <button
          type="button"
          onClick={() => setTempo((value) => Math.min(160, value + 4))}
          disabled={running}
          className="min-h-11 rounded-full border border-line px-4 text-sm text-fg disabled:opacity-40"
        >
          Faster
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={begin}
          className="min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
        >
          {done ? "Again" : running ? "Restart" : "Start"}
        </button>
        <button
          type="button"
          disabled={!running}
          onPointerDown={() => {
            if (!running) return;
            cleansRef.current += 1;
            setCleans(cleansRef.current);
          }}
          className="min-h-14 flex-1 rounded-full border border-line bg-bg-raised px-5 text-base font-medium text-fg disabled:opacity-40"
        >
          Clean change · {cleans}
        </button>
      </div>
      {done && <p className="mt-3 text-sm text-muted">{cleans} clean changes. The number is yours to trust.</p>}
    </div>
  );
}

function ChordPick({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  return (
    <label className="block text-sm text-muted">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={cn("mt-1 block min-h-11 w-full rounded-lg border border-line bg-bg-raised px-3 text-fg")}
      >
        {CHOICES.map((chord) => (
          <option key={chord.id} value={chord.id}>
            {chord.name}
          </option>
        ))}
      </select>
    </label>
  );
}
