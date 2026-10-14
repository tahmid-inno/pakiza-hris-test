import React from "react";

interface DemoCardProps {
  title: string;
  description: string;
  badge?: string;
  icon?: React.ReactNode;
}

export const DemoCard = ({ title, description, badge, icon }: DemoCardProps) => {
  return (
    <div className="rounded-2xl border border-border/50 bg-card/60 p-5 shadow-xs transition-all hover:border-primary/40 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {icon && <div className="text-primary">{icon}</div>}
          <h3 className="font-semibold text-sm text-foreground">{title}</h3>
        </div>
        {badge && (
          <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {badge}
          </span>
        )}
      </div>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </div>
  );
};
