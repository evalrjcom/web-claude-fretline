import { midiToFreq } from "@/lib/guitar/theory";

let context: AudioContext | null = null;

export function ensureAudio(): AudioContext {
  if (!context) context = new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

export function audioNow(): number {
  return ensureAudio().currentTime;
}

/** Short plucked tone. `hold` is how long it rings — ear drills pass a short hold so the next note is not still sounding. */
export function playMidi(midi: number, when = 0, velocity = 1, hold = 1.45): void {
  if (!Number.isFinite(midi)) return;
  const audio = ensureAudio();
  const t = audio.currentTime + Math.max(0, when);
  const freq = midiToFreq(midi);
  if (!Number.isFinite(freq) || freq <= 0) return;
  const osc = audio.createOscillator();
  const overtone = audio.createOscillator();
  const overtoneGain = audio.createGain();
  const filter = audio.createBiquadFilter();
  const gain = audio.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, t);
  overtone.type = "sine";
  overtone.frequency.setValueAtTime(freq * 2, t);
  overtoneGain.gain.setValueAtTime(0.28, t);

  filter.type = "lowpass";
  filter.Q.setValueAtTime(0.7, t);
  filter.frequency.setValueAtTime(Math.min(4800, freq * 7), t);
  filter.frequency.exponentialRampToValueAtTime(Math.max(160, freq * 1.2), t + 0.45);

  const peak = Math.max(0.0001, 0.2 * velocity);
  const stop = Math.max(0.08, hold);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + stop);

  osc.connect(filter);
  overtone.connect(overtoneGain);
  overtoneGain.connect(filter);
  filter.connect(gain);
  gain.connect(audio.destination);

  osc.start(t);
  overtone.start(t);
  osc.stop(t + stop + 0.08);
  overtone.stop(t + stop + 0.08);
}

export function playMidis(midis: readonly number[], gap = 0.03, when = 0): void {
  midis.forEach((midi, index) => playMidi(midi, when + index * gap, 0.9));
}

export function playSequence(midis: readonly number[], gap = 0.18, when = 0): void {
  // The default pluck rings for 1.4s. At a 0.16s gap the whole shape became one chord.
  const hold = Math.min(1.2, Math.max(0.12, gap * 0.9));
  midis.forEach((midi, index) => playMidi(midi, when + index * gap, 0.95, hold));
}

export function playClick(when: number, accent: boolean): void {
  if (!Number.isFinite(when)) return;
  const audio = ensureAudio();
  // Pulling a late click onto "now" stacked it with the next one after a timer hitch.
  if (when < audio.currentTime - 0.03) return;
  const start = Math.max(when, audio.currentTime);
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = "square";
  osc.frequency.setValueAtTime(accent ? 1640 : 1080, start);
  gain.gain.setValueAtTime(accent ? 0.11 : 0.055, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.03);
  osc.connect(gain);
  gain.connect(audio.destination);
  osc.start(start);
  osc.stop(start + 0.04);
}
