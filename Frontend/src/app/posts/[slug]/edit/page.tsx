"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { PostEditor } from "@/components/PostEditor";
import { useAuth } from "@/components/AuthProvider";
import { ApiError, getPost, resolvePost, updatePost } from "@/lib/api";
import { postPath } from "@/lib/format";
import type { BlogPost } from "@/lib/types";

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams<{ slug: string }>();
  const { session, ready } = useAuth();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [error, setError] = useState<string | null>(null);
  const key = decodeURIComponent(params.slug ?? "");

  useEffect(() => {
    if (ready && !session) {
      router.replace("/login");
    }
  }, [ready, session, router]);

  useEffect(() => {
    if (!ready || !session || !key) {
      return;
    }

    let cancelled = false;

    resolvePost(key, session.token)
      .then((item) => {
        if (cancelled) {
          return;
        }

        if (item.authorId !== session.userId && session.role !== "Admin") {
          setError("فقط نویسنده یا ادمین می‌تواند این نوشته را ویرایش کند.");
          return;
        }

        setPost(item);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : "نوشته پیدا نشد.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [ready, session, key]);

  if (!ready || !session) {
    return <p className="py-16 text-center text-mute">در حال بررسی ورود…</p>;
  }

  if (error) {
    return (
      <p className="rounded-3xl bg-surface py-16 text-center text-mute">{error}</p>
    );
  }

  if (!post) {
    return <p className="py-16 text-center text-mute">در حال بارگذاری نوشته…</p>;
  }

  return (
    <PostEditor
      key={post.id}
      heading="ویرایش نوشته"
      initialTitle={post.title}
      initialContent={post.content}
      initialCoverUrl={post.coverImageUrl}
      initialPublished={post.isPublished}
      initialTags={(post.tags ?? []).map((tag) => tag.name)}
      onSave={async (draft) => {
        await updatePost(session.token, post.id, {
          ...draft,
        });
        const updated = await getPost(post.id, session.token);
        router.push(postPath(updated));
        router.refresh();
      }}
    />
  );
}
