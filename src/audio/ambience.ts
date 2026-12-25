import { audioDebug, ready, tone, type Audio } from './audioCore';
import { loadSchoolyard, playLoop } from './schoolyard';

/**
 * Tiếng nền sân trường (M6.3): bản ghi âm thật học sinh vui chơi (Huy chọn 24/12/2026, xem schoolyard.ts),
 * thêm gió nhẹ và chim hót tạo bằng code. Bản tạo bằng code cho tiếng học sinh nghe giống gió nên đã bỏ.
 * Mọi tiếng nền đi qua một đường chung, to nhỏ theo chỗ người xem đứng (ngoài sân to, trong phòng nhỏ).
 */
const BUS_VOLUME = 0.9;
/** Gió nhỏ thôi, để khỏi lấn tiếng học sinh. */
const WIND_VOLUME = 0.035;

type Running = {
  bus: GainNode;
  wind: AudioBufferSourceNode;
  bed: { stop: () => void; filter: BiquadFilterNode } | null;
  timers: number[];
};
let running: Running | null = null;

function every(minMs: number, maxMs: number, fn: () => void): number {
  const id = window.setTimeout(
    () => {
      if (ready()) fn();
      if (running) running.timers[running.timers.indexOf(id)] = every(minMs, maxMs, fn);
    },
    minMs + Math.random() * (maxMs - minMs),
  );
  return id;
}

function loopNoise(a: Audio, filterType: BiquadFilterType, frequency: number, q: number, out: AudioNode) {
  const src = a.context.createBufferSource();
  src.buffer = a.noise;
  src.loop = true;
  const filter = a.context.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = frequency;
  filter.Q.value = q;
  const gain = a.context.createGain();
  gain.gain.value = 0;
  src.connect(filter).connect(gain).connect(out);
  src.start(0, Math.random() * 1.5);
  return { src, filter, gain };
}

/** Chim hót: vài tiếng chíp cao, ngắn. */
function chirp(bus: AudioNode): void {
  audioDebug.cues.chirp += 1;
  const base = 2400 + Math.random() * 900;
  const notes = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < notes; i++) tone('sine', base, base * 1.35, 0.08, 0.06, i * 0.11, bus);
}

export function startAmbience(): void {
  const a = ready();
  if (!a || running) return;
  const bus = a.context.createGain();
  bus.gain.value = 0;
  bus.connect(a.out);
  const wind = loopNoise(a, 'lowpass', 420, 0.7, bus);
  wind.gain.gain.value = WIND_VOLUME;
  running = { bus, wind: wind.src, bed: null, timers: [] };
  const r = running;
  r.timers.push(every(1800, 5000, () => chirp(r.bus)));
  // Bản ghi âm tải sau cú nhấn đầu tiên, tải xong mới phát (lần sau dùng lại, không tải lại)
  void loadSchoolyard(a.context).then((buffer) => {
    if (running !== r || !buffer) return;
    r.bed = playLoop(a, buffer, r.bus);
    applyLevel(a, r);
  });
}

let level = 1;

function applyLevel(a: Audio, r: Running): void {
  const t = a.context.currentTime;
  r.bus.gain.setTargetAtTime(BUS_VOLUME * level, t, 0.4);
  // Trong phòng nghe qua tường và cửa sổ: tiếng sân trường đục đi
  r.bed?.filter.frequency.setTargetAtTime(level >= 1 ? 7000 : 1400, t, 0.4);
}

/** Độ to tiếng nền 0..1 (ngoài sân 1, trong phòng nhỏ hơn). Đổi êm, không giật. */
export function setAmbienceLevel(next: number): void {
  level = next;
  const a = ready();
  if (a && running) applyLevel(a, running);
}

export function stopAmbience(): void {
  if (!running) return;
  for (const id of running.timers) window.clearTimeout(id);
  running.wind.stop();
  running.bed?.stop();
  running.bus.disconnect();
  running = null;
}
