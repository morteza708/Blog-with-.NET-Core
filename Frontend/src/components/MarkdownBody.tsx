"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import rehypeSanitize from "rehype-sanitize";
import { mediaUrl } from "@/lib/format";

export function MarkdownBody({ source }: { source: string }) {
  if (!source.trim()) {
    return <p className="text-sm leading-7 text-mute">هنوز متنی نوشته نشده.</p>;
  }

  return (
    <div className="markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          a({ href, children }) {
            const external = !!href && /^https?:\/\//i.test(href);
            return (
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>
            );
          },
          img({ src, alt }) {
            const url = typeof src === "string" ? (mediaUrl(src) ?? src) : "";
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={url} alt={alt ?? ""} loading="lazy" decoding="async" />
            );
          },
          pre({ children }) {
            return <pre dir="ltr">{children}</pre>;
          },
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
