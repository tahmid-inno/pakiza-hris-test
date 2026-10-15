import { siteInfo } from "@/config/site";
import React from "react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { PaginationWithParams } from "@/components/shared/PaginationWithParams";
import SearchWithDebounce from "@/components/shared/SearchWithDebounce";
import { ModalsDemo } from "./modals-demo";

const HomePage = () => {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 gap-6 bg-background text-foreground transition-colors">
      <SearchWithDebounce />
      <div className="w-full  p-4 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-lg space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-center sm:text-left">
          Pagination with Limit & Jump to Page
        </p>
        <PaginationWithParams
          totalPages={100}
          totalItems={50}
          defaultLimit={5}
          limitOptions={[5, 10, 20, 50]}
          showLimit={true}
          showJumpToPage={true}
        />
      </div>
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{siteInfo.name}</h1>
        <p className="text-sm text-muted-foreground">{siteInfo.description}</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 p-6 rounded-2xl border border-border/70 bg-card/60 backdrop-blur-md shadow-lg">
        <div className="space-y-2 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Tab Style (Default)
          </p>
          <ThemeToggle variant="tab" />
        </div>

        <div className="h-px sm:h-12 w-full sm:w-px bg-border/60" />

        <div className="space-y-2 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Dropdown Style
          </p>
          <ThemeToggle variant="dropdown" />
        </div>
      </div>

      <ModalsDemo />
    </main>
  );
};

export default HomePage;
