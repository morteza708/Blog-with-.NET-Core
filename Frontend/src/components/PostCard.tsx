import Link from "next/link";
import type { BlogPost } from "@/lib/types";
import { excerpt, formatDate, mediaUrl, postPath } from "@/lib/format";
import { TagList } from "@/components/TagList";
import { CoverImage } from "@/components/CoverImage";
import { mediaFrameClass } from "@/lib/ui";

type Props = {
  post: BlogPost;
  featured?: boolean;
};

export function Cover({
  post,
  className = "",
  priority = false,
}: {
  post: BlogPost;
  className?: string;
  priority?: boolean;
}) {
  const src = mediaUrl(post.coverImageUrl);

  if (src) {
    return (
      <CoverImage
        src={src}
        alt={post.title}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
        priority={priority}
      />
    );
  }

  return (
    <div
      className={`bg-gradient-to-br from-clay/40 via-elevated to-gold/20 ${mediaFrameClass} ${className}`}
      aria-hidden
    />
  );
}

export function PostCard({ post, featured = false }: Props) {
  const author = post.authorName ?? "بی‌نام";
  const tags = post.tags ?? [];

  if (featured) {
    return (
      <article className="group grid overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-white/5 transition hover:-translate-y-0.5 hover:ring-gold/35 lg:grid-cols-2">
        <Link href={postPath(post)} className="block">
          <Cover post={post} priority />
        </Link>
        <div className="flex flex-col justify-end p-5 sm:p-8 md:p-10">
          <p className="text-xs font-medium text-gold">
            {post.isPublished ? "منتخب" : "پیش‌نویس"}
          </p>
          <Link href={postPath(post)}>
            <h2 className="mt-3 text-2xl font-bold leading-snug text-paper transition group-hover:text-gold sm:text-4xl">
              {post.title}
            </h2>
          </Link>
          <p className="mt-3 text-sm leading-8 text-mute sm:text-base">
            {excerpt(post.content, 180)}
          </p>
          <TagList tags={tags} className="mt-4" />
          <p className="mt-5 text-xs text-gold/80">
            {formatDate(post.createdAt)} · {author}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface shadow-card ring-1 ring-white/5 transition hover:-translate-y-0.5 hover:ring-gold/35">
      <Link href={postPath(post)} className="block">
        <Cover post={post} />
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {!post.isPublished && (
          <p className="mb-2 text-xs font-medium text-gold">پیش‌نویس</p>
        )}
        <Link href={postPath(post)}>
          <h3 className="text-lg font-bold leading-snug text-paper transition group-hover:text-gold sm:text-xl">
            {post.title}
          </h3>
        </Link>
        <p className="mt-2 flex-1 text-sm leading-7 text-mute">
          {excerpt(post.content, 120)}
        </p>
        <TagList tags={tags} className="mt-3" />
        <p className="mt-4 text-xs text-gold/70">
          {formatDate(post.createdAt)} · {author}
        </p>
      </div>
    </article>
  );
}
