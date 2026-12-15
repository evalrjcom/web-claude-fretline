/** YIN pitch estimate for a guitar-range signal. Returns Hz, or null when the buffer is quiet or aperiodic. */
export function detectPitch(buf: Float32Array, sampleRate: number): number | null {
  let rms = 0;
  for (let i = 0; i < buf.length; i += 1) rms += buf[i] * buf[i];
  rms = Math.sqrt(rms / buf.length);
  if (rms < 0.012) return null;

  const minLag = Math.max(2, Math.floor(sampleRate / 700));
  const maxLag = Math.min(Math.floor(buf.length / 2) - 2, Math.floor(sampleRate / 70));
  if (!(maxLag > minLag)) return null;

  const compare = Math.min(buf.length - maxLag - 1, maxLag);
  if (compare < 32) return null;

  const diff = new Float32Array(maxLag + 1);
  for (let tau = minLag; tau <= maxLag; tau += 1) {
    let sum = 0;
    // Every sample. Skipping every other one biased the period on low strings.
    for (let i = 0; i < compare; i += 1) {
      const delta = buf[i] - buf[i + tau];
      sum += delta * delta;
    }
    diff[tau] = sum;
  }

  // Normalize only across lags we actually measured. Leading zeros used to
  // make the first real bin look huge, so low strings never crossed the threshold.
  const cmnd = new Float32Array(maxLag + 1);
  cmnd.fill(1);
  let running = 0;
  let count = 0;
  for (let tau = minLag; tau <= maxLag; tau += 1) {
    running += diff[tau];
    count += 1;
    cmnd[tau] = running === 0 ? 1 : (diff[tau] * count) / running;
  }

  const threshold = 0.18;
  let estimate = -1;
  for (let tau = minLag + 1; tau < maxLag; tau += 1) {
    if (cmnd[tau] < threshold) {
      while (tau + 1 <= maxLag && cmnd[tau + 1] < cmnd[tau]) tau += 1;
      estimate = tau;
      break;
    }
  }
  if (estimate < 0) return null;

  const s0 = cmnd[estimate - 1] ?? cmnd[estimate];
  const s1 = cmnd[estimate];
  const s2 = cmnd[estimate + 1] ?? cmnd[estimate];
  const denom = 2 * s1 - s2 - s0;
  const shift = denom === 0 ? 0 : (s2 - s0) / (2 * denom);
  const period = estimate + shift;
  if (!(period > 0)) return null;
  const freq = sampleRate / period;
  if (freq < 70 || freq > 700) return null;
  return freq;
}
