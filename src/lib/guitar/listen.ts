import { detectPitch } from "@/lib/guitar/pitch";

/** Microphone pitch. Caller must stop the returned function; a denied prompt closes the context. */
export async function startPitchListener(onPitch: (hz: number | null) => void): Promise<() => void> {
  const audio = new AudioContext();
  try {
    if (audio.state === "suspended") await audio.resume();
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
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
        onPitch(detectPitch(buffer, audio.sampleRate));
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      stream.getTracks().forEach((track) => track.stop());
      source.disconnect();
      void audio.close();
    };
  } catch (error) {
    void audio.close();
    throw error;
  }
}
