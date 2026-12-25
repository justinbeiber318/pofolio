import { audioDebug, type Audio } from './audioCore';

/**
 * Bản ghi âm thật học sinh chơi ngoài sân (Huy chọn 24/12/2026).
 * Nguồn: "Niños argentinos en una plaza", Ariel Buttini, Wikimedia Commons, CC BY-SA 4.0. Đã cắt 40 giây,
 * hòa đầu cuối để phát vòng, đổi sang mono MP3 (public/audio/CREDITS.md). Ghi nguồn trong bảng Cách điều khiển.
 */
export const SCHOOLYARD_URL = '/audio/schoolyard.mp3';
const VOLUME = 0.55;

let pending: Promise<AudioBuffer | null> | null = null;

/** Tải và giải mã một lần. Lỗi thì trả null: vẫn còn gió và chim, không báo lỗi cho người xem. */
export function loadSchoolyard(context: AudioContext): Promise<AudioBuffer | null> {
  if (!pending) {
    audioDebug.schoolyard = 'loading';
    pending = fetch(SCHOOLYARD_URL)
      .then((res) => (res.ok ? res.arrayBuffer() : Promise.reject(new Error(String(res.status)))))
      .then((bytes) => context.decodeAudioData(bytes))
      .catch(() => {
        audioDebug.schoolyard = 'error';
        return null;
      });
  }
  return pending;
}

/** MP3 có đoạn lặng ngắn ở đầu và cuối: phát vòng bỏ qua phần lặng đó để khỏi nghe hẫng mỗi vòng. */
export function trimmedLoop(samples: Float32Array, rate: number): { start: number; end: number } {
  const quiet = 1e-4;
  let first = 0;
  while (first < samples.length && Math.abs(samples[first] ?? 0) < quiet) first += 1;
  let last = samples.length - 1;
  while (last > first && Math.abs(samples[last] ?? 0) < quiet) last -= 1;
  return { start: first / rate, end: (last + 1) / rate };
}

export function playLoop(a: Audio, buffer: AudioBuffer, out: AudioNode): { stop: () => void; filter: BiquadFilterNode } {
  const src = a.context.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const { start, end } = trimmedLoop(buffer.getChannelData(0), buffer.sampleRate);
  src.loopStart = start;
  src.loopEnd = end;
  const filter = a.context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 7000;
  const gain = a.context.createGain();
  gain.gain.value = VOLUME;
  src.connect(filter).connect(gain).connect(out);
  src.start(0, start);
  audioDebug.schoolyard = 'playing';
  return {
    filter,
    stop: () => {
      src.stop();
      gain.disconnect();
    },
  };
}
