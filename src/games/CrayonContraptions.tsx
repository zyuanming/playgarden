// SPDX-License-Identifier: GPL-3.0-only
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { GameProps } from "../lib/types";
import { CRAYON_LEVEL_IDS } from "./crayonLevelIds";
import "./crayonContraptions.css";

const KEY = "playgarden.crayon-contraptions.v1";
const KINDS = new Set(["solid", "loose", "bouncy", "floaty", "hinge", "zoom", "magnet"]);
type Stroke = { kind: string; pts: [number, number][] };
function read(key: string, max = 64000): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw && raw.length <= max ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* Browser persistence is best effort. */ }
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function strokes(value: unknown): Stroke[] | null {
  if (!Array.isArray(value) || value.length > 240) return null;
  let points = 0;
  const cleaned: Stroke[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || typeof entry.kind !== "string" || !KINDS.has(entry.kind) ||
      !Array.isArray(entry.pts) || !entry.pts.length || (points += entry.pts.length) > 1950) return null;
    const pts: [number, number][] = [];
    for (const p of entry.pts) {
      if (!Array.isArray(p) || p.length !== 2 || !p.every(n => typeof n === "number" && Number.isFinite(n)) ||
        p[0] < -1 || p[0] > 17 || p[1] < -1 || p[1] > 10) return null;
      pts.push([p[0], p[1]]);
    }
    cleaned.push({ kind: entry.kind, pts });
  }
  return cleaned;
}
function stars() {
  const stored = read(KEY + ".stars", 12000), result: Record<string, number> = {};
  if (isRecord(stored)) for (const id of CRAYON_LEVEL_IDS) {
    const v = stored[id];
    if (typeof v === "number" && Number.isInteger(v) && v >= 1 && v <= 3) result[id] = v;
  }
  return result;
}
function initialState(level: number, freshStart: boolean) {
  const drafts: Record<string, Stroke[]> = {};
  let total = 0;
  // Load the current level first so historical thumbnails do not displace it.
  const order = [level, ...CRAYON_LEVEL_IDS.map((_, i) => i).filter(i => i !== level)];
  for (const i of order) {
    if (i === level && freshStart) continue;
    const draft = strokes(read(`${KEY}.round.${i}`));
    if (!draft?.length) continue;
    total += JSON.stringify(draft).length;
    if (total > 430000) break;
    drafts[CRAYON_LEVEL_IDS[i]] = draft;
  }
  const state: Record<string, unknown> = {
    "cc-progress": stars(), "cc-strokes": drafts, "cc-muted": read(KEY + ".mute", 10) === true,
  };
  for (let i = 0; i < 10; i++) {
    if (read(`${KEY}.seen.${i}`, 10) === 1) state[`cc-seen-world-${i}`] = 1;
  }
  return state;
}

export default function CrayonContraptions(props: GameProps) {
  return <Round key={`${props.level}:${props.resetToken}`} {...props} />;
}

function Round({ level, paused, muted, freshStart, hintToken, undoToken, onComplete, onLevelChange, onStatus }: GameProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const latest = useRef({ paused, muted, onComplete, onLevelChange, onStatus });
  latest.current = { paused, muted, onComplete, onLevelChange, onStatus };
  const session = useMemo(() => crypto.randomUUID(), []);
  const src = useMemo(() => {
    const url = new URL("./crayon-contraptions/runtime/index.html", document.baseURI);
    url.searchParams.set("session", session);
    return url.href;
  }, [session]);
  const [ready, setReady] = useState(false);
  const [height, setHeight] = useState(752);
  const [error, setError] = useState(false);
  const used = useRef({ hintToken, undoToken });
  const awarded = useRef(false);
  const send = (type: string, data: Record<string, unknown> = {}) =>
    frame.current?.contentWindow?.postMessage({ source: "playgarden-crayon-host", session, type, ...data }, "*");
  function flags() {
    return { paused: latest.current.paused || document.hidden, muted: !!latest.current.muted };
  }
  const initialize = () => send("init", { level, store: initialState(level, !!freshStart), ...flags() });
  useLayoutEffect(() => {
    const target = frame.current?.contentWindow;
    let initialized = false;
    const timer = window.setTimeout(() => setError(true), 15000);
    const receive = (event: MessageEvent) => {
      if (event.origin !== "null" || event.source !== target) return;
      const data = event.data;
      if (!isRecord(data) || data.source !== "playgarden-crayon-frame" || data.session !== session) return;
      if (data.type === "hello") {
        if (!initialized) initialize();
      } else if (data.type === "height" && typeof data.height === "number" && Number.isFinite(data.height)) {
        setHeight(Math.max(740, Math.min(1500, Math.ceil(data.height))));
      } else if (data.type === "ready" && data.revision === "crayon-4cc6e61-playgarden-1" &&
                 data.level === level && data.levelCount === CRAYON_LEVEL_IDS.length) {
        initialized = true;
        clearTimeout(timer);
        setError(false);
        setReady(true);
        send("flags", flags());
        latest.current.onStatus("在纸上画线，再按 GO。实时关先倒数，画线会逐渐消失。");
      } else if (initialized && data.type === "navigate" && typeof data.level === "number" &&
                 Number.isInteger(data.level) && data.level >= 0 && data.level < CRAYON_LEVEL_IDS.length) {
        latest.current.onLevelChange?.(data.level);
      } else if (initialized && data.type === "draft" && data.level === level) {
        const clean = strokes(data.strokes);
        if (clean) write(`${KEY}.round.${level}`, clean.length ? clean : null);
      } else if (initialized && data.type === "seen" && typeof data.world === "number" &&
                 Number.isInteger(data.world) && data.world === Math.floor(level / 10)) {
        write(`${KEY}.seen.${data.world}`, 1);
      } else if (initialized && data.type === "mute" && typeof data.value === "boolean") {
        write(KEY + ".mute", data.value);
      } else if (initialized && data.type === "complete" && data.level === level &&
                 typeof data.stars === "number" && Number.isInteger(data.stars) &&
                 data.stars >= 1 && data.stars <= 3) {
        const s = stars(), id = CRAYON_LEVEL_IDS[level];
        s[id] = Math.max(s[id] ?? 0, data.stars);
        write(KEY + ".stars", s);
        if (!awarded.current) {
          awarded.current = true;
          latest.current.onComplete();
        }
      }
    };
    const change = () => send("flags", flags());
    window.addEventListener("message", receive);
    document.addEventListener("visibilitychange", change);
    return () => {
      window.removeEventListener("message", receive);
      document.removeEventListener("visibilitychange", change);
      clearTimeout(timer);
      // The browsing context is destroyed on unmount; the child handles pagehide.
    };
    // One opaque frame, and one fixed board, for the lifetime of this Round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);
  useEffect(() => { if (ready) send("flags", flags()); }, [ready, paused, muted, session]);
  useEffect(() => {
    if (used.current.hintToken !== hintToken) { used.current.hintToken = hintToken; send("hint"); }
  }, [hintToken, session]);
  useEffect(() => {
    if (used.current.undoToken !== undoToken) { used.current.undoToken = undoToken; send("undo"); }
  }, [undoToken, session]);
  return <section className="crayon-game" data-crayon-ready={ready}>
    <div className="crayon-frame" style={{ height }}>
      <iframe
        ref={frame}
        src={src}
        title="Crayon Contraptions 原版工作台"
        sandbox="allow-scripts"
        allow="autoplay"
        referrerPolicy="no-referrer"
        tabIndex={paused ? -1 : 0}
        aria-hidden={paused}
        style={{ pointerEvents: paused ? "none" : undefined }}
        onLoad={initialize}
      />
      {!ready && !error && <p className="crayon-cover" role="status">正在打开原版工作台…</p>}
      {error && !ready && <p className="crayon-cover" role="alert">工作台未加载，请点上方“重来”。</p>}
    </div>
    <details>
      <summary>原版操作与源码</summary>
      <p>鼠标或单指拖动画线，颜色决定各种物理效果。普通关可保留草稿，实时关刷新后从准备阶段重来。原版关卡菜单、提示、星级和画面都保留。</p>
      <p><a href="./crayon-contraptions/NOTICE.txt" target="_blank" rel="noreferrer">署名与许可</a> · <a href="./crayon-contraptions/source.tar.gz" download>原版源码及接入说明</a></p>
    </details>
  </section>;
}
