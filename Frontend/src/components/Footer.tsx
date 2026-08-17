import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-4 border-t border-white/5 px-4 py-10 sm:px-6 md:px-12 md:py-14">
      <div className="mx-auto grid max-w-6xl gap-8 sm:grid-cols-2 md:grid-cols-3">
        <div>
          <p className="text-2xl font-bold text-paper">دفتر</p>
          <p className="mt-3 max-w-xs text-sm leading-7 text-mute">
            مجله‌ای برای جستار، یادداشت و روایت. جوهر، کاغذ، زمان.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-sm text-paper/80">
          <Link href="/" className="hover:text-gold">
            خانه
          </Link>
          <Link href="/posts" className="hover:text-gold">
            نوشته‌ها
          </Link>
          <Link href="/write" className="hover:text-gold">
            نوشتن
          </Link>
          <Link href="/mine" className="hover:text-gold">
            نوشته‌های من
          </Link>
        </div>
        <p className="self-end text-xs tracking-[0.28em] text-mute md:text-left">
          INK · PAPER · TIME
        </p>
      </div>
    </footer>
  );
}
