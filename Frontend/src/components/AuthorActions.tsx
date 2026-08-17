"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, deletePost } from "@/lib/api";
import { canManagePost } from "@/lib/session";
import { postEditPath } from "@/lib/format";
import { btnPrimary, btnSecondary } from "@/lib/ui";

type Props = {
  postId: number;
  slug: string;
  authorId: number | null;
};

export function AuthorActions({ postId, slug, authorId }: Props) {
  const router = useRouter();
  const { session, ready } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!ready || !session || !canManagePost(session, authorId)) {
    return null;
  }

  const token = session.token;

  async function onDelete() {
    if (!confirm("این نوشته حذف شود؟ این کار برگشت‌پذیر نیست.")) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      await deletePost(token, postId);
      router.push("/posts");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حذف نشد.");
      setPending(false);
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-2">
      <Link href={postEditPath({ slug })} className={btnPrimary}>
        ویرایش
      </Link>
      <button type="button" onClick={onDelete} disabled={pending} className={btnSecondary}>
        {pending ? "…" : "حذف"}
      </button>
      {error && <p className="w-full text-sm text-red-300/90">{error}</p>}
    </div>
  );
}
