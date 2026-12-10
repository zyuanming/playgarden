// SPDX-License-Identifier: GPL-3.0-only
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { GameProps } from "../lib/types";
import {
  cartridgeDetails,
  loadCartridge,
  type CartridgeId,
  type RetroButton,
} from "./retroCartridge";
import "./retroGame.css";
const labels: Record<RetroButton, [string, string]> = {
  up: ["↑", "上"],
  down: ["↓", "下"],
  left: ["←", "左"],
  right: ["→", "右"],
  A: ["A", "A"],
  B: ["B", "B"],
  start: ["START", "Start"],
  select: ["SELECT", "Select"],
};
const keys: Partial<Record<string, RetroButton>> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  KeyZ: "A",
  KeyX: "B",
  Enter: "start",
  ShiftRight: "select",
};

const bitBangKeys: Partial<Record<string, RetroButton>> = {
  ...keys,
  KeyW: "up",
  KeyA: "left",
  KeyS: "down",
  KeyD: "right",
  KeyX: "A",
  Period: "A",
  KeyZ: "B",
  Comma: "B",
  Space: "select",
};

export default function Big2Small(props: GameProps) {
  return <RetroGame {...props} id="big2small" />;
}
export function UCity(props: GameProps) {
  return <RetroGame {...props} id="ucity" />;
}
export function BitBang(props: GameProps) {
  return <RetroGame {...props} id="bit-bang" />;
}
export function Libbet(props: GameProps) {
  return <RetroGame {...props} id="libbet" />;
}
function RetroGame({ paused, muted, id }: GameProps & { id: CartridgeId }) {
  const cart = cartridgeDetails(id);
  const keyMap = id === "bit-bang" ? bitBangKeys : keys;
  const canvas = useRef<HTMLCanvasElement>(null);
  const root = useRef<HTMLElement>(null);
  const session = useRef<Awaited<ReturnType<typeof loadCartridge>> | null>(
    null,
  );
  const startup = useRef<AbortController | null>(null);
  const audio = useRef<AudioContext | undefined>(undefined);
  const state = useRef({ paused, muted });
  const pointers = useRef(new Map<number, RetroButton>());
  const [phase, setPhase] = useState<"ready" | "loading" | "running" | "error">(
    "ready",
  );
  const [warning, setWarning] = useState("");

  useEffect(() => {
    state.current = { paused, muted };
    // A sound-only change must not lose a held touch before pointerup.
    if (paused || document.hidden) pointers.current.clear();
    session.current?.mute(!!muted);
    session.current?.run(!paused && !document.hidden);
  }, [paused, muted]);

  useEffect(() => {
    const release = () => {
      pointers.current.clear();
      session.current?.release();
    };
    const visibility = () => {
      release();
      session.current?.run(!document.hidden && !state.current.paused);
    };
    const pagehide = () => {
      release();
      session.current?.run(false);
      session.current?.flush();
    };
    const down = (event: KeyboardEvent) => {
      const button = keyMap[event.code];
      const focused = document.activeElement;
      if (
        !button ||
        !session.current ||
        state.current.paused ||
        event.repeat ||
        event.altKey ||
        event.metaKey ||
        event.ctrlKey ||
        event.defaultPrevented ||
        !root.current?.contains(focused) ||
        focused?.closest("a,button")
      )
        return;
      event.preventDefault();
      session.current.resumeAudio();
      session.current.press(button);
    };
    const up = (event: KeyboardEvent) => {
      const button = keyMap[event.code];
      if (button) session.current?.lift(button);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", release);
    window.addEventListener("pagehide", pagehide);
    window.addEventListener("pageshow", visibility);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("pageshow", visibility);
      window.removeEventListener("pagehide", pagehide);
      window.removeEventListener("blur", release);
      window.removeEventListener("keyup", up);
      window.removeEventListener("keydown", down);
      startup.current?.abort();
      session.current?.dispose();
      session.current = null;
      void audio.current?.close().catch(() => {});
    };
  }, [keyMap]);

  async function boot() {
    if (session.current || (startup.current && !startup.current.signal.aborted))
      return;
    const attempt = new AbortController();
    startup.current = attempt;
    setPhase("loading");
    setWarning("");
    if (!audio.current) {
      try {
        audio.current = new AudioContext();
      } catch {
        // An unavailable audio device must not stop play.
      }
    }
    if (!state.current.muted) void audio.current?.resume().catch(() => {});
    try {
      const player = await loadCartridge(
        id,
        canvas.current!,
        audio.current,
        attempt.signal,
        setWarning,
      );
      if (attempt.signal.aborted) {
        player.dispose();
        return;
      }
      session.current = player;
      player.mute(!!state.current.muted);
      player.run(!state.current.paused && !document.hidden);
      setPhase("running");
      canvas.current?.focus({ preventScroll: true });
    } catch (error) {
      if (!attempt.signal.aborted) {
        setPhase("error");
        console.warn(`${cart.title} startup:`, error);
      }
    } finally {
      if (startup.current === attempt) startup.current = null;
    }
  }

  function lift(event: PointerEvent<HTMLButtonElement>, cancelled = false) {
    const button = pointers.current.get(event.pointerId);
    if (!button) return;
    pointers.current.delete(event.pointerId);
    if (cancelled) {
      pointers.current.clear();
      session.current?.release();
    } else {
      session.current?.resumeAudio();
      session.current?.lift(button);
    }
  }

  function control(button: RetroButton) {
    return (
      <button
        type="button"
        className={`retro-button retro-button-${button}`}
        aria-label={labels[button][1]}
        disabled={phase !== "running" || paused}
        onPointerDown={(event) => {
          if (event.button !== 0) return;
          event.preventDefault();
          canvas.current?.focus({ preventScroll: true });
          pointers.current.set(event.pointerId, button);
          event.currentTarget.setPointerCapture(event.pointerId);
          session.current?.resumeAudio();
          session.current?.press(button);
        }}
        onPointerUp={(event) => lift(event)}
        onPointerCancel={(event) => lift(event, true)}
        onLostPointerCapture={(event) => lift(event, true)}
        onContextMenu={(event) => event.preventDefault()}
        onClick={(event) => {
          if (event.detail !== 0) return;
          session.current?.resumeAudio();
          session.current?.press(button);
          session.current?.lift(button);
        }}
      >
        {labels[button][0]}
      </button>
    );
  }

  return (
    <section
      className="retro-player"
      ref={root}
      aria-label={`${cart.title} 原版 Game Boy 播放器`}
    >
      <div className="retro-bezel">
        <canvas
          ref={canvas}
          width={160}
          height={144}
          tabIndex={phase === "running" ? 0 : -1}
          aria-label={`${cart.title} 游戏画面`}
          onClick={() => session.current?.resumeAudio()}
        />
        {phase !== "running" && (
          <div className="retro-boot">
            <span className="retro-kicker">PLAYGARDEN · 原版卡带</span>
            <strong>{cart.title}</strong>
            {phase === "loading" ? (
              <p role="status">正在读取原版卡带…</p>
            ) : (
              <button type="button" className="primary" onClick={boot}>
                {phase === "error" ? "重新加载卡带" : "启动原版"}
              </button>
            )}
            {phase === "error" && <p role="alert">卡带没有启动。请重试。</p>}
          </div>
        )}
      </div>
      <div className="retro-controls">
        <div className="retro-dpad" role="group" aria-label="方向键">
          {control("up")}
          {control("left")}
          {control("right")}
          {control("down")}
        </div>
        <div className="retro-ab" role="group" aria-label="动作键">
          {control("B")}
          {control("A")}
        </div>
        <div className="retro-menu" role="group" aria-label="菜单键">
          {control("select")}
          {control("start")}
        </div>
      </div>
      <p className="retro-key-guide">
        {id === "bit-bang"
          ? "方向键 / WASD 移动 · X / 点号 = A · Z / 逗号 = B · Enter = Start · 空格 = Select"
          : "方向键移动 · Z = A · X = B · Enter = Start · 右 Shift = Select"}
      </p>
      {cart.guide && <p className="retro-credit">{cart.guide}</p>}
      {warning && (
        <p className="retro-warning" role="alert">
          {warning}
        </p>
      )}
      <p className="retro-credit">
        {cart.author} · 原版 {cart.version} ·{" "}
        <a href={new URL(cart.source, cart.folder).href}>下载游戏源码</a>
        {" · "}
        <a
          href={new URL("NOTICE.txt", cart.folder).href}
          target="_blank"
          rel="noreferrer"
        >
          许可与署名
        </a>
      </p>
    </section>
  );
}
