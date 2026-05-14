"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { INR_FORMATTER } from "@/lib/constants";
import { cn } from "@/lib/utils";

type CategorySlice = {
  id: string;
  name: string;
  color: string;
  spent: number;
};

type DailyPoint = {
  day: string;
  total: number;
};

const panelCard = "synapse-panel rounded-3xl border-white/5 bg-white/[0.02] text-white shadow-[0_0_40px_-24px_rgba(139,92,246,0.45)]";

export function DashboardCharts({
  categories,
  dailySpending
}: {
  categories: CategorySlice[];
  dailySpending: DailyPoint[];
}) {
  const pieData = categories.filter((category) => category.spent > 0);

  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <Card className={cn(panelCard)}>
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">Spending by category</CardTitle>
          <CardDescription className="text-neutral-400">Current month only.</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          {pieData.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="spent" nameKey="name" innerRadius={70} outerRadius={105} paddingAngle={2}>
                  {pieData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => INR_FORMATTER.format(Number(value))}
                  contentStyle={{
                    background: "rgba(8,8,8,0.92)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "12px",
                    backdropFilter: "blur(12px)"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-neutral-400">No spending recorded this month.</div>
          )}
        </CardContent>
      </Card>
      <Card className={cn(panelCard)}>
        <CardHeader>
          <CardTitle className="font-serif text-2xl tracking-[-0.02em] text-white">Daily spending</CardTitle>
          <CardDescription className="text-neutral-400">Each bar is one day this month.</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailySpending}>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis dataKey="day" stroke="#94A3B8" tickLine={false} axisLine={false} />
              <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
              <Tooltip
                formatter={(value) => INR_FORMATTER.format(Number(value))}
                contentStyle={{
                  background: "rgba(8,8,8,0.92)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "12px",
                  backdropFilter: "blur(12px)"
                }}
              />
              <Bar dataKey="total" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
