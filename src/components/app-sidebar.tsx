"use client";

import * as React from "react";

import Link from "next/link";
import Image from "next/image";
import { siteInfo } from "@/config/site";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  LayoutDashboardIcon,
  TerminalSquareIcon,
  BotIcon,
  BookOpenIcon,
  Settings2Icon,
  PieChartIcon,
  Server,
  Table2,
  Album,
} from "lucide-react";

// Navigation data showcasing both direct links and dropdown menus
const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Overview",
      url: "/dashboard",
      icon: <LayoutDashboardIcon />,
    },
    {
      title: "SSR",
      url: "/dashboard/ssr",
      icon: <Server />,
    },
    {
      title: "Tanstack Virtual",
      url: "/dashboard/tanstack-virtual",
      icon: <Table2 />,
    },
    {
      title: "Album",
      url: "/dashboard/album",
      icon: <Album />,
    },
    {
      title: "Analytics",
      url: "/dashboard/analytics",
      icon: <PieChartIcon />,
    },
    {
      title: "Playground",
      url: "#",
      icon: <TerminalSquareIcon />,
      items: [
        {
          title: "History",
          url: "/dashboard/playground/history",
        },
        {
          title: "Starred",
          url: "/dashboard/playground/starred",
        },
        {
          title: "Settings",
          url: "/dashboard/playground/settings",
        },
      ],
    },
    {
      title: "Models",
      url: "#",
      icon: <BotIcon />,
      items: [
        {
          title: "Genesis",
          url: "/dashboard/models/genesis",
        },
        {
          title: "Explorer",
          url: "/dashboard/models/explorer",
        },
        {
          title: "Quantum",
          url: "/dashboard/models/quantum",
        },
      ],
    },
    {
      title: "Documentation",
      url: "#",
      icon: <BookOpenIcon />,
      items: [
        {
          title: "Introduction",
          url: "/dashboard/docs/intro",
        },
        {
          title: "Get Started",
          url: "/dashboard/docs/get-started",
        },
        {
          title: "Tutorials",
          url: "/dashboard/docs/tutorials",
        },
        {
          title: "Changelog",
          url: "/dashboard/docs/changelog",
        },
      ],
    },
    {
      title: "Settings",
      url: "#",
      icon: <Settings2Icon />,
      items: [
        {
          title: "General",
          url: "/dashboard/settings/general",
        },
        {
          title: "Team",
          url: "/dashboard/settings/team",
        },
        {
          title: "Billing",
          url: "/dashboard/settings/billing",
        },
        {
          title: "Limits",
          url: "/dashboard/settings/limits",
        },
      ],
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <SidebarMenuButton
              size="lg"
              render={<Link href="/dashboard" />}
              className="hover:bg-sidebar-accent hover:text-sidebar-accent-foreground cursor-pointer group-data-[collapsible=icon]:p-0! group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:h-8! group-data-[collapsible=icon]:justify-center"
            >
              {/* Collapsed icon mode: Show Favicon */}
              <div className="hidden group-data-[collapsible=icon]:flex aspect-square size-7 items-center justify-center rounded-lg overflow-hidden shrink-0">
                <Image
                  src={siteInfo.icon || "/favicon.ico"}
                  alt={siteInfo.name}
                  width={28}
                  height={28}
                  className="size-full object-contain"
                  unoptimized
                  priority
                />
              </div>

              {/* Expanded mode: Show Logo on large devices, Favicon on small devices */}
              <div className="flex items-center gap-2 group-data-[collapsible=icon]:hidden w-full min-w-0">
                {/* Large screens (>= md): Brand Logo */}
                <div className="hidden md:flex aspect-square size-8 items-center justify-center rounded-lg overflow-hidden shrink-0">
                  <Image
                    src={siteInfo.logo}
                    alt={siteInfo.name}
                    width={32}
                    height={32}
                    className="size-full object-contain"
                    priority
                  />
                </div>

                {/* Small screens (< md): Favicon */}
                <div className="flex md:hidden aspect-square size-8 items-center justify-center rounded-lg overflow-hidden shrink-0">
                  <Image
                    src={siteInfo.icon || "/favicon.ico"}
                    alt={siteInfo.name}
                    width={32}
                    height={32}
                    className="size-full object-contain"
                    unoptimized
                    priority
                  />
                </div>

                <div className="grid flex-1 text-left text-sm leading-tight min-w-0">
                  <span className="truncate font-semibold tracking-tight text-foreground">
                    {siteInfo.name}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    Dashboard
                  </span>
                </div>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

export default AppSidebar;
