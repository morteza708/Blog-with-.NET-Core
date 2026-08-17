"use client";

import type { FormEvent, ReactNode } from "react";
import { btnPrimary, inputClassName } from "@/lib/ui";

type Props = {
  title: string;
  subtitle: string;
  submitLabel: string;
  error: string | null;
  pending: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  children: ReactNode;
};

export function AuthForm({
  title,
  subtitle,
  submitLabel,
  error,
  pending,
  onSubmit,
  children,
}: Props) {
  return (
    <section className="mx-auto max-w-md rounded-3xl bg-surface px-5 py-8 shadow-card ring-1 ring-white/5 sm:px-8 sm:py-10">
      <p className="text-xs font-medium text-gold">حساب کاربری</p>
      <h1 className="mt-2 text-3xl font-bold text-paper">{title}</h1>
      <p className="mt-3 text-sm leading-7 text-mute">{subtitle}</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        {children}
        {error && <p className="text-sm text-red-300/90">{error}</p>}
        <button type="submit" disabled={pending} className={`${btnPrimary} w-full py-3`}>
          {pending ? "…" : submitLabel}
        </button>
      </form>
    </section>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm text-gold/90">{label}</span>
      {children}
    </label>
  );
}

export { inputClassName };
