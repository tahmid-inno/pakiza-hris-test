import React from "react";
import { DollarSign, Users, CreditCard, Activity } from "lucide-react";
import { DashboardStat } from "../../types";
import { StatCard } from "./stat-card";

const STATS: DashboardStat[] = [
  {
    title: "Total Revenue",
    value: "$45,231.89",
    change: "+20.1% from last month",
    trend: "up",
    icon: DollarSign,
  },
  {
    title: "Subscriptions",
    value: "+2,350",
    change: "+180.1% from last month",
    trend: "up",
    icon: Users,
  },
  {
    title: "Sales",
    value: "+12,234",
    change: "+19% from last month",
    trend: "up",
    icon: CreditCard,
  },
  {
    title: "Active Now",
    value: "+573",
    change: "-4% from last hour",
    trend: "down",
    icon: Activity,
  },
];

export function StatsSection() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STATS.map((stat) => (
        <StatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}

export default StatsSection;
