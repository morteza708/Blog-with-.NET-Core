"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, createComment } from "@/lib/api";
import { btnPrimary, inputClassName } from "@/lib/ui";

export function CommentForm({ postId }: { postId: number }) {
  const router = useRouter();
  const { session, ready } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!ready) {
    return null;
  }

  if (!session) {
    return (
      <p className="mt-6 rounded-2xl bg-elevated px-4 py-4 text-sm text-mute">
        برای نوشتن حاشیه{" "}
        <Link href="/login" className="text-gold hover:text-paper">
          وارد شو
        </Link>
        .
      </p>
    );
  }

  const token = session.token;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const content = String(new FormData(form).get("content"));
    setPending(true);
    setError(null);

    try {
      await createComment(token, postId, content);
      form.reset();
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "ارسال نشد.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-3 rounded-3xl bg-elevated p-4 ring-1 ring-white/5">
      <textarea
        name="content"
        required
        minLength={2}
        placeholder="حاشیه بنویس…"
        className={`${inputClassName} min-h-28 bg-surface`}
      />
      {error && <p className="text-sm text-red-300/90">{error}</p>}
      <button type="submit" disabled={pending} className={`${btnPrimary} w-full sm:w-auto`}>
        {pending ? "…" : "ارسال حاشیه"}
      </button>
    </form>
  );
}
