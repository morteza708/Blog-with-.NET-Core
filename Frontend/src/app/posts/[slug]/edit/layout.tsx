import type { ReactNode } from "react";
import { noIndex } from "@/lib/site";

export const metadata = {
  title: "ویرایش نوشته",
  ...noIndex,
};

export default function EditLayout({ children }: { children: ReactNode }) {
  return children;
}
