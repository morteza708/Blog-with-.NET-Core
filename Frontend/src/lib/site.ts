export const SITE_NAME = "دفتر";
export const SITE_DESCRIPTION = "مجله‌ای برای جستار، یادداشت و روایت.";

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

export function absoluteUrl(path: string) {
  return new URL(path, `${siteUrl()}/`).toString();
}

export const noIndex = { robots: { index: false, follow: false } };
