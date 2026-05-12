"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema } from "@/lib/validations";

const fieldClass = "border-white/10 bg-white/[0.06] pr-12 text-white placeholder:text-neutral-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus-visible:ring-cyan-300/80";

type Values = z.infer<typeof resetPasswordSchema>;

export function ResetPasswordForm({ email, token }: { email: string; token: string }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<Values>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { email, token, password: "" }
  });

  async function onSubmit(values: Values) {
    setError(null);
    setSuccess(false);
    setIsSubmitting(true);

    const response = await fetch("/api/password/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values)
    });

    const data = await response.json();
    setIsSubmitting(false);

    if (!response.ok) {
      setError(typeof data.error === "string" ? data.error : "Could not reset password.");
      return;
    }

    setSuccess(true);
    window.setTimeout(() => router.push("/login"), 1200);
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      <input type="hidden" {...form.register("email")} />
      <input type="hidden" {...form.register("token")} />
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-white" htmlFor="password">New password</Label>
        <div className="relative">
          <Input
            className={fieldClass}
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            {...form.register("password")}
          />
          <button
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-neutral-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            type="button"
            onClick={() => setShowPassword((value) => !value)}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {form.formState.errors.password ? <p className="text-sm text-red-300">{form.formState.errors.password.message}</p> : null}
      </div>
      {error ? <p className="rounded-2xl border border-red-300/20 bg-red-500/10 p-3 text-sm text-red-200">{error}</p> : null}
      {success ? <p className="rounded-2xl border border-emerald-300/20 bg-emerald-500/10 p-3 text-sm text-emerald-100">Password updated. Sending you to login.</p> : null}
      <Button className="synapse-shiny-button h-12 w-full rounded-full bg-transparent text-white hover:bg-transparent" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : "Set new password"}
      </Button>
      <Link className="block text-center text-sm font-semibold text-cyan-200 hover:text-white" href="/login">
        Back to login
      </Link>
    </form>
  );
}
