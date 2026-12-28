"use client";

import { useRef, useState } from "react";

export function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  return (
    <span className="copy-link">
      <input ref={box} readOnly value={link} aria-label="Invitation link" onFocus={(e) => e.currentTarget.select()} />
      <button
        type="button"
        className="btn btn-outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(link);
            setCopied(true);
          } catch {
            // Selected, so it can be copied by hand.
            box.current?.focus();
          }
        }}
      >
        {copied ? "Copied" : "Copy link"}
      </button>
    </span>
  );
}
