import type { ReactNode } from "react";
import { noIndex } from "@/lib/site";

export const metadata = {
  title: "عضویت",
  ...noIndex,
};

export default function RegisterLayout({ children }: { children: ReactNode }) {
  return children;
}
