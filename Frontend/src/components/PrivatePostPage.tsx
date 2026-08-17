"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { PostArticle } from "@/components/PostArticle";
import { ApiError, getComments, resolvePost } from "@/lib/api";
import { postPath } from "@/lib/format";
import type { BlogPost, Comment } from "@/lib/types";

export function PrivatePostPage({ postKey }: { postKey: string }) {
  const router = useRouter();
  const { session, ready } = useAuth();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!session) {
      setError("این نوشته منتشر نشده یا پیدا نشد.");
      return;
    }

    let cancelled = false;

    resolvePost(postKey, session.token)
      .then(async (item) => {
        if (cancelled) {
          return;
        }

        if (/^\d+$/.test(postKey) && item.slug !== postKey) {
          router.replace(postPath(item));
          return;
        }

        const list = await getComments(item.id, session.token);
        if (!cancelled) {
          setPost(item);
          setComments(list);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "این نوشته پیدا نشد.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [ready, session, postKey, router]);

  if (!ready) {
    return <p className="py-16 text-center text-mute">در حال بارگذاری…</p>;
  }

  if (error) {
    return <p className="rounded-3xl bg-surface py-16 text-center text-mute">{error}</p>;
  }

  if (!post) {
    return <p className="py-16 text-center text-mute">در حال بارگذاری نوشته…</p>;
  }

  return <PostArticle post={post} comments={comments} />;
}
