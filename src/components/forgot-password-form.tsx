"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { forgotPasswordSchema } from "@/lib/validations";

const fieldClass = "border-white/10 bg-white/[0.06] text-white placeholder:text-neutral-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus-visible:ring-cyan-300/80";

type Values = z.infer<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [resetUrl, setResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" }
  });

  async function onSubmit(values: Values) {
    setError(null);
    setMessage(null);
    setResetUrl(null);
    setIsSubmitting(true);

    const response = await fetch("/api/password/forgot", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not create a reset link.");
      return;
    }

    setMessage(data.message || "If an account exists, a reset link has been sent.");
    if (typeof data.resetUrl === "string") setResetUrl(data.resetUrl);
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-white" htmlFor="email">Email</Label>
        <Input className={fieldClass} id="email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email ? <p className="text-sm text-red-300">{form.formState.errors.email.message}</p> : null}
      </div>
      {error ? <p className="rounded-2xl border border-red-300/20 bg-red-500/10 p-3 text-sm text-red-200">{error}</p> : null}
      {message ? <p className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-3 text-sm text-emerald-100">{message}</p> : null}
      {resetUrl ? (
        <Link className="block rounded-2xl border border-cyan-300/20 bg-cyan-500/10 p-3 text-sm text-cyan-100 hover:text-white" href={resetUrl}>
          Open local reset link
        </Link>
      ) : null}
      <Button className="synapse-shiny-button h-12 w-full rounded-full bg-transparent text-white hover:bg-transparent" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Sending..." : "Send reset link"}
      </Button>
    </form>
  );
}
