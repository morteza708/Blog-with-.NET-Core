export type Tag = {
  id: number;
  name: string;
  slug: string;
  postCount?: number;
};

export type BlogPost = {
  id: number;
  title: string;
  content: string;
  slug: string;
  createdAt: string;
  updatedAt: string | null;
  isPublished: boolean;
  authorId: number | null;
  authorName: string | null;
  coverImageUrl: string | null;
  tags: Tag[];
};

export type Comment = {
  id: number;
  postId: number;
  content: string;
  createdAt: string;
  authorId: number | null;
  authorName: string | null;
};

export type PagedResult<T> = {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

export type AuthResponse = {
  token: string;
  userId: number;
  email: string;
  displayName: string;
  role: string;
};
