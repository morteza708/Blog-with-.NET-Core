import type { ReactNode } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Vazirmatn } from "next/font/google";
import { AuthProvider } from "@/components/AuthProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_DESCRIPTION, SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

const daftar = localFont({
  src: "./fonts/IRANYekanXVF.woff2",
  variable: "--font-daftar",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
});

const vazir = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-vazir",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${daftar.variable} ${vazir.variable}`}
    >
      <body className={`${daftar.className} antialiased`}>
        <AuthProvider>
          <Header />
          <main className="mx-auto min-h-[60vh] w-full max-w-6xl px-4 py-6 sm:px-6 md:px-12 md:py-10">
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
