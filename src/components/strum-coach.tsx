import { useEffect, useRef, useState } from "react";
import { audioNow, ensureAudio, playClick } from "@/lib/guitar/audio";
import type { StrumCell } from "@/lib/guitar/curriculum";
import { easedTempo, STRUM_PASS } from "@/lib/guitar/practice";
import { cn } from "@/lib/cn";

type Props = {
  bpm: number;
  pattern: StrumCell[];
  bars: number;
  changes?: { atBar: number; label: string }[];
  onDone?: (hits: number, total: number) => void;
};

export function StrumCoach({ bpm, pattern, bars, changes = [], onDone }: Props) {
  const target = bpm;
  const [tempo, setTempo] = useState(() => easedTempo(bpm));
  const [nudge, setNudge] = useState(0);
  const [running, setRunning] = useState(false);
  const [stepInBar, setStepInBar] = useState(0);
  const [counting, setCounting] = useState(false);
  const [label, setLabel] = useState(changes[0]?.label ?? "Strum");
  const [hits, setHits] = useState(0);
  const [done, setDone] = useState(false);
  const startRef = useRef(0);
  const eighthRef = useRef(60 / tempo / 2);
  const hitsRef = useRef(new Set<number>());
  const reported = useRef(false);
  // The done effect re-runs when the tempo state updates. Without this it would add 4 twice.
  const bumped = useRef(false);
  const changesRef = useRef(changes);
  const [runId, setRunId] = useState(0);
  changesRef.current = changes;

  const expected = bars * pattern.filter((cell) => cell !== ".").length;

  useEffect(() => {
    if (!running) return;
    if (!(bpm > 0) || pattern.length === 0) return;
    const audio = ensureAudio();
    const eighth = 60 / tempo / 2;
    eighthRef.current = eighth;
    const countIn = pattern.length;
    const total = countIn + bars * pattern.length;
    const start = audio.currentTime + 0.12;
    startRef.current = start;
    let next = start;
    let index = 0;
    let timer = 0;

    const tick = () => {
      const now = audio.currentTime;
      // A backgrounded tab used to dump every missed click the moment it woke up.
      if (next < now - 0.05) {
        const skipped = Math.floor((now - next) / eighth);
        index += skipped;
        next += skipped * eighth;
      }
      while (index < total && next < now + 0.12) {
        const scheduled = index;
        const inCount = scheduled < countIn;
        const local = inCount ? scheduled : scheduled - countIn;
        const cell = local % pattern.length;
        const bar = Math.floor(local / pattern.length);
        if (inCount || pattern[cell] !== ".") playClick(next, !inCount && cell === 0);
        next += eighth;
        index += 1;
        queueMicrotask(() => {
          setCounting(inCount);
          setStepInBar(cell);
          if (!inCount) {
            const change = [...changesRef.current].reverse().find((item) => bar >= item.atBar);
            if (change) setLabel(change.label);
          }
        });
      }
      if (index >= total) {
        window.clearInterval(timer);
        setRunning(false);
        setDone(true);
        setCounting(false);
      }
    };
    timer = window.setInterval(tick, 25);
    return () => window.clearInterval(timer);
  }, [running, runId, tempo, bars, pattern]);

  useEffect(() => {
    if (done && !reported.current) {
      reported.current = true;
      const count = hitsRef.current.size;
      onDone?.(count, expected);
      if (!bumped.current && expected > 0 && count / expected >= STRUM_PASS && tempo < target) {
        bumped.current = true;
        setTempo((value) => Math.min(target, value + 4));
        setNudge((value) => value + 1);
      }
    }
  }, [done, expected, onDone, tempo, target]);

  function start() {
    ensureAudio();
    hitsRef.current = new Set();
    reported.current = false;
    bumped.current = false;
    setHits(0);
    setDone(false);
    setCounting(true);
    setStepInBar(0);
    setLabel(changes[0]?.label ?? "Strum");
    // runId restarts the clock even when Start is pressed while a pass is already going.
    setRunId((value) => value + 1);
    setRunning(true);
  }

  function tap() {
    if (!running) return;
    const eighth = eighthRef.current;
    const elapsed = audioNow() - startRef.current;
    const index = Math.round(elapsed / eighth);
    const countIn = pattern.length;
    if (index < countIn) return;
    const center = startRef.current + index * eighth;
    if (Math.abs(audioNow() - center) > eighth * 0.45) return;
    const cell = (index - countIn) % pattern.length;
    if (pattern[cell] === ".") return;
    if (hitsRef.current.has(index)) return;
    hitsRef.current.add(index);
    setHits(hitsRef.current.size);
  }

  const accuracy = expected === 0 ? 0 : Math.round((hits / expected) * 100);

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-end justify-between gap-3">
        <p className="font-display text-3xl text-fg">{counting && running ? "Count" : label}</p>
        <p key={nudge} className={cn("text-sm tabular-nums text-muted", nudge > 0 && "tempo-nudge")}>
          {tempo} of {target}
          {done ? ` · ${accuracy}%` : running ? ` · ${hits}/${expected}` : ""}
        </p>
      </div>
      <div className="mt-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${pattern.length}, minmax(0, 1fr))` }}>
        {pattern.map((cell, index) => (
          <div
            key={`${cell}-${index}`}
            className={cn(
              "flex h-11 items-center justify-center rounded-md border text-sm",
              stepInBar === index && running ? "beat-land border-brass bg-brass text-brass-ink" : "border-line text-muted",
              cell === "." && stepInBar !== index && "text-faint",
            )}
          >
            {cell === "." ? "·" : cell}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={start}
          className="min-h-11 rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
        >
          {done ? "Try again" : running ? "Restart" : "Start"}
        </button>
        <button
          type="button"
          onPointerDown={tap}
          disabled={!running}
          className="min-h-14 flex-1 rounded-full border border-line bg-bg-raised px-5 text-base font-medium text-fg disabled:opacity-40"
        >
          Tap the strums
        </button>
      </div>
      {done && (
        <p className="mt-3 text-sm text-muted">
          {accuracy >= 70
            ? tempo < target
              ? "In time. Next pass is a little faster."
              : "In time. That grid will hold a chord change."
            : "The misses are information. Empty cells are rests — only tap D and U."}
        </p>
      )}
    </div>
  );
}
