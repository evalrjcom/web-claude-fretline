import { useEffect, useRef, useState } from "react";
import { ensureAudio, playClick } from "@/lib/guitar/audio";
import { cn } from "@/lib/cn";

type Meter = "4/4" | "3/4" | "6/8";
type Sub = "quarter" | "eighth" | "triplet" | "sixteenth";

const SUBS: Sub[] = ["quarter", "eighth", "triplet", "sixteenth"];

function intervalMs(bpm: number, meter: Meter, sub: Sub): number {
  if (meter === "6/8") return 60 / bpm / 3;
  const perBeat = { quarter: 1, eighth: 2, triplet: 3, sixteenth: 4 }[sub];
  return 60 / bpm / perBeat;
}

function clicksPerBar(meter: Meter, sub: Sub): number {
  if (meter === "6/8") return 6;
  const beats = meter === "3/4" ? 3 : 4;
  const perBeat = { quarter: 1, eighth: 2, triplet: 3, sixteenth: 4 }[sub];
  return beats * perBeat;
}

export function Metronome({ initialBpm = 80 }: { initialBpm?: number }) {
  const [bpm, setBpm] = useState(initialBpm);
  const [meter, setMeter] = useState<Meter>("4/4");
  const [sub, setSub] = useState<Sub>("quarter");
  const [running, setRunning] = useState(false);
  const [beat, setBeat] = useState(0);
  const taps = useRef<number[]>([]);
  const bpmRef = useRef(bpm);
  const meterRef = useRef(meter);
  const subRef = useRef(sub);
  bpmRef.current = bpm;
  meterRef.current = meter;
  subRef.current = sub;

  useEffect(() => {
    if (!running) return;
    const audio = ensureAudio();
    let next = audio.currentTime + 0.08;
    let index = 0;
    const timer = window.setInterval(() => {
      const step = intervalMs(bpmRef.current, meterRef.current, subRef.current);
      if (!(step > 0)) return;
      const bar = clicksPerBar(meterRef.current, subRef.current);
      const now = audio.currentTime;
      // Skip the backlog after the tab sleeps instead of firing a burst of clicks.
      if (next < now - 0.05) {
        const skipped = Math.floor((now - next) / step);
        index += skipped;
        next += skipped * step;
      }
      while (next < now + 0.12) {
        const place = index % bar;
        const accent = meterRef.current === "6/8" ? place === 0 || place === 3 : place === 0;
        playClick(next, accent);
        const shown = place;
        queueMicrotask(() => setBeat(shown));
        next += step;
        index += 1;
      }
    }, 25);
    return () => window.clearInterval(timer);
  }, [running]);

  function tapTempo() {
    const now = performance.now();
    const recent = taps.current.filter((stamp) => now - stamp < 2400);
    recent.push(now);
    taps.current = recent;
    if (recent.length < 2) return;
    const gaps = recent.slice(1).map((stamp, index) => stamp - recent[index]);
    const average = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
    setBpm(Math.round(Math.min(220, Math.max(40, 60000 / average))));
  }

  const count = clicksPerBar(meter, sub);

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          aria-label="Slower"
          onClick={() => setBpm((value) => Math.max(40, value - 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-lg text-fg"
        >
          −
        </button>
        <div className="text-center">
          <p className="font-display text-6xl tabular-nums text-fg">{bpm}</p>
          <p className="text-sm text-muted">{meter === "6/8" ? "dotted quarter" : "quarter note"}</p>
        </div>
        <button
          type="button"
          aria-label="Faster"
          onClick={() => setBpm((value) => Math.min(220, value + 1))}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-line text-lg text-fg"
        >
          +
        </button>
      </div>
      <div className="mt-4 flex justify-center gap-2">
        {Array.from({ length: count }, (_, index) => (
          <span
            key={index}
            className={cn(
              "h-2.5 w-2.5 rounded-full",
              running && beat === index ? "beat-pulse bg-brass" : "bg-line",
            )}
          />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(["4/4", "3/4", "6/8"] as Meter[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMeter(item)}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm",
              meter === item ? "bg-brass text-brass-ink" : "border border-line text-muted",
            )}
          >
            {item}
          </button>
        ))}
      </div>
      {meter !== "6/8" && (
        <div className="mt-2 flex flex-wrap gap-2">
          {SUBS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSub(item)}
              className={cn(
                "min-h-11 rounded-full px-4 text-sm capitalize",
                sub === item ? "bg-fg text-brass-ink" : "border border-line text-muted",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      )}
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => {
            ensureAudio();
            setRunning((value) => !value);
          }}
          className="min-h-11 flex-1 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
        >
          {running ? "Stop" : "Start"}
        </button>
        <button
          type="button"
          onClick={tapTempo}
          className="min-h-11 rounded-full border border-line px-5 text-sm text-fg"
        >
          Tap
        </button>
      </div>
    </div>
  );
}
