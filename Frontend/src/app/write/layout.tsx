import type { ReactNode } from "react";
import { noIndex } from "@/lib/site";

export const metadata = {
  title: "نوشتن",
  ...noIndex,
};

export default function WriteLayout({ children }: { children: ReactNode }) {
  return children;
}
