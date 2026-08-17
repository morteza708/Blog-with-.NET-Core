"use client";

import { useEffect, useRef, useState } from "react";
import { Field, inputClassName } from "@/components/AuthForm";
import { MarkdownBody } from "@/components/MarkdownBody";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, getTags, uploadImage } from "@/lib/api";
import { mediaUrl } from "@/lib/format";
import { prefixLines, wrapSelection } from "@/lib/markdown";
import { btnPrimary, btnSecondary } from "@/lib/ui";
import { TagInput } from "@/components/TagInput";
import type { Tag } from "@/lib/types";

const MAX_COVER_BYTES = 2 * 1024 * 1024;

const toolBtn =
  "rounded-full px-2.5 py-1 text-xs text-gold ring-1 ring-white/10 transition hover:bg-gold/10 disabled:opacity-50";

export type PostDraft = {
  title: string;
  content: string;
  coverImageUrl: string | null;
  isPublished: boolean;
  tags: string[];
};

type Props = {
  heading: string;
  initialTitle?: string;
  initialContent?: string;
  initialCoverUrl?: string | null;
  initialPublished?: boolean;
  initialTags?: string[];
  onSave: (draft: PostDraft) => Promise<void>;
};

export function PostEditor({
  heading,
  initialTitle = "",
  initialContent = "",
  initialCoverUrl = null,
  initialPublished = false,
  initialTags = [],
  onSave,
}: Props) {
  const { session, ready } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const pendingSelection = useRef<[number, number] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [content, setContent] = useState(initialContent);
  const [tags, setTags] = useState(initialTags);
  const [suggestions, setSuggestions] = useState<Tag[]>([]);
  const [tab, setTab] = useState<"write" | "preview">("write");

  useEffect(() => {
    setPreview(mediaUrl(initialCoverUrl));
  }, [initialCoverUrl]);

  useEffect(() => {
    getTags()
      .then(setSuggestions)
      .catch(() => setSuggestions([]));
  }, []);

  useEffect(() => {
    const range = pendingSelection.current;
    const area = textareaRef.current;
    if (!range || !area) {
      return;
    }

    area.focus();
    area.setSelectionRange(range[0], range[1]);
    pendingSelection.current = null;
  }, [content]);

  if (!ready || !session) {
    return <p className="py-16 text-center text-mute">در حال بررسی ورود…</p>;
  }

  const token = session.token;

  function applyEdit(next: string, cursorStart: number, cursorEnd: number) {
    pendingSelection.current = [cursorStart, cursorEnd];
    setContent(next);
    setTab("write");
  }

  function onWrap(before: string, after: string, placeholder: string) {
    const area = textareaRef.current;
    const start = area?.selectionStart ?? content.length;
    const end = area?.selectionEnd ?? content.length;
    const result = wrapSelection(content, start, end, before, after, placeholder);
    applyEdit(result.next, result.cursorStart, result.cursorEnd);
  }

  function onPrefix(prefix: string) {
    const area = textareaRef.current;
    const start = area?.selectionStart ?? 0;
    const end = area?.selectionEnd ?? 0;
    const result = prefixLines(content, start, end, prefix);
    applyEdit(result.next, result.cursorStart, result.cursorEnd);
  }

  async function insertInlineImage(file: File) {
    if (file.size > MAX_COVER_BYTES) {
      setError("حجم تصویر حداکثر ۲ مگابایت است.");
      return;
    }

    setPending(true);
    setError(null);

    try {
      const uploaded = await uploadImage(token, file);
      const area = textareaRef.current;
      const start = area?.selectionStart ?? content.length;
      const end = area?.selectionEnd ?? content.length;
      const result = wrapSelection(content, start, end, "![", `](${uploaded.url})`, "توضیح تصویر");
      applyEdit(result.next, result.cursorStart, result.cursorEnd);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "آپلود تصویر نشد.");
    } finally {
      setPending(false);
      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    }
  }

  async function save(intent: "draft" | "publish") {
    const form = formRef.current;
    if (!form) {
      return;
    }

    const title = String(new FormData(form).get("title")).trim();

    if (title.length < 3) {
      setError("عنوان باید حداقل ۳ نویسه باشد.");
      return;
    }

    if (content.trim().length < 10) {
      setError("متن باید حداقل ۱۰ نویسه باشد.");
      return;
    }

    setPending(true);
    setError(null);

    try {
      let coverImageUrl = initialCoverUrl ?? null;
      if (coverFile) {
        if (coverFile.size > MAX_COVER_BYTES) {
          setError("حجم تصویر جلد حداکثر ۲ مگابایت است.");
          setPending(false);
          return;
        }

        const uploaded = await uploadImage(token, coverFile);
        coverImageUrl = uploaded.url;
      }

      await onSave({
        title,
        content,
        coverImageUrl,
        isPublished: intent === "publish",
        tags,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "ذخیره نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto max-w-4xl pb-16">
      <div className="rounded-3xl bg-surface p-5 shadow-card ring-1 ring-white/5 sm:p-8">
        <p className="text-xs font-medium text-gold">دفتر</p>
        <h1 className="mt-2 text-3xl font-bold text-paper">{heading}</h1>
        <form
          ref={formRef}
          onSubmit={(event) => event.preventDefault()}
          className="mt-8 space-y-6"
        >
          <Field label="تصویر جلد">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="w-full text-sm text-mute file:ml-3 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-2 file:text-sm file:font-medium file:text-ink"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                if (file && file.size > MAX_COVER_BYTES) {
                  setCoverFile(null);
                  setPreview(null);
                  setError("حجم تصویر جلد حداکثر ۲ مگابایت است.");
                  event.target.value = "";
                  return;
                }

                setError(null);
                setCoverFile(file);
                setPreview(file ? URL.createObjectURL(file) : mediaUrl(initialCoverUrl));
              }}
            />
            {preview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={preview}
                alt=""
                className="mt-4 aspect-[16/9] w-full rounded-2xl object-cover object-center ring-1 ring-white/10"
              />
            )}
          </Field>
          <Field label="عنوان">
            <input
              className={inputClassName}
              name="title"
              defaultValue={initialTitle}
              required
              minLength={3}
            />
          </Field>
          <div>
            <span className="mb-2 block text-sm text-gold/90">برچسب</span>
            <TagInput value={tags} suggestions={suggestions} onChange={setTags} />
          </div>
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm text-gold/90">متن (مارک‌داون)</span>
              <div className="flex rounded-full bg-elevated p-1 ring-1 ring-white/10 lg:hidden">
                <button
                  type="button"
                  className={`${toolBtn} ${tab === "write" ? "bg-gold/15" : "ring-0"}`}
                  onClick={() => setTab("write")}
                >
                  نوشتن
                </button>
                <button
                  type="button"
                  className={`${toolBtn} ${tab === "preview" ? "bg-gold/15" : "ring-0"}`}
                  onClick={() => setTab("preview")}
                >
                  پیش‌نمایش
                </button>
              </div>
            </div>
            <div className="mb-3 flex flex-wrap gap-1.5">
              <button type="button" className={toolBtn} onClick={() => onWrap("**", "**", "ضخیم")}>
                ضخیم
              </button>
              <button type="button" className={toolBtn} onClick={() => onWrap("*", "*", "کج")}>
                کج
              </button>
              <button type="button" className={toolBtn} onClick={() => onPrefix("# ")}>
                عنوان
              </button>
              <button type="button" className={toolBtn} onClick={() => onPrefix("- ")}>
                فهرست
              </button>
              <button type="button" className={toolBtn} onClick={() => onPrefix("> ")}>
                نقل
              </button>
              <button
                type="button"
                className={toolBtn}
                onClick={() => onWrap("`", "`", "کد")}
              >
                کد
              </button>
              <button
                type="button"
                className={toolBtn}
                onClick={() => onWrap("[", "](نشانی)", "متن لینک")}
              >
                لینک
              </button>
              <button
                type="button"
                className={toolBtn}
                disabled={pending}
                onClick={() => imageInputRef.current?.click()}
              >
                تصویر متن
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    void insertInlineImage(file);
                  }
                }}
              />
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <textarea
                ref={textareaRef}
                className={`${inputClassName} min-h-56 font-mono text-sm leading-8 sm:min-h-64 lg:min-h-[22rem] ${
                  tab === "preview" ? "hidden lg:block" : ""
                }`}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                spellCheck={false}
                dir="auto"
              />
              <div
                className={`min-h-56 overflow-auto rounded-2xl bg-elevated p-4 ring-1 ring-white/10 sm:min-h-64 lg:min-h-[22rem] ${
                  tab === "write" ? "hidden lg:block" : ""
                }`}
              >
                <p className="mb-3 hidden text-xs text-gold/80 lg:block">پیش‌نمایش</p>
                <MarkdownBody source={content} />
              </div>
            </div>
            <p className="mt-2 text-xs leading-6 text-mute">
              نوشته‌های قبلی بدون مارک‌داون هم همان‌طور خوانده می‌شوند. برای عنوان از{" "}
              <span dir="ltr">#</span>، برای ضخیم از <span dir="ltr">**متن**</span> استفاده کن.
            </p>
          </div>
          {error && <p className="text-sm text-red-300/90">{error}</p>}
          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              disabled={pending}
              onClick={() => void save("draft")}
              className={`${btnSecondary} w-full py-3 sm:w-auto`}
            >
              {pending ? "…" : "ذخیره پیش‌نویس"}
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={() => void save("publish")}
              className={`${btnPrimary} w-full py-3 sm:w-auto`}
            >
              {pending ? "…" : initialPublished ? "به‌روزرسانی انتشار" : "انتشار"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
