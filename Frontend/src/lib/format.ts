import { stripMarkdown } from "./markdown";

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(value));
}

export function excerpt(text: string, length = 180) {
  const clean = stripMarkdown(text);
  if (clean.length <= length) {
    return clean;
  }

  return `${clean.slice(0, length).trimEnd()}…`;
}

export function mediaUrl(path?: string | null) {
  if (!path) {
    return null;
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const base = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";
  return `${base}${path}`;
}

export function postPath(post: { slug: string }) {
  return `/posts/${encodeURIComponent(post.slug)}`;
}

export function postEditPath(post: { slug: string }) {
  return `${postPath(post)}/edit`;
}

export function tagPath(tag: { slug: string }) {
  return `/posts?tag=${encodeURIComponent(tag.slug)}`;
}
