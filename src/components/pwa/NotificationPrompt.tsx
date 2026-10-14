"use client";

import { useState, useEffect } from "react";
import { siteInfo } from "@/config/site";
import { subscribeToPush, isPushSupported as checkIsPushSupported } from "@/lib/pwa-utils";
import { Button } from "@/components/ui/button";
import { BellRing, Loader2 } from "lucide-react";

const STORAGE_KEY = "pwa_notification_prompt_choice";

export function NotificationPrompt() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Only proceed if push is supported and Notification API is in the default state
    if (!checkIsPushSupported()) return;
    if (typeof window === "undefined") return;

    // Check if user has already made a choice
    const savedChoice = localStorage.getItem(STORAGE_KEY);
    if (savedChoice) return;

    // Check if browser permission is already granted or denied
    if ("Notification" in window && Notification.permission !== "default") {
      return;
    }

    // Smooth delay before showing popup
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 1200);

    // Dev helper for quick testing in browser console
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __resetNotificationPrompt?: () => void }).__resetNotificationPrompt = () => {
        localStorage.removeItem(STORAGE_KEY);
        setIsOpen(true);
      };
    }

    return () => clearTimeout(timer);
  }, []);

  async function handleAccept() {
    setLoading(true);
    try {
      const res = await subscribeToPush();
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, res.success ? "accepted" : "dismissed");
        window.dispatchEvent(new Event("pwa_notification_choice_saved"));
      }
      setIsOpen(false);
    } catch (err) {
      console.error("[PWA Notification Prompt] Error subscribing:", err);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_KEY, "dismissed");
        window.dispatchEvent(new Event("pwa_notification_choice_saved"));
      }
      setIsOpen(false);
    } finally {
      setLoading(false);
    }
  }

  function handleDecline() {
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, "dismissed");
      window.dispatchEvent(new Event("pwa_notification_choice_saved"));
    }
    setIsOpen(false);
  }

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Notification Permission"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-md animate-in fade-in slide-in-from-top-6 duration-300"
    >
      <div className="relative rounded-2xl border border-border/80 bg-background/95 backdrop-blur-xl p-4 sm:p-5 shadow-2xl shadow-primary/5 transition-all">
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            <BellRing className="size-5 animate-bounce" />
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              Turn on Notifications
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Stay updated with real-time alerts, updates, and key notifications from{" "}
              <span className="font-medium text-foreground">{siteInfo.name}</span>.
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-2 pt-4 mt-1 border-t border-border/40">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDecline}
            disabled={loading}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Not now
          </Button>
          <Button
            size="sm"
            onClick={handleAccept}
            disabled={loading}
            className="gap-2 text-xs font-medium"
          >
            {loading ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <BellRing className="size-3.5" />
            )}
            Enable Notifications
          </Button>
        </div>
      </div>
    </aside>
  );
}
