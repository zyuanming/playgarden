// SPDX-License-Identifier: GPL-3.0-only
import { useState } from "react";
import { Link2 } from "lucide-react";
import type { GameId } from "../lib/types";

export function CopyBoardLink({ id, level }: { id: GameId; level: number }) {
  const [result, setResult] = useState<"idle" | "copied" | "manual">("idle");
  // Share the board itself, never the sender's address-bar state or progress.
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("game", id);
  url.searchParams.set("level", String(level + 1));

  async function copy() {
    try {
      await navigator.clipboard.writeText(url.href);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }

  return (
    <div className="copy-board-link" data-result={result}>
      <button type="button" onClick={copy}>
        <Link2 size={16} aria-hidden="true" />
        复制关卡链接
      </button>
      <span role="status">
        {result === "copied"
          ? "已复制关卡链接"
          : result === "manual"
            ? "无法自动复制，可手动复制下方链接。"
            : ""}
      </span>
      {result === "manual" && (
        <input
          aria-label="关卡链接"
          type="url"
          readOnly
          value={url.href}
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
    </div>
  );
}
