import type { ReactNode } from "react";
import { noIndex } from "@/lib/site";

export const metadata = {
  title: "ورود",
  ...noIndex,
};

export default function LoginLayout({ children }: { children: ReactNode }) {
  return children;
}
