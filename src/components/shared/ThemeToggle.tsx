"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { Sun, Moon, Monitor, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ThemeToggleProps {
  /**
   * The visual presentation style of the theme switcher:
   * - "tab": Segmented tabs control displaying Light, Dark, System side-by-side (default).
   * - "dropdown": Icon trigger button opening a dropdown menu with Light, Dark, System choices.
   */
  variant?: "tab" | "dropdown";
  className?: string;
}

export function ThemeToggle({
  variant = "tab",
  className,
}: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Avoid hydration mismatch by rendering a consistent placeholder state prior to mount
  if (!mounted) {
    if (variant === "dropdown") {
      return (
        <Button
          variant="outline"
          size="icon"
          disabled
          aria-label="Toggle theme"
          className={cn("opacity-60", className)}
        >
          <Sun className="size-4" />
        </Button>
      );
    }

    return (
      <div
        className={cn(
          "inline-flex h-9 w-[220px] items-center justify-center rounded-lg bg-muted p-1 opacity-60",
          className
        )}
      >
        <span className="text-xs text-muted-foreground">Loading theme...</span>
      </div>
    );
  }

  if (variant === "dropdown") {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Toggle theme"
              className={cn("relative cursor-pointer", className)}
            >
              <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-36">
          <DropdownMenuItem
            onClick={() => setTheme("light")}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Sun className="size-4" />
              Light
            </span>
            {theme === "light" && <Check className="size-3.5 text-primary" />}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTheme("dark")}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Moon className="size-4" />
              Dark
            </span>
            {theme === "dark" && <Check className="size-3.5 text-primary" />}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTheme("system")}
            className="flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Monitor className="size-4" />
              System
            </span>
            {theme === "system" && <Check className="size-3.5 text-primary" />}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Default: "tab" style
  return (
    <Tabs
      value={theme || "system"}
      onValueChange={(val) => setTheme(val)}
      className={cn("w-fit", className)}
    >
      <TabsList className="grid grid-cols-3 h-9 p-1 bg-muted">
        <TabsTrigger
          value="light"
          aria-label="Light mode"
          className="flex items-center gap-1.5 px-3 py-1 text-xs cursor-pointer font-medium"
        >
          <Sun className="size-3.5" />
          <span>Light</span>
        </TabsTrigger>
        <TabsTrigger
          value="dark"
          aria-label="Dark mode"
          className="flex items-center gap-1.5 px-3 py-1 text-xs cursor-pointer font-medium"
        >
          <Moon className="size-3.5" />
          <span>Dark</span>
        </TabsTrigger>
        <TabsTrigger
          value="system"
          aria-label="System theme"
          className="flex items-center gap-1.5 px-3 py-1 text-xs cursor-pointer font-medium"
        >
          <Monitor className="size-3.5" />
          <span>System</span>
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
