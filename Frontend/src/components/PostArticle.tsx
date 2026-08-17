import Link from "next/link";
import type { BlogPost, Comment } from "@/lib/types";
import { formatDate, mediaUrl, excerpt } from "@/lib/format";
import { CommentForm } from "@/components/CommentForm";
import { CommentCard } from "@/components/CommentCard";
import { AuthorActions } from "@/components/AuthorActions";
import { MarkdownBody } from "@/components/MarkdownBody";
import { TagList } from "@/components/TagList";
import { CoverImage } from "@/components/CoverImage";
import { JsonLd } from "@/components/JsonLd";

type Props = {
  post: BlogPost;
  comments: Comment[];
};

export function PostArticle({ post, comments }: Props) {
  const cover = mediaUrl(post.coverImageUrl);

  return (
    <article className="pb-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          datePublished: post.createdAt,
          dateModified: post.updatedAt ?? post.createdAt,
          description: excerpt(post.content, 160),
          inLanguage: "fa-IR",
          ...(post.authorName
            ? { author: { "@type": "Person", name: post.authorName } }
            : {}),
          ...(cover ? { image: cover } : {}),
        }}
      />
      <Link href="/posts" className="text-sm text-gold hover:text-paper">
        همه نوشته‌ها
      </Link>

      {cover && (
        <div className="mt-5 overflow-hidden rounded-3xl shadow-card ring-1 ring-white/5">
          <CoverImage
            src={cover}
            alt={post.title}
            sizes="(max-width: 768px) 100vw, 768px"
            priority
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {!post.isPublished && (
          <span className="rounded-full bg-gold/15 px-3 py-1 text-xs text-gold">پیش‌نویس</span>
        )}
        <p className="text-sm text-gold">
          {formatDate(post.createdAt)} · {post.authorName ?? "بی‌نام"}
        </p>
      </div>
      <h1 className="mt-2 text-3xl font-bold leading-snug text-paper sm:text-4xl md:text-5xl">
        {post.title}
      </h1>
      <TagList tags={post.tags} className="mt-4" />
      <AuthorActions postId={post.id} slug={post.slug} authorId={post.authorId} />

      <div className="mt-8 max-w-3xl rounded-3xl bg-surface p-5 text-base leading-9 text-paper/90 shadow-card ring-1 ring-white/5 sm:p-8 md:text-lg">
        <MarkdownBody source={post.content} />
      </div>

      <section className="mt-10 max-w-3xl">
        <h2 className="text-xl font-bold text-paper sm:text-2xl">حاشیه</h2>
        {comments.length === 0 ? (
          <p className="mt-4 text-sm text-mute">هنوز حاشیه‌ای نوشته نشده.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {comments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                postAuthorId={post.authorId}
              />
            ))}
          </ul>
        )}
        <CommentForm postId={post.id} />
      </section>
    </article>
  );
}
