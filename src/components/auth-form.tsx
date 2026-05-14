"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signupSchema } from "@/lib/validations";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(1, "Enter your password.")
});

type AuthFormProps = {
  mode: "login" | "signup";
  googleEnabled: boolean;
};

type FormValues = z.infer<typeof signupSchema>;

const fieldClass = "border-white/10 bg-white/[0.06] text-white placeholder:text-neutral-600 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] focus-visible:ring-cyan-300/80";
const passwordFieldClass = `${fieldClass} pr-12`;

export function AuthForm({ mode, googleEnabled }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const schema = mode === "signup" ? signupSchema : loginSchema;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: ""
    }
  });

  async function onSubmit(values: FormValues) {
    setError(null);
    setIsSubmitting(true);

    if (mode === "signup") {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values)
      });

      if (!response.ok) {
        const data = await response.json();
        setError(typeof data.error === "string" ? data.error : "Check the form and try again.");
        setIsSubmitting(false);
        return;
      }
    }

    const result = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
      callbackUrl: searchParams.get("callbackUrl") || "/dashboard"
    });

    setIsSubmitting(false);

    if (result?.error) {
      setError("Email or password is incorrect.");
      return;
    }

    router.push(result?.url || "/dashboard");
    router.refresh();
  }

  return (
    <form className="space-y-5" onSubmit={form.handleSubmit(onSubmit)}>
      {mode === "signup" ? (
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-white" htmlFor="name">Name</Label>
          <Input className={fieldClass} id="name" autoComplete="name" {...form.register("name")} />
          {form.formState.errors.name ? <p className="text-sm text-red-300">{form.formState.errors.name.message}</p> : null}
        </div>
      ) : null}
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-white" htmlFor="email">Email</Label>
        <Input className={fieldClass} id="email" type="email" autoComplete="email" {...form.register("email")} />
        {form.formState.errors.email ? <p className="text-sm text-red-300">{form.formState.errors.email.message}</p> : null}
      </div>
      <div className="space-y-2">
        <Label className="text-sm font-semibold text-white" htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            className={passwordFieldClass}
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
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
        {mode === "login" ? (
          <div className="flex justify-end">
            <Link className="text-sm font-semibold text-cyan-200 hover:text-white" href="/forgot-password">
              Forgot password?
            </Link>
          </div>
        ) : null}
      </div>
      {error ? <p className="rounded-2xl border border-red-300/20 bg-red-500/10 p-3 text-sm text-red-200">{error}</p> : null}
      <Button className="synapse-shiny-button h-12 w-full rounded-full bg-transparent text-white hover:bg-transparent" disabled={isSubmitting} type="submit">
        {isSubmitting ? "Working..." : mode === "signup" ? "Create account" : "Log in"}
      </Button>
      <Button
        className="h-12 w-full rounded-full border-white/10 bg-white/[0.03] text-white hover:border-cyan-300/50 hover:bg-white/[0.06] hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-40"
        disabled={!googleEnabled}
        type="button"
        variant="outline"
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
      >
        {mode === "signup" ? "Sign up with Google" : "Continue with Google"}
      </Button>
      {!googleEnabled ? (
        <p className="text-center text-xs text-neutral-500">
          Add <span className="font-mono">GOOGLE_CLIENT_ID</span> and <span className="font-mono">GOOGLE_CLIENT_SECRET</span> in{" "}
          <span className="font-mono">.env</span> (and Vercel) to enable Google sign-in / sign-up.
        </p>
      ) : null}
    </form>
  );
}

