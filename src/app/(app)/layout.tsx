import { redirect } from "next/navigation";

import { SynapseAppShell } from "@/components/synapse/synapse-app-shell";
import { getCurrentUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <SynapseAppShell email={user.email}>
      <section className="min-w-0">{children}</section>
    </SynapseAppShell>
  );
}
