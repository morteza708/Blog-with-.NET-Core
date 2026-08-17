import Link from "next/link";
import { btnPrimary } from "@/lib/ui";

export const metadata = {
  title: "پیدا نشد",
};

export default function NotFound() {
  return (
    <section className="rounded-3xl bg-surface px-5 py-20 text-center shadow-card">
      <p className="text-xs font-medium text-gold">۴۰۴</p>
      <h1 className="mt-3 text-3xl font-bold text-paper">این صفحه پیدا نشد</h1>
      <Link href="/" className={`${btnPrimary} mt-6`}>
        بازگشت به خانه
      </Link>
    </section>
  );
}
