import React from "react";
import { DashboardHeader } from "./header/dashboard-header";
import { StatsSection } from "./stats/stats-section";
import { AnalyticsSection } from "./analytics/analytics-section";
import { RecentActivitySection } from "./recent-activity/recent-activity-section";

export function Dashboard() {
  return (
    <div className="flex flex-col gap-6 min-h-[5000px]">
      <DashboardHeader />
      <StatsSection />
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        <AnalyticsSection />
        <RecentActivitySection />
      </div>
    </div>
  );
}

export default Dashboard;
