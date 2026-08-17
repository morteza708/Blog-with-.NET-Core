import Link from "next/link";
import { getPosts } from "@/lib/api";
import { PostCard } from "@/components/PostCard";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export default async function HomePage() {
  let posts;
  try {
    posts = await getPosts(1, 9);
  } catch {
    return (
      <section className="rounded-3xl bg-surface px-5 py-16 text-center shadow-card">
        <p className="text-2xl font-bold text-paper">API در دسترس نیست</p>
        <p className="mt-4 text-sm text-mute">
          سرویس را روی <span dir="ltr">http://localhost:8080</span> بالا نگه دار.
        </p>
      </section>
    );
  }

  const [featured, ...rest] = posts.items;
  const selected = rest.slice(0, 4);
  const latest = rest.slice(4);

  return (
    <div className="pb-10 md:pb-16">
      <section className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-bl from-elevated via-surface to-ink px-5 py-10 shadow-card ring-1 ring-white/5 sm:px-8 sm:py-14 md:rounded-[2rem] md:px-12 md:py-16">
        <p className="text-xs font-medium tracking-wide text-gold">مجله ادبی</p>
        <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-snug text-paper sm:text-5xl md:text-6xl">
          جایی برای نوشته‌هایی که می‌خواهند بمانند
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-8 text-mute sm:text-base">
          دفتر، مجله‌ای گرم برای جستار، یادداشت و روایت است. بخوان، حاشیه بگذار، یا خودت بنویس.
        </p>
        <div className="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <Link href="/posts" className={`${btnPrimary} w-full sm:w-auto`}>
            خواندن نوشته‌ها
          </Link>
          <Link href="/write" className={`${btnSecondary} w-full sm:w-auto`}>
            شروع نوشتن
          </Link>
        </div>
      </section>

      {!featured ? (
        <section className="mt-10 rounded-3xl bg-surface px-5 py-14 text-center shadow-card">
          <p className="text-2xl font-bold text-paper">هنوز چیزی نوشته نشده</p>
          <p className="mt-3 text-mute">از منوی نوشتن، اولین مطلب را منتشر کن.</p>
        </section>
      ) : (
        <>
          <section className="mt-10 sm:mt-14">
            <div className="mb-5 flex items-end justify-between gap-3">
              <h2 className="text-2xl font-bold text-paper sm:text-3xl">منتخب</h2>
              <Link href="/posts" className="text-sm text-gold hover:text-paper">
                همه نوشته‌ها
              </Link>
            </div>
            <PostCard post={featured} featured />
            {selected.length > 0 && (
              <div className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-5">
                {selected.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </section>

          {latest.length > 0 && (
            <section className="mt-12 sm:mt-16">
              <h2 className="mb-5 text-2xl font-bold text-paper sm:text-3xl">تازه‌ها</h2>
              <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
                {latest.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
