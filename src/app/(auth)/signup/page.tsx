import Link from "next/link";
import { Suspense } from "react";

import { AuthForm } from "@/components/auth-form";

export default function SignupPage() {
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold">Create account</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Start with default categories, then add your own.</p>
      </div>
      <Suspense>
        <AuthForm mode="signup" />
      </Suspense>
      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link className="font-medium text-primary hover:underline" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}
