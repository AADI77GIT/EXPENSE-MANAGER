"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { INR_FORMATTER } from "@/lib/constants";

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

export function DashboardCharts({
  categories,
  dailySpending
}: {
  categories: CategorySlice[];
  dailySpending: DailyPoint[];
}) {
  const pieData = categories.filter((category) => category.spent > 0);

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Spending by category</CardTitle>
          <CardDescription>Current month only.</CardDescription>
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
                <Tooltip formatter={(value) => INR_FORMATTER.format(Number(value))} contentStyle={{ background: "#0F1115", border: "1px solid #1E293B" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No spending recorded this month.</div>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Daily spending</CardTitle>
          <CardDescription>Each bar is one day this month.</CardDescription>
        </CardHeader>
        <CardContent className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailySpending}>
              <CartesianGrid stroke="#1E293B" vertical={false} />
              <XAxis dataKey="day" stroke="#94A3B8" tickLine={false} axisLine={false} />
              <YAxis stroke="#94A3B8" tickLine={false} axisLine={false} tickFormatter={(value) => `${Number(value) / 1000}k`} />
              <Tooltip formatter={(value) => INR_FORMATTER.format(Number(value))} contentStyle={{ background: "#0F1115", border: "1px solid #1E293B" }} />
              <Bar dataKey="total" fill="#F7931A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
