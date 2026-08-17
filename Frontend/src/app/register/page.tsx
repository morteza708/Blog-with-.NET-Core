"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthForm, Field, inputClassName } from "@/components/AuthForm";
import { useAuth } from "@/components/AuthProvider";
import { ApiError } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);

    try {
      await register(
        String(form.get("email")),
        String(form.get("password")),
        String(form.get("displayName")),
      );
      router.push("/write");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "ثبت‌نام ناموفق بود.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
    <AuthForm
      title="عضویت"
      subtitle="یک نام نمایشی، ایمیل و رمز حداقل ۸ حرفی کافی است."
      submitLabel="ساخت حساب"
      error={error}
      pending={pending}
      onSubmit={onSubmit}
    >
      <Field label="نام نمایشی">
        <input
          className={inputClassName}
          name="displayName"
          required
          minLength={2}
        />
      </Field>
      <Field label="ایمیل">
        <input className={inputClassName} name="email" type="email" required />
      </Field>
      <Field label="رمز عبور">
        <input
          className={inputClassName}
          name="password"
          type="password"
          required
          minLength={8}
        />
      </Field>
    </AuthForm>
      <p className="mt-6 text-center text-sm text-mute">
        قبلاً عضو شدی؟{" "}
        <Link href="/login" className="text-gold hover:text-paper">
          ورود
        </Link>
      </p>
    </>
  );
}
