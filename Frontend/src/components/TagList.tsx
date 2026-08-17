import Link from "next/link";
import type { Tag } from "@/lib/types";
import { tagPath } from "@/lib/format";

type Props = {
  tags?: Tag[];
  className?: string;
};

export function TagList({ tags = [], className = "" }: Props) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {tags.map((tag) => (
        <li key={tag.slug}>
          <Link
            href={tagPath(tag)}
            className="rounded-full bg-gold/15 px-2.5 py-0.5 text-xs text-gold transition hover:bg-gold/25"
          >
            {tag.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
