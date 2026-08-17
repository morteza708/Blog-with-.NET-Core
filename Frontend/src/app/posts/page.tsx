import type { Metadata } from "next";
import { getPosts, getTags } from "@/lib/api";
import { PostCard } from "@/components/PostCard";
import { Pagination } from "@/components/Pagination";
import { btnPrimary, inputClassName } from "@/lib/ui";
import { tagPath } from "@/lib/format";
import Link from "next/link";

type Props = {
  searchParams: Promise<{ page?: string; search?: string; tag?: string }>;
};

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const params = await searchParams;
  const search = params.search?.trim();
  const tag = params.tag?.trim();

  if (search) {
    return { title: `جستجو: ${search}`, robots: { index: false } };
  }

  if (tag) {
    try {
      const tags = await getTags();
      const named = tags.find((item) => item.slug === tag);
      return { title: named ? `برچسب ${named.name}` : "برچسب" };
    } catch {
      return { title: "برچسب" };
    }
  }

  return { title: "نوشته‌ها" };
}

export default async function PostsPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(Number(params.page) || 1, 1);
  const search = params.search?.trim() || undefined;
  const tag = params.tag?.trim() || undefined;

  let result;
  let tags: Awaited<ReturnType<typeof getTags>> = [];
  try {
    [result, tags] = await Promise.all([
      getPosts(page, 6, search, tag),
      getTags().catch(() => []),
    ]);
  } catch {
    return (
      <p className="rounded-3xl bg-surface py-16 text-center text-mute">
        لیست نوشته‌ها در دسترس نیست.
      </p>
    );
  }

  const visibleTags = tags.filter((item) => item.postCount && item.postCount > 0);
  const activeTag = visibleTags.find((item) => item.slug === tag);

  return (
    <section className="pb-10 md:pb-16">
      <div className="mb-8 flex flex-col gap-5">
        <div>
          <p className="text-xs font-medium text-gold">بایگانی</p>
          <h1 className="mt-1 text-3xl font-bold text-paper sm:text-4xl md:text-5xl">
            {activeTag ? activeTag.name : "نوشته‌ها"}
          </h1>
        </div>
        {visibleTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <Link
              href="/posts"
              className={`rounded-full px-3 py-1 text-xs ring-1 transition ${
                !tag
                  ? "bg-gold/15 text-gold ring-gold/25"
                  : "bg-elevated text-mute ring-white/10 hover:text-gold"
              }`}
            >
              همه
            </Link>
            {visibleTags.map((item) => (
              <Link
                key={item.slug}
                href={tagPath(item)}
                className={`rounded-full px-3 py-1 text-xs ring-1 transition ${
                  tag === item.slug
                    ? "bg-gold/15 text-gold ring-gold/25"
                    : "bg-elevated text-mute ring-white/10 hover:text-gold"
                }`}
              >
                {item.name}
                <span className="mr-1 text-[10px] opacity-70">{item.postCount}</span>
              </Link>
            ))}
          </div>
        )}
        <form className="flex w-full flex-col gap-2 sm:flex-row sm:items-center" action="/posts">
          {tag && <input type="hidden" name="tag" value={tag} />}
          <input
            name="search"
            defaultValue={search ?? ""}
            placeholder="جستجو در عنوان، متن و برچسب…"
            className={`${inputClassName} sm:flex-1`}
          />
          <button className={`${btnPrimary} w-full py-3.5 sm:w-auto sm:px-6`}>
            پیدا کن
          </button>
        </form>
      </div>

      {result.items.length === 0 ? (
        <p className="rounded-3xl bg-surface py-14 text-center text-mute">نتیجه‌ای پیدا نشد.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {result.items.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}

      <Pagination
        page={result.page}
        totalPages={result.totalPages}
        hrefFor={(nextPage) => {
          const query = new URLSearchParams();
          query.set("page", String(nextPage));
          if (search) {
            query.set("search", search);
          }
          if (tag) {
            query.set("tag", tag);
          }
          return `/posts?${query.toString()}`;
        }}
      />
    </section>
  );
}
