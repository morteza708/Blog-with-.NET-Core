import type { ReactNode } from "react";
import { noIndex } from "@/lib/site";

export const metadata = {
  title: "نوشته‌های من",
  ...noIndex,
};

export default function MineLayout({ children }: { children: ReactNode }) {
  return children;
}
