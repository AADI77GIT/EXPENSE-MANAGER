import Link from "next/link";
import { Suspense } from "react";

import { AuthForm } from "@/components/auth-form";
import { isGoogleAuthConfigured } from "@/lib/auth-config";

export default function SignupPage() {
  const googleEnabled = isGoogleAuthConfigured();
  return (
    <div>
      <div className="mb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-200/80">Create workspace</p>
        <h2 className="mt-3 font-serif text-5xl font-normal leading-none tracking-[-0.04em] text-white">Create account</h2>
        <p className="mt-4 text-sm leading-6 text-neutral-400">Start with default categories, then add your own.</p>
      </div>
      <Suspense>
        <AuthForm googleEnabled={googleEnabled} mode="signup" />
      </Suspense>
      <p className="mt-6 text-sm text-neutral-400">
        Already have an account?{" "}
        <Link className="font-semibold text-cyan-200 hover:text-white" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}
