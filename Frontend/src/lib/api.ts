import type { AuthResponse, BlogPost, Comment, PagedResult, Tag } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function readError(response: Response) {
  const body = (await response.json().catch(() => null)) as
    | { message?: string; title?: string; errors?: Record<string, string[]> }
    | null;

  if (body?.errors) {
    return Object.values(body.errors).flat().join(" ");
  }

  if (response.status === 429) {
    return "تعداد تلاش‌ها زیاد بود. حدود یک دقیقه بعد دوباره امتحان کن.";
  }

  return body?.message ?? body?.title ?? `API ${response.status}`;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string,
): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      "اتصال به API برقرار نشد. اگر تصویر جلد می‌فرستی حجم را زیر ۲ مگابایت نگه دار و سایت را با http://localhost:3000 باز کن.",
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    throw new ApiError(response.status, await readError(response));
  }

  return response.json() as Promise<T>;
}

export function getPosts(page = 1, pageSize = 12, search?: string, tag?: string) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  if (search) {
    params.set("search", search);
  }

  if (tag) {
    params.set("tag", tag);
  }

  return request<PagedResult<BlogPost>>(`/api/blog?${params.toString()}`);
}

export function getTags() {
  return request<Tag[]>("/api/tags");
}

export function getPost(id: number, token?: string) {
  return request<BlogPost>(`/api/blog/${id}`, {}, token);
}

export function getPostBySlug(slug: string, token?: string) {
  return request<BlogPost>(`/api/blog/by-slug/${encodeURIComponent(slug)}`, {}, token);
}

export function resolvePost(key: string, token?: string) {
  if (/^\d+$/.test(key)) {
    return getPost(Number(key), token);
  }

  return getPostBySlug(key, token);
}

export function getMyPosts(token: string, page = 1, pageSize = 20) {
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });

  return request<PagedResult<BlogPost>>(`/api/blog/mine?${params.toString()}`, {}, token);
}

export function getComments(postId: number, token?: string) {
  return request<Comment[]>(`/api/blog/${postId}/comments`, {}, token);
}

export function login(email: string, password: string) {
  return request<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function register(email: string, password: string, displayName: string) {
  return request<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, displayName }),
  });
}

export function createPost(
  token: string,
  payload: {
    title: string;
    content: string;
    isPublished?: boolean;
    coverImageUrl?: string | null;
    tags?: string[];
  },
) {
  return request<BlogPost>(
    "/api/blog",
    {
      method: "POST",
      body: JSON.stringify({
        title: payload.title,
        content: payload.content,
        isPublished: payload.isPublished ?? true,
        coverImageUrl: payload.coverImageUrl ?? null,
        tags: payload.tags ?? [],
      }),
    },
    token,
  );
}

export function updatePost(
  token: string,
  id: number,
  payload: {
    title: string;
    content: string;
    isPublished?: boolean;
    coverImageUrl?: string | null;
    tags?: string[];
  },
) {
  return request<void>(
    `/api/blog/${id}`,
    {
      method: "PUT",
      body: JSON.stringify({
        title: payload.title,
        content: payload.content,
        isPublished: payload.isPublished ?? true,
        coverImageUrl: payload.coverImageUrl ?? null,
        tags: payload.tags ?? [],
      }),
    },
    token,
  );
}

export function deletePost(token: string, id: number) {
  return request<void>(`/api/blog/${id}`, { method: "DELETE" }, token);
}

export function uploadImage(token: string, file: File) {
  const body = new FormData();
  body.append("file", file);

  return request<{ url: string }>(
    "/api/uploads",
    {
      method: "POST",
      body,
    },
    token,
  );
}

export function createComment(token: string, postId: number, content: string) {
  return request<Comment>(
    `/api/blog/${postId}/comments`,
    {
      method: "POST",
      body: JSON.stringify({ content }),
    },
    token,
  );
}

export function updateComment(
  token: string,
  postId: number,
  commentId: number,
  content: string,
) {
  return request<void>(
    `/api/blog/${postId}/comments/${commentId}`,
    {
      method: "PUT",
      body: JSON.stringify({ content }),
    },
    token,
  );
}

export function deleteComment(token: string, postId: number, commentId: number) {
  return request<void>(
    `/api/blog/${postId}/comments/${commentId}`,
    { method: "DELETE" },
    token,
  );
}
