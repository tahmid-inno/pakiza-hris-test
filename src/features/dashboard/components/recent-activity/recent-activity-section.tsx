import React from "react";
import { RecentActivity } from "../../types";

const RECENT_ACTIVITIES: RecentActivity[] = [
  {
    name: "Olivia Martin",
    email: "olivia.martin@email.com",
    amount: "+$1,999.00",
    status: "Completed",
  },
  {
    name: "Jackson Lee",
    email: "jackson.lee@email.com",
    amount: "+$39.00",
    status: "Completed",
  },
  {
    name: "Isabella Nguyen",
    email: "isabella.nguyen@email.com",
    amount: "+$299.00",
    status: "Processing",
  },
  {
    name: "William Kim",
    email: "will@email.com",
    amount: "+$99.00",
    status: "Completed",
  },
  {
    name: "Sofia Davis",
    email: "sofia.davis@email.com",
    amount: "+$39.00",
    status: "Completed",
  },
];

export function RecentActivitySection() {
  return (
    <div className="md:col-span-1 lg:col-span-3 p-6 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-xs flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Recent Activity
        </h2>
        <p className="text-xs text-muted-foreground">
          Latest transactions across your subscriptions.
        </p>
      </div>
      <div className="space-y-4">
        {RECENT_ACTIVITIES.map((activity) => (
          <div
            key={activity.email}
            className="flex items-center justify-between gap-4 text-sm"
          >
            <div className="min-w-0">
              <p className="font-medium text-foreground truncate">
                {activity.name}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {activity.email}
              </p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-semibold text-foreground">
                {activity.amount}
              </p>
              <p className="text-xs text-muted-foreground">
                {activity.status}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentActivitySection;
