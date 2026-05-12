import { ResetPasswordForm } from "@/components/reset-password-form";

export default function ResetPasswordPage({
  searchParams
}: {
  searchParams: { email?: string; token?: string };
}) {
  const email = searchParams.email || "";
  const token = searchParams.token || "";

  return (
    <div>
      <div className="mb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-violet-200/80">New credential</p>
        <h2 className="mt-3 font-serif text-5xl font-normal leading-none tracking-[-0.04em] text-white">New password</h2>
        <p className="mt-4 text-sm leading-6 text-neutral-400">Create a new password for your account.</p>
      </div>
      {email && token ? (
        <ResetPasswordForm email={email} token={token} />
      ) : (
        <p className="rounded-2xl border border-red-300/20 bg-red-500/10 p-3 text-sm text-red-200">This reset link is missing required information.</p>
      )}
    </div>
  );
}
