/**
 * Lõi âm thanh Web Audio (M6.3): một AudioContext, một đường ra chung có bộ nén để tiếng to mà không rè.
 * Tạo ở cú nhấn hoặc phím đầu tiên của người xem (trình duyệt chặn phát trước đó).
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noise: AudioBuffer | null = null;

/** Để test và DevHooks đọc: đã tạo AudioContext chưa, mỗi loại tiếng đã phát mấy lần. */
export const audioDebug = {
  created: false,
  cues: { click: 0, blip: 0, burst: 0, assemble: 0, chirp: 0 },
  /** Bản ghi âm sân trường: chưa tải, đang tải, đang phát, lỗi (lỗi thì vẫn còn gió và chim). */
  schoolyard: 'none' as 'none' | 'loading' | 'playing' | 'error',
};

// Huy nghe thấy hơi bé (24/12/2026): nâng 0.5 lên 1, bộ nén giữ cho tiếng chồng nhau không bị rè
const MASTER_VOLUME = 1.0;

/** Tạo (lần đầu) và chạy tiếp bộ âm thanh. Gọi trong cú nhấn của người xem. Xong khi bộ âm thanh đã chạy. */
export function startAudio(): Promise<void> {
  if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') return Promise.resolve();
  if (!ctx) {
    ctx = new window.AudioContext();
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.ratio.value = 6;
    limiter.connect(ctx.destination);
    master = ctx.createGain();
    master.gain.value = MASTER_VOLUME;
    master.connect(limiter);
    noise = makeNoise(ctx);
    audioDebug.created = true;
  }
  return ctx.resume();
}

export function suspendAudio(): void {
  void ctx?.suspend();
}

export const audioState = (): string => ctx?.state ?? 'none';

function makeNoise(context: AudioContext): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 16807) % 2147483647;
    data[i] = (seed / 2147483647) * 2 - 1;
  }
  return buffer;
}

export type Audio = { context: AudioContext; out: GainNode; noise: AudioBuffer };

/** Bộ âm thanh đang chạy thì trả về để phát; đang tắt hoặc chưa tạo thì null (không phát gì). */
export function ready(): Audio | null {
  return ctx && master && noise && ctx.state === 'running' ? { context: ctx, out: master, noise } : null;
}

/** Một nốt ngắn: tần số trượt từ `from` tới `to`, lên nhanh rồi tắt dần. */
export function tone(type: OscillatorType, from: number, to: number, seconds: number, volume: number, delay = 0, out?: AudioNode): void {
  const a = ready();
  if (!a) return;
  const t = a.context.currentTime + delay;
  const osc = a.context.createOscillator();
  const gain = a.context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + seconds);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain).connect(out ?? a.out);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

/** Tiếng ồn qua bộ lọc dải trượt tần số (tiếng gió vút, tiếng sột soạt). */
export function whoosh(from: number, to: number, seconds: number, volume: number, out?: AudioNode): void {
  const a = ready();
  if (!a) return;
  const t = a.context.currentTime;
  const src = a.context.createBufferSource();
  src.buffer = a.noise;
  const filter = a.context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + seconds);
  const gain = a.context.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + seconds * 0.25);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  src.connect(filter).connect(gain).connect(out ?? a.out);
  src.start(t, Math.random());
  src.stop(t + seconds + 0.05);
}
