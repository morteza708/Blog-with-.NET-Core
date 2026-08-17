"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthForm, Field, inputClassName } from "@/components/AuthForm";
import { useAuth } from "@/components/AuthProvider";
import { ApiError } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);

    try {
      await login(String(form.get("email")), String(form.get("password")));
      router.push("/write");
      router.refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "ورود ناموفق بود.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
    <AuthForm
      title="ورود"
      subtitle="با همان اکانتی که در Swagger ساختی، یا از صفحهٔ عضویت یکی جدید بساز."
      submitLabel="ورود"
      error={error}
      pending={pending}
      onSubmit={onSubmit}
    >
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
        حساب نداری؟{" "}
        <Link href="/register" className="text-gold hover:text-paper">
          عضویت
        </Link>
      </p>
    </>
  );
}
