import { redirect } from "next/navigation";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-3xl font-semibold tracking-normal">Settings</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">Account details for the signed-in user.</p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>Your expenses, categories, and budgets are tied to this account.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 text-sm">
          <div className="rounded-md border border-border bg-background p-3">
            <span className="text-muted-foreground">Name</span>
            <p className="mt-1 font-medium">{user.name || "Not set"}</p>
          </div>
          <div className="rounded-md border border-border bg-background p-3">
            <span className="text-muted-foreground">Email</span>
            <p className="mt-1 font-medium">{user.email}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
