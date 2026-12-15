import { useEffect, useRef, useState } from "react";
import { playMidi } from "@/lib/guitar/audio";
import { detectPitch } from "@/lib/guitar/pitch";
import { cn } from "@/lib/cn";
import { TUNINGS, freqToMidi, midiToName, noteName, tuningById, type TuningId } from "@/lib/guitar/theory";

type Status = "idle" | "live" | "denied" | "error";

export function Tuner() {
  const [status, setStatus] = useState<Status>("idle");
  const [freq, setFreq] = useState<number | null>(null);
  const [tuningId, setTuningId] = useState<TuningId>("standard");
  const stopRef = useRef<(() => void) | null>(null);
  const generation = useRef(0);
  const shown = useRef("");

  useEffect(
    () => () => {
      // Bumping the token closes a stream that resolves after the page has already gone.
      generation.current += 1;
      stopRef.current?.();
      stopRef.current = null;
    },
    [],
  );

  async function start() {
    const token = generation.current + 1;
    generation.current = token;
    // A second tap before getUserMedia resolves used to leak the first stream.
    stopRef.current?.();
    stopRef.current = null;
    let audio: AudioContext | null = null;
    try {
      audio = new AudioContext();
      if (audio.state === "suspended") await audio.resume();
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      });
      if (token !== generation.current) {
        stream.getTracks().forEach((track) => track.stop());
        void audio.close();
        return;
      }
      const sampleRate = audio.sampleRate;
      const source = audio.createMediaStreamSource(stream);
      const analyser = audio.createAnalyser();
      analyser.fftSize = 4096;
      source.connect(analyser);
      const buffer = new Float32Array(analyser.fftSize);
      let frame = 0;
      let raf = 0;
      const loop = () => {
        frame += 1;
        if (frame % 3 === 0) {
          analyser.getFloatTimeDomainData(buffer);
          const next = detectPitch(buffer, sampleRate);
          const key = next === null ? "" : `${Math.round(freqToMidi(next) * 20)}`;
          if (key !== shown.current) {
            shown.current = key;
            setFreq(next);
          }
        }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const live = audio;
      stopRef.current = () => {
        cancelAnimationFrame(raf);
        stream.getTracks().forEach((track) => track.stop());
        source.disconnect();
        void live.close();
      };
      setStatus("live");
    } catch (error) {
      // A denied prompt used to leave the AudioContext open. Browsers cap how many you can create.
      void audio?.close();
      if (token !== generation.current) return;
      const name = error instanceof DOMException ? error.name : "";
      setStatus(name === "NotAllowedError" || name === "SecurityError" ? "denied" : "error");
    }
  }

  function stop() {
    generation.current += 1;
    stopRef.current?.();
    stopRef.current = null;
    shown.current = "";
    setStatus("idle");
    setFreq(null);
  }

  const midiFloat = freq ? freqToMidi(freq) : null;
  const nearest = midiFloat === null ? null : Math.round(midiFloat);
  const cents = midiFloat === null || nearest === null ? 0 : Math.round((midiFloat - nearest) * 100);
  const inTune = freq !== null && Math.abs(cents) <= 8;
  const marker = Math.min(100, Math.max(0, ((Math.min(50, Math.max(-50, cents)) + 50) / 100) * 100));
  const tuning = tuningById(tuningId);
  const labels = tuningLabels(tuning.label);
  const stringScore =
    midiFloat === null
      ? tuning.midis.map(() => Number.POSITIVE_INFINITY)
      : tuning.midis.map((open) => {
          let delta = midiFloat - open;
          delta = ((delta + 6) % 12 + 12) % 12 - 6;
          return Math.abs(delta * 100) * 1000 + Math.abs(midiFloat - open);
        });
  const bestString = stringScore.indexOf(Math.min(...stringScore));

  return (
    <div className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-end justify-between">
        <div>
          <p className="font-display text-6xl leading-none text-fg">
            {nearest === null ? "–" : noteName(((nearest % 12) + 12) % 12)}
          </p>
          <p className="mt-1 text-sm tabular-nums text-muted">
            {nearest === null ? "Waiting for a note" : midiToName(nearest)}
            {freq ? ` · ${freq.toFixed(1)} Hz` : ""}
          </p>
        </div>
        <p className={cn("text-sm", inTune ? "text-brass" : "text-muted")}>
          {freq === null ? "" : inTune ? "In tune" : `${cents > 0 ? "+" : ""}${cents} cents`}
        </p>
      </div>
      <div className="relative mt-4 h-3 rounded-full bg-bg-raised">
        <span className="absolute top-0 left-1/2 h-3 w-px bg-brass" />
        <span
          className={cn(
            "tuner-needle absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full",
            inTune ? "bg-brass" : "bg-fg",
          )}
          style={{ left: `calc(${marker}% - 8px)` }}
        />
      </div>
      <p className="mt-1 flex justify-between text-xs text-faint">
        <span>flat</span>
        <span>sharp</span>
      </p>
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
      <div className="mt-3 grid grid-cols-6 gap-2">
        {tuning.midis.map((midi, index) => {
          const openCents = midiFloat === null ? 99 : foldedCents(midiFloat, midi);
          const aimed = midiFloat !== null && index === bestString && Math.abs(openCents) <= 50;
          const locked = aimed && Math.abs(openCents) <= 8;
          return (
            <button
              key={`${tuning.id}-${index}`}
              type="button"
              onClick={() => playMidi(midi, 0, 0.8)}
              className={cn(
                "min-h-11 rounded-md border text-sm",
                locked ? "border-brass bg-brass text-brass-ink" : aimed ? "border-brass text-brass" : "border-line text-muted",
              )}
            >
              {labels[index] ?? noteName(midi % 12)}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-faint">Tap a string to hear the target. The tones follow {tuning.name}. Low string on the left.</p>
      <button
        type="button"
        onClick={status === "live" ? stop : start}
        className="mt-4 min-h-11 w-full rounded-full bg-brass px-5 text-sm font-medium text-brass-ink"
      >
        {status === "live" ? "Stop microphone" : "Use microphone"}
      </button>
      {status === "denied" && (
        <p className="mt-3 text-sm text-muted">
          The microphone is blocked. You can still tune by matching the reference tones above.
        </p>
      )}
      {status === "error" && (
        <p className="mt-3 text-sm text-muted">No microphone was available. Use the reference tones.</p>
      )}
    </div>
  );
}

function foldedCents(midiFloat: number, open: number): number {
  let delta = midiFloat - open;
  delta = ((delta + 6) % 12 + 12) % 12 - 6;
  return delta * 100;
}

function tuningLabels(label: string): string[] {
  const parts = label.split(" ");
  if (parts.length >= 2 && parts[0] === parts[parts.length - 1]) {
    parts[parts.length - 1] = parts[parts.length - 1].toLowerCase();
  }
  return parts;
}
