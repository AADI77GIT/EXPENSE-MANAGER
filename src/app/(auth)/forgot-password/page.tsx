import Link from "next/link";

import { ForgotPasswordForm } from "@/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <div>
      <div className="mb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-cyan-200/80">Password recovery</p>
        <h2 className="mt-3 font-serif text-5xl font-normal leading-none tracking-[-0.04em] text-white">Reset access</h2>
        <p className="mt-4 text-sm leading-6 text-neutral-400">Enter your email and we will send a secure reset link.</p>
      </div>
      <ForgotPasswordForm />
      <p className="mt-6 text-sm text-neutral-400">
        Remembered it?{" "}
        <Link className="font-semibold text-cyan-200 hover:text-white" href="/login">
          Log in
        </Link>
      </p>
    </div>
  );
}
