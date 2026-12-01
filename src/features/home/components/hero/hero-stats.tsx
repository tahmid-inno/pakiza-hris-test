import type { HeroStat } from "../../types/hero.types";

const HERO_STATS: readonly HeroStat[] = [
  { value: "4,500+", label: "Employees" },
  { value: "98%", label: "Uptime" },
  { value: "12", label: "Countries" },
];

const HeroStats = () => {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-8 sm:gap-10">
      {HERO_STATS.map((stat) => (
        <div key={stat.label} className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-primary sm:text-2xl">
            {stat.value}
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-widest text-muted-foreground sm:text-xs">
            {stat.label}
          </span>
        </div>
      ))}
    </div>
  );
};

export default HeroStats;
