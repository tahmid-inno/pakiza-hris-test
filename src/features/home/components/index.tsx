import { siteInfo } from "@/config/site";
import { PushNotificationManager } from "@/components/pwa/PushNotificationManager";
import { InstallPrompt } from "@/components/pwa/InstallPrompt";
import {
  Sparkles,
  Smartphone,
  Layers,
  ShieldCheck,
  Radio,
  Wifi,
  ArrowUpRight,
} from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-linear-to-b from-background via-background/95 to-muted/20 text-foreground py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header Hero Section */}
        <section className="text-center space-y-4 pt-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border border-primary/20 bg-primary/5 text-primary shadow-xs">
            <Sparkles className="size-3.5 animate-pulse" />
            <span>Progressive Web App Ready</span>
            <span className="text-muted-foreground">•</span>
            <span className="text-xs opacity-80">Next.js 16 + React 19</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground via-foreground/90 to-muted-foreground">
            {siteInfo.name} Template
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-muted-foreground leading-relaxed">
            Production-grade industry template equipped with Next.js App Router
            PWA capabilities, offline caching, Web Push notifications, and
            native installation support.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/manifest.webmanifest"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg border border-border/60 hover:border-border transition-colors bg-card/40"
            >
              View manifest.webmanifest
              <ArrowUpRight className="size-3" />
            </Link>
            <Link
              href="/sw.js"
              target="_blank"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground px-3 py-1.5 rounded-lg border border-border/60 hover:border-border transition-colors bg-card/40"
            >
              View Service Worker
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </section>

        {/* PWA Feature Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm space-y-1.5">
            <div className="flex items-center gap-2 text-primary font-medium text-sm">
              <Smartphone className="size-4" />
              <span>Native Install</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Add to Home Screen support for iOS Safari, Android Chrome, and
              Desktop browsers.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm space-y-1.5">
            <div className="flex items-center gap-2 text-primary font-medium text-sm">
              <Radio className="size-4" />
              <span>Web Push</span>
            </div>
            <p className="text-xs text-muted-foreground">
              VAPID-authenticated background push notifications via Server
              Actions & Web Push API.
            </p>
          </div>

          <div className="p-4 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm space-y-1.5">
            <div className="flex items-center gap-2 text-primary font-medium text-sm">
              <Wifi className="size-4" />
              <span>Offline Ready</span>
            </div>
            <p className="text-xs text-muted-foreground">
              Lifecycle-managed Service Worker pre-caching core assets with
              automatic cache invalidation.
            </p>
          </div>
        </div>

        {/* Interactive PWA Controls */}
        <section className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-foreground/90">
            <Layers className="size-4 text-primary" />
            <span>Interactive PWA Management</span>
          </div>

          {/* 1. Install Prompt Card */}
          <InstallPrompt />

          {/* 2. Web Push Notifications Manager */}
          <PushNotificationManager />
        </section>

        {/* Developer Testing Guide */}
        <section className="rounded-2xl border border-border/50 bg-muted/20 p-6 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" />
            <span>How to Test Locally</span>
          </div>
          <ul className="text-xs text-muted-foreground space-y-2 list-disc list-inside">
            <li>
              <strong>Desktop Chrome / Edge:</strong> Open DevTools →{" "}
              <em>Application</em> tab → Check <em>Manifest</em> and{" "}
              <em>Service Workers</em>. Click the install icon in the URL bar.
            </li>
            <li>
              <strong>Testing HTTPS (Required for mobile/iOS):</strong> Run{" "}
              <code className="bg-muted px-1.5 py-0.5 rounded text-foreground font-mono">
                bun run dev --experimental-https
              </code>{" "}
              or test over localhost.
            </li>
            <li>
              <strong>Push Notifications:</strong> Click{" "}
              <em>Enable Notifications</em>, grant browser permission, and click{" "}
              <em>Send Test</em>.
            </li>
          </ul>
        </section>
      </div>
    </main>
  );
}
