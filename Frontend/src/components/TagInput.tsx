"use client";

import { KeyboardEvent, useMemo, useState } from "react";
import type { Tag } from "@/lib/types";
import { inputClassName } from "@/lib/ui";

export const MAX_TAGS = 8;

type Props = {
  value: string[];
  suggestions: Tag[];
  onChange: (tags: string[]) => void;
};

export function TagInput({ value, suggestions, onChange }: Props) {
  const [draft, setDraft] = useState("");

  const unused = useMemo(() => {
    const selected = new Set(value.map((tag) => tag.toLowerCase()));
    return suggestions.filter((tag) => !selected.has(tag.name.toLowerCase())).slice(0, 8);
  }, [suggestions, value]);

  function add(name: string) {
    const clean = name.trim();
    if (clean.length < 2 || clean.length > 40 || value.length >= MAX_TAGS) {
      return;
    }

    if (value.some((tag) => tag.toLowerCase() === clean.toLowerCase())) {
      setDraft("");
      return;
    }

    onChange([...value, clean]);
    setDraft("");
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      add(draft);
    }

    if (event.key === "Backspace" && draft.length === 0 && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div>
      {value.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {value.map((tag) => (
            <button
              key={tag}
              type="button"
              className="rounded-full bg-gold/15 px-3 py-1 text-xs text-gold ring-1 ring-gold/20 hover:bg-gold/25"
              onClick={() => onChange(value.filter((item) => item !== tag))}
            >
              {tag} ×
            </button>
          ))}
        </div>
      )}
      {value.length < MAX_TAGS && (
        <input
          className={inputClassName}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={onKeyDown}
          placeholder="برچسب بنویس و Enter بزن"
          maxLength={40}
        />
      )}
      {unused.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {unused.map((tag) => (
            <button
              key={tag.slug}
              type="button"
              className="rounded-full bg-elevated px-3 py-1 text-xs text-mute ring-1 ring-white/10 hover:text-gold"
              onClick={() => add(tag.name)}
            >
              {tag.name}
            </button>
          ))}
        </div>
      )}
      <p className="mt-2 text-xs leading-6 text-mute">
        حداکثر {MAX_TAGS} برچسب. برای حذف، روی برچسب بزن.
      </p>
    </div>
  );
}
