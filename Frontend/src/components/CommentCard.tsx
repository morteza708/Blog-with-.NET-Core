"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, deleteComment, updateComment } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { Comment } from "@/lib/types";
import { canManageComment } from "@/lib/session";
import { btnGhost, btnPrimary, btnSecondary, inputClassName } from "@/lib/ui";

type Props = {
  comment: Comment;
  postAuthorId: number | null;
};

export function CommentCard({ comment, postAuthorId }: Props) {
  const router = useRouter();
  const { session, ready } = useAuth();
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState(comment.content);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const canManage = ready && canManageComment(session, comment.authorId, postAuthorId);
  const token = session?.token;

  async function onSave() {
    if (!token) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      await updateComment(token, comment.postId, comment.id, content.trim());
      setEditing(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "ذخیره نشد.");
    } finally {
      setPending(false);
    }
  }

  async function onDelete() {
    if (!token || !confirm("این حاشیه حذف شود؟")) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      await deleteComment(token, comment.postId, comment.id);
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "حذف نشد.");
      setPending(false);
    }
  }

  return (
    <li className="rounded-3xl bg-surface p-4 shadow-card ring-1 ring-white/5 sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold/20 text-sm font-bold text-gold">
            {(comment.authorName ?? "ب").slice(0, 1)}
          </span>
          <div>
            <p className="text-sm font-medium text-paper">{comment.authorName ?? "بی‌نام"}</p>
            <p className="text-xs text-mute">{formatDate(comment.createdAt)}</p>
          </div>
        </div>
        {canManage && !editing && (
          <div className="flex shrink-0 gap-1">
            <button type="button" className={btnGhost} onClick={() => setEditing(true)}>
              ویرایش
            </button>
            <button type="button" className={btnGhost} onClick={onDelete} disabled={pending}>
              حذف
            </button>
          </div>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            minLength={2}
            className={`${inputClassName} min-h-24 bg-elevated`}
          />
          {error && <p className="text-sm text-red-300/90">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={btnPrimary} onClick={onSave} disabled={pending || content.trim().length < 2}>
              {pending ? "…" : "ذخیره"}
            </button>
            <button
              type="button"
              className={btnSecondary}
              onClick={() => {
                setEditing(false);
                setContent(comment.content);
                setError(null);
              }}
            >
              انصراف
            </button>
          </div>
        </div>
      ) : (
        <>
          <p className="text-paper/90 leading-7">{comment.content}</p>
          {error && <p className="mt-2 text-sm text-red-300/90">{error}</p>}
        </>
      )}
    </li>
  );
}
