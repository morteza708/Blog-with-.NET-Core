import Link from "next/link";

type Props = {
  page: number;
  totalPages: number;
  hrefFor: (page: number) => string;
};

export function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="صفحه‌بندی">
      {page > 1 && (
        <Link
          href={hrefFor(page - 1)}
          className="rounded-full bg-elevated px-4 py-2 text-sm text-paper ring-1 ring-white/10 hover:bg-surface"
        >
          قبلی
        </Link>
      )}
      {pages.map((item) => (
        <Link
          key={item}
          href={hrefFor(item)}
          className={`min-w-10 rounded-full px-3 py-2 text-center text-sm ${
            item === page
              ? "bg-gold text-ink"
              : "bg-elevated text-paper/80 ring-1 ring-white/10 hover:text-gold"
          }`}
        >
          {item}
        </Link>
      ))}
      {page < totalPages && (
        <Link
          href={hrefFor(page + 1)}
          className="rounded-full bg-elevated px-4 py-2 text-sm text-paper ring-1 ring-white/10 hover:bg-surface"
        >
          بعدی
        </Link>
      )}
    </nav>
  );
}
