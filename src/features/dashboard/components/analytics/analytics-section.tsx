import React from "react";

export function AnalyticsSection() {
  return (
    <div className="md:col-span-1 lg:col-span-4 p-6 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-xs flex flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Analytics Overview
        </h2>
        <p className="text-xs text-muted-foreground">
          Monthly enterprise activity and platform engagements.
        </p>
      </div>
      <div className="flex-1 min-h-64 flex items-center justify-center rounded-xl border border-dashed border-border/70 bg-muted/20 p-8 text-center text-sm text-muted-foreground">
        Interactive metrics charts and reporting widgets will render here.
      </div>
    </div>
  );
}

export default AnalyticsSection;
