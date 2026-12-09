// SPDX-License-Identifier: GPL-3.0-only
// Playgarden player for an unmodified, pinned cartridge. No user-supplied ROMs.
export const BUTTONS = [
  "up",
  "down",
  "left",
  "right",
  "A",
  "B",
  "start",
  "select",
] as const;
export type RetroButton = (typeof BUTTONS)[number];
type Binjgb = {
  HEAP8: Int8Array;
  _malloc: (n: number) => number;
  _free: (p: number) => void;
  _emulator_new_simple: (
    rom: number,
    bytes: number,
    hz: number,
    samples: number,
    color: number,
  ) => number;
  _emulator_delete: (e: number) => void;
  _emulator_set_default_joypad_callback: (e: number, j: number) => void;
  _emulator_get_ticks_f64: (e: number) => number;
  _emulator_run_until_f64: (e: number, ticks: number) => number;
  _get_frame_buffer_ptr: (e: number) => number;
  _get_audio_buffer_ptr: (e: number) => number;
  _emulator_was_ext_ram_updated: (e: number) => number;
  _emulator_read_ext_ram: (e: number, data: number) => number;
  _emulator_write_ext_ram: (e: number, data: number) => number;
  _ext_ram_file_data_new: (e: number) => number;
  _file_data_delete: (data: number) => void;
  _get_file_data_ptr: (data: number) => number;
  _get_file_data_size: (data: number) => number;
  _joypad_new: () => number;
  _joypad_delete: (j: number) => void;
} & Record<`_set_joyp_${RetroButton}`, (e: number, down: number) => void>;
type Factory = (options: {
  locateFile: (name: string) => string;
}) => Promise<Binjgb>;
const retro = new URL("./retro/", document.baseURI);
const cartridges = {
  libbet: {
    title: "Libbet and the Magic Floor",
    author: "Damian Yerrick · Martin Korth",
    version: "v0.08",
    filename: "libbet.gb",
    source: "libbet-v0.08-source.tar.gz",
    bytes: 32768,
    ramCode: 0,
    saveFormat: null,
    guide: "标题画面按 START 开始、SELECT 看演示 · 方向键滚动 · 按住 A 再按方向键跳格 · 原版无存档",
  },
  "bit-bang": {
    title: "Bit Bang",
    author: "Bit Bang Games",
    version: "Mod 1 网页版",
    filename: "bit_bang.gb",
    source: "bit-bang-web-mod-1-source.tar.gz",
    bytes: 32768,
    ramCode: 0,
    saveFormat: null,
    guide: "标题画面按 A 开始，按 B 进入辅助模式 · 游戏内 B 重置，过关后按 B 继续 · START 音乐 · SELECT 音效 · 原版无存档",
  },
  big2small: {
    title: "Big2Small",
    author: "Matthew D. Steele",
    version: "v1.0.0",
    filename: "big2small.gb",
    source: "big2small-v1.0.0.tar.gz",
    bytes: 65536,
    ramCode: 2,
    saveFormat: "v1",
    guide: "",
  },
  ucity: {
    title: "µCity",
    author: "Antonio Niño Díaz",
    version: "v1.3",
    filename: "ucity.gbc",
    source: "ucity-v1.3-source.tar.gz",
    bytes: 131072,
    ramCode: 4,
    saveFormat: "v1-full",
    guide: "SELECT 建造 · 按住 B + 方向键移动镜头 · START 保存城市",
  },
} as const;
export type CartridgeId = keyof typeof cartridges;
export function cartridgeDetails(id: CartridgeId) {
  return { ...cartridges[id], folder: new URL(`${id}/`, retro) };
}
let factory: Promise<Factory> | undefined;

function coreFactory() {
  if (!factory) {
    factory = new Promise<Factory>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL("binjgb/binjgb.js", retro).href;
      script.onload = () => {
        script.remove();
        const load = (window as Window & { Binjgb?: Factory }).Binjgb;
        if (load) resolve(load);
        else reject(new Error("binjgb factory missing"));
      };
      script.onerror = () => {
        script.remove();
        reject(new Error("binjgb script unavailable"));
      };
      document.head.append(script);
    }).catch((error) => {
      factory = undefined;
      throw error;
    });
  }
  return factory;
}

const AUDIO_FRAMES = 2048;
const hex = Array.from({ length: 256 }, (_, i) =>
  i.toString(16).padStart(2, "0"),
);
const BUFFER_SIZE = 160 * 144 * 4;
type Session = {
  press: (button: RetroButton) => void;
  lift: (button: RetroButton) => void;
  release: () => void;
  run: (active: boolean) => void;
  mute: (muted: boolean) => void;
  resumeAudio: () => void;
  flush: () => void;
  dispose: () => void;
};

export async function loadCartridge(
  id: CartridgeId,
  canvas: HTMLCanvasElement,
  audio: AudioContext | undefined,
  signal: AbortSignal,
  onSaveWarning: (text: string) => void,
): Promise<Session> {
  const cart = cartridgeDetails(id);
  const saveKey = cart.saveFormat
    ? `playgarden:retro:sram:${id}:${cart.saveFormat}`
    : null;
  const [load, response] = await Promise.all([
    coreFactory(),
    fetch(new URL(cart.filename, cart.folder), { signal }),
  ]);
  if (!response.ok) throw new Error("cartridge unavailable");
  const [m, rom] = await Promise.all([
    load({ locateFile: (name) => new URL(`binjgb/${name}`, retro).href }),
    response.arrayBuffer(),
  ]);
  if (signal.aborted) throw new DOMException("Cancelled", "AbortError");
  const surface = canvas.getContext("2d", { alpha: false });
  if (
    rom.byteLength !== cart.bytes ||
    new Uint8Array(rom)[0x149] !== cart.ramCode ||
    !surface
  )
    throw new Error("invalid cartridge or canvas");
  const image = surface.createImageData(160, 144);
  const mem = (ptr: number, size: number) =>
    new Uint8Array(m.HEAP8.buffer, ptr, size);
  const romPtr = m._malloc(rom.byteLength);
  mem(romPtr, rom.byteLength).set(new Uint8Array(rom));
  const rate = audio?.sampleRate ?? 48000;
  // 0 = no post-processing on the Game Boy Color palette.
  const e = m._emulator_new_simple(
    romPtr,
    rom.byteLength,
    rate,
    AUDIO_FRAMES,
    0,
  );
  if (!e) {
    m._free(romPtr);
    throw new Error("invalid cartridge");
  }
  const joypad = m._joypad_new();
  m._emulator_set_default_joypad_callback(e, joypad);
  // ROM-only cartridges must not touch save storage or report a storage error.
  const file = saveKey ? m._ext_ram_file_data_new(e) : 0;
  const sramSize = file ? m._get_file_data_size(file) : 0;
  const sram = () => mem(m._get_file_data_ptr(file), sramSize);
  const gain = audio?.createGain();
  gain?.connect(audio!.destination);
  let observed: string | null = null;
  let blocked = false;
  let warning = "";
  let dirty = false;
  const warn = (message: string) => {
    if (message === warning) return;
    warning = message;
    onSaveWarning(message);
  };
  if (saveKey && file) {
    try {
      observed = localStorage.getItem(saveKey);
      if (observed !== null) {
        if (observed.length !== sramSize * 2 || !/^[\da-f]+$/.test(observed)) {
          blocked = true;
          warn("原有存档无法读取。为避免覆盖，本次游玩不会写入存档。");
        } else {
          const bytes = sram();
          for (let i = 0; i < bytes.length; i++)
            bytes[i] = parseInt(observed.slice(i * 2, i * 2 + 2), 16);
          m._emulator_read_ext_ram(e, file);
        }
      }
    } catch {
      blocked = true;
      warn("浏览器未允许访问存档。本次游玩不会写入存档。");
    }
  }
  const flush = () => {
    if (!saveKey || !file) return;
    if (m._emulator_was_ext_ram_updated(e)) dirty = true;
    if (!dirty || blocked) return;
    try {
      if (localStorage.getItem(saveKey) !== observed) {
        blocked = true;
        warn("另一个页面已更新存档。此页不会覆盖它，请重新打开游戏。");
        return;
      }
      m._emulator_write_ext_ram(e, file);
      const serialized = Array.from(sram(), (n) => hex[n]).join("");
      localStorage.setItem(saveKey, serialized);
      observed = serialized;
      dirty = false;
      warn("");
    } catch {
      warn("浏览器未能保存进度。这次的进度可能不会保留。");
    }
  };
  let lastMs = 0;
  let targetTicks = m._emulator_get_ticks_f64(e);
  let raf = 0;
  let active = false;
  let muted = false;
  let audioEnd = 0;
  let disposed = false;
  const queued = new Set<AudioBufferSourceNode>();
  function stopSound() {
    for (const node of queued) {
      node.stop();
      node.disconnect();
    }
    queued.clear();
    audioEnd = 0;
  }
  function sound() {
    if (!gain || !audio || audio.state !== "running" || muted) return;
    const buffer = audio.createBuffer(2, AUDIO_FRAMES, rate);
    const bytes = mem(m._get_audio_buffer_ptr(e), AUDIO_FRAMES * 2);
    const left = buffer.getChannelData(0),
      right = buffer.getChannelData(1);
    for (let i = 0; i < AUDIO_FRAMES; i++) {
      left[i] = bytes[2 * i] / 255;
      right[i] = bytes[2 * i + 1] / 255;
    }
    const node = audio.createBufferSource();
    node.buffer = buffer;
    node.connect(gain);
    const now = audio.currentTime;
    if (audioEnd < now) audioEnd = now + 0.045;
    node.start(audioEnd);
    audioEnd += buffer.duration;
    queued.add(node);
    node.onended = () => {
      queued.delete(node);
      node.disconnect();
    };
  }
  function step(ms: number) {
    const delta = lastMs ? Math.max(0, Math.min(ms - lastMs, 80)) : 16;
    lastMs = ms;
    targetTicks += delta * 4194.304;
    for (;;) {
      const event = m._emulator_run_until_f64(
        e,
        Math.max(targetTicks, m._emulator_get_ticks_f64(e)),
      );
      if (event & 1) {
        image.data.set(mem(m._get_frame_buffer_ptr(e), BUFFER_SIZE));
        surface!.putImageData(image, 0, 0);
      }
      if (event & 2) sound();
      if (event & 4) break;
    }
    flush();
    raf = requestAnimationFrame(step);
  }
  const startTimes = new Map<RetroButton, number>();
  const releaseTimers = new Map<RetroButton, number>();
  const buttonUp = (button: RetroButton) => {
    clearTimeout(releaseTimers.get(button));
    releaseTimers.delete(button);
    startTimes.delete(button);
    m[`_set_joyp_${button}`](e, 0);
  };
  const release = () => BUTTONS.forEach(buttonUp);
  const run = (enabled: boolean) => {
    if (enabled === active) return;
    active = enabled;
    lastMs = 0;
    targetTicks = m._emulator_get_ticks_f64(e);
    if (active) {
      raf = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(raf);
      release();
      stopSound();
      flush();
    }
  };
  return {
    press(button) {
      if (!active) return;
      clearTimeout(releaseTimers.get(button));
      releaseTimers.delete(button);
      if (!startTimes.has(button)) startTimes.set(button, performance.now());
      m[`_set_joyp_${button}`](e, 1);
    },
    lift(button) {
      if (!startTimes.has(button) || releaseTimers.has(button)) return;
      const delay = 45 - (performance.now() - startTimes.get(button)!);
      if (delay > 0)
        releaseTimers.set(
          button,
          window.setTimeout(() => buttonUp(button), delay),
        );
      else buttonUp(button);
    },
    release,
    run,
    mute(next) {
      muted = next;
      if (gain) gain.gain.value = next ? 0 : 0.55;
      if (next) stopSound();
    },
    resumeAudio() {
      if (audio?.state !== "running" && !muted)
        void audio?.resume().catch(() => {});
    },
    flush,
    dispose() {
      if (disposed) return;
      disposed = true;
      run(false);
      flush();
      gain?.disconnect();
      if (file) {
        m._file_data_delete(file);
        m._free(file);
      }
      m._emulator_delete(e);
      m._joypad_delete(joypad);
      m._free(romPtr);
    },
  };
}
