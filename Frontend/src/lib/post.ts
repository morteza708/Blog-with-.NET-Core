import { cache } from "react";
import { getPost, getPostBySlug } from "@/lib/api";

export const getPublicPost = cache(async (rawKey: string) => {
  const key = decodeURIComponent(rawKey);
  if (/^\d+$/.test(key)) {
    return getPost(Number(key));
  }

  return getPostBySlug(key);
});
