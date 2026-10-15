import { LucideIcon } from "lucide-react";

export interface DashboardStat {
  title: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: LucideIcon;
}

export interface RecentActivity {
  name: string;
  email: string;
  amount: string;
  status: "Completed" | "Processing" | "Failed";
}
