"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { cn } from "@/lib/utils";

export interface BreadcrumbStep {
  label: string;
  href?: string;
}

export interface DashboardBreadcrumbProps {
  /**
   * Optional custom breadcrumb steps.
   * If omitted, breadcrumb steps are automatically derived from the active URL pathname.
   */
  items?: BreadcrumbStep[];
  /**
   * Additional custom CSS classes.
   */
  className?: string;
}

export function DashboardBreadcrumb({
  items,
  className,
}: DashboardBreadcrumbProps) {
  const pathname = usePathname();

  // Generate breadcrumb items dynamically from the pathname if custom items are not passed
  const resolvedItems = React.useMemo<BreadcrumbStep[]>(() => {
    if (items && items.length > 0) {
      return items;
    }

    const segments = pathname.split("/").filter(Boolean);

    // If exactly on /dashboard
    if (segments.length <= 1) {
      return [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Overview" },
      ];
    }

    // Dynamic segments for nested routes like /dashboard/settings
    const generated: BreadcrumbStep[] = [];
    let accumulatedPath = "";

    segments.forEach((seg, index) => {
      accumulatedPath += `/${seg}`;
      const isLast = index === segments.length - 1;

      // Format segment label: e.g. "team-settings" -> "Team Settings"
      const formattedLabel = seg
        .split("-")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");

      generated.push({
        label: formattedLabel,
        href: isLast ? undefined : accumulatedPath,
      });
    });

    return generated;
  }, [items, pathname]);

  return (
    <Breadcrumb className={cn(className)}>
      <BreadcrumbList>
        {resolvedItems.map((step, index) => {
          const isLast = index === resolvedItems.length - 1;

          return (
            <React.Fragment key={`${step.label}-${index}`}>
              {index > 0 && (
                <BreadcrumbSeparator className="hidden md:block" />
              )}
              <BreadcrumbItem className={!isLast ? "hidden md:block" : undefined}>
                {isLast || !step.href ? (
                  <BreadcrumbPage>{step.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={step.href} />}>
                    {step.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
            </React.Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export default DashboardBreadcrumb;
