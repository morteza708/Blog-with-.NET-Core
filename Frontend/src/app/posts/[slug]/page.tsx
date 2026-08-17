import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getComments } from "@/lib/api";
import { excerpt, mediaUrl, postPath } from "@/lib/format";
import { getPublicPost } from "@/lib/post";
import { SITE_NAME } from "@/lib/site";
import { PostArticle } from "@/components/PostArticle";
import { PrivatePostPage } from "@/components/PrivatePostPage";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const post = await getPublicPost(slug);
    const description = excerpt(post.content, 160);
    const image = mediaUrl(post.coverImageUrl);

    return {
      title: post.title,
      description,
      alternates: { canonical: postPath(post) },
      openGraph: {
        type: "article",
        locale: "fa_IR",
        siteName: SITE_NAME,
        title: post.title,
        description,
        publishedTime: post.createdAt,
        modifiedTime: post.updatedAt ?? undefined,
        authors: post.authorName ? [post.authorName] : undefined,
        url: postPath(post),
        images: image ? [{ url: image, alt: post.title }] : undefined,
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title: post.title,
        description,
        images: image ? [image] : undefined,
      },
    };
  } catch {
    return { title: "نوشته پیدا نشد", robots: { index: false, follow: false } };
  }
}

export default async function PostPage({ params }: Props) {
  const { slug: raw } = await params;
  const key = decodeURIComponent(raw);

  if (/^\d+$/.test(key)) {
    try {
      const post = await getPublicPost(key);
      redirect(postPath(post));
    } catch {
      return <PrivatePostPage postKey={key} />;
    }
  }

  try {
    const post = await getPublicPost(key);
    const comments = await getComments(post.id).catch(() => []);
    return <PostArticle post={post} comments={comments} />;
  } catch {
    return <PrivatePostPage postKey={key} />;
  }
}
