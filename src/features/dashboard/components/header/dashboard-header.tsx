import React from "react";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function DashboardHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Overview of your enterprise performance and account metrics.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button size="sm" className="cursor-pointer gap-1.5 shadow-xs">
          <span>Download Report</span>
          <ArrowUpRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

export default DashboardHeader;
