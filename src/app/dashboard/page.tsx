import React from "react";
import type { Metadata } from "next";
import Dashboard from "@/features/dashboard/components";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "User dashboard and account control center.",
  alternates: {
    canonical: "/dashboard",
  },
};

export default function DashboardPage() {
  return <Dashboard />;
}
