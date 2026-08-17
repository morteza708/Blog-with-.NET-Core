"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { PostCard } from "@/components/PostCard";
import { ApiError, getMyPosts } from "@/lib/api";
import type { BlogPost } from "@/lib/types";

export default function MyPostsPage() {
  const router = useRouter();
  const { session, ready } = useAuth();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (ready && !session) {
      router.replace("/login");
    }
  }, [ready, session, router]);

  useEffect(() => {
    if (!session) {
      return;
    }

    getMyPosts(session.token)
      .then((result) => setPosts(result.items))
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "لیست در دسترس نیست.");
      });
  }, [session]);

  if (!ready || !session) {
    return <p className="py-16 text-center text-mute">در حال بررسی ورود…</p>;
  }

  return (
    <section className="pb-10 md:pb-16">
      <p className="text-xs font-medium text-gold">میز کار</p>
      <h1 className="mt-1 text-3xl font-bold text-paper sm:text-4xl">نوشته‌های من</h1>
      <p className="mt-2 text-sm text-mute">پیش‌نویس‌ها فقط برای تو دیده می‌شوند.</p>

      {error && <p className="mt-6 text-sm text-red-300/90">{error}</p>}

      {posts.length === 0 && !error ? (
        <p className="mt-10 rounded-3xl bg-surface py-14 text-center text-mute">
          هنوز چیزی ننوشته‌ای.{" "}
          <Link href="/write" className="text-gold">
            شروع نوشتن
          </Link>
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
