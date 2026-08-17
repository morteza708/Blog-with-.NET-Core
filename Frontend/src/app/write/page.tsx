"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PostEditor } from "@/components/PostEditor";
import { useAuth } from "@/components/AuthProvider";
import { createPost } from "@/lib/api";
import { postPath } from "@/lib/format";

export default function WritePage() {
  const router = useRouter();
  const { session, ready } = useAuth();

  useEffect(() => {
    if (ready && !session) {
      router.replace("/login");
    }
  }, [ready, session, router]);

  if (!ready || !session) {
    return <p className="py-16 text-center text-mute">در حال بررسی ورود…</p>;
  }

  return (
    <PostEditor
      heading="نوشتن"
      onSave={async (draft) => {
        const post = await createPost(session.token, {
          ...draft,
        });
        router.push(postPath(post));
        router.refresh();
      }}
    />
  );
}
