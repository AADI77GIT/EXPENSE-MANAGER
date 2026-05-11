import Link from "next/link";
import { Suspense } from "react";

import { AuthForm } from "@/components/auth-form";

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-8">
        <h2 className="text-2xl font-semibold">Log in</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Use Google or your email and password.</p>
      </div>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
      <p className="mt-6 text-sm text-muted-foreground">
        New here?{" "}
        <Link className="font-medium text-primary hover:underline" href="/signup">
          Create an account
        </Link>
      </p>
    </div>
  );
}
