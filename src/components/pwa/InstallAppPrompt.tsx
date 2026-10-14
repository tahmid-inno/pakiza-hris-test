"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { siteInfo } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Download, Smartphone, Share, PlusSquare } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

const INSTALL_STORAGE_KEY = "pwa_install_prompt_choice";
const NOTIF_STORAGE_KEY = "pwa_notification_prompt_choice";

function getIsMobileSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return /android|iphone|ipad|ipod|mobile/i.test(window.navigator.userAgent.toLowerCase());
}

function getIsIOSSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
}

export function InstallAppPrompt() {
  const isMobile = useSyncExternalStore(() => () => {}, getIsMobileSnapshot, () => false);
  const isIOS = useSyncExternalStore(() => () => {}, getIsIOSSnapshot, () => false);

  const [isOpen, setIsOpen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const checkAndShow = useCallback(() => {
    if (typeof window === "undefined") return;

    // 1. Don't show if already installed / standalone
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      // @ts-expect-error - iOS Safari legacy standalone property
      window.navigator.standalone === true;

    if (isStandalone) return;

    // 2. Don't show if user already made an install choice
    const installChoice = localStorage.getItem(INSTALL_STORAGE_KEY);
    if (installChoice) return;

    // 3. First check if notification permission choice exists in localStorage
    const notifChoice = localStorage.getItem(NOTIF_STORAGE_KEY);
    if (!notifChoice) {
      // Must wait for notification prompt choice first
      return;
    }

    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Listen for browser install prompt event
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      localStorage.setItem(INSTALL_STORAGE_KEY, "accepted");
      setIsOpen(false);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleAppInstalled);

    // Initial check on mount with a smooth delay (asynchronous)
    const initialTimer = setTimeout(() => {
      checkAndShow();
    }, 1200);

    // Listen for notification prompt resolution event
    const handleNotifSaved = () => {
      // Notification modal just finished; queue install modal smoothly
      setTimeout(() => {
        checkAndShow();
      }, 800);
    };

    window.addEventListener("pwa_notification_choice_saved", handleNotifSaved);

    // Dev testing helper
    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __resetInstallPrompt?: () => void }).__resetInstallPrompt = () => {
        localStorage.removeItem(INSTALL_STORAGE_KEY);
        setIsOpen(true);
      };
    }

    return () => {
      clearTimeout(initialTimer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleAppInstalled);
      window.removeEventListener("pwa_notification_choice_saved", handleNotifSaved);
    };
  }, [checkAndShow]);

  async function handleInstall() {
    if (isIOS) {
      // On iOS Safari, beforeinstallprompt is not supported; display short guide
      setShowIOSGuide(true);
      return;
    }

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (typeof window !== "undefined") {
          localStorage.setItem(INSTALL_STORAGE_KEY, choice.outcome);
        }
      } catch (err) {
        console.error("[PWA Install Prompt] Error invoking prompt:", err);
      } finally {
        setDeferredPrompt(null);
        setIsOpen(false);
      }
    } else {
      // Fallback for browsers that don't trigger beforeinstallprompt
      if (typeof window !== "undefined") {
        localStorage.setItem(INSTALL_STORAGE_KEY, "accepted");
      }
      setIsOpen(false);
    }
  }

  function handleIOSGuideDone() {
    if (typeof window !== "undefined") {
      localStorage.setItem(INSTALL_STORAGE_KEY, "accepted");
    }
    setIsOpen(false);
  }

  function handleDecline() {
    if (typeof window !== "undefined") {
      localStorage.setItem(INSTALL_STORAGE_KEY, "dismissed");
    }
    setIsOpen(false);
  }

  if (!isOpen) return null;

  return (
    <aside
      aria-label="Install App"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100vw-2rem)] max-w-md animate-in fade-in slide-in-from-top-6 duration-300"
    >
      <div className="relative rounded-2xl border border-border/80 bg-background/95 backdrop-blur-xl p-4 sm:p-5 shadow-2xl shadow-primary/5 transition-all">
        <div className="flex items-start gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/20">
            {isMobile ? (
              <Smartphone className="size-5 animate-pulse" />
            ) : (
              <Download className="size-5 animate-pulse" />
            )}
          </div>

          <div className="space-y-1">
            <h3 className="text-sm font-semibold tracking-tight text-foreground">
              {isMobile ? "Add to Home Screen" : "Install Application"}
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              {isMobile
                ? `Add ${siteInfo.name} to your home screen for quick access, offline capabilities, and a native app experience.`
                : `Install ${siteInfo.name} on your device for instant launch and offline access.`}
            </p>
          </div>
        </div>

        {/* iOS Step Guide */}
        {showIOSGuide && (
          <div className="mt-3.5 rounded-xl bg-muted/60 p-3.5 border border-border/50 text-xs text-muted-foreground space-y-2 animate-in fade-in duration-200">
            <p className="font-medium text-foreground flex items-center gap-1.5">
              <Share className="size-3.5 text-primary" />
              How to add on iOS Safari:
            </p>
            <ol className="list-decimal list-inside space-y-1 pl-1 text-[11px]">
              <li>
                Tap the <strong className="text-foreground">Share</strong> icon (
                <span className="font-semibold text-foreground">⎋</span>) in Safari&apos;s toolbar.
              </li>
              <li>
                Scroll down and select{" "}
                <strong className="text-foreground inline-flex items-center gap-1">
                  Add to Home Screen <PlusSquare className="size-3 inline" />
                </strong>
                .
              </li>
              <li>
                Tap <strong className="text-foreground">Add</strong> in the top-right corner.
              </li>
            </ol>
          </div>
        )}

        {/* Action Buttons (Strictly No Custom X Button) */}
        <div className="flex items-center justify-end gap-2 pt-4 mt-1 border-t border-border/40">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDecline}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Not now
          </Button>

          {showIOSGuide ? (
            <Button
              size="sm"
              onClick={handleIOSGuideDone}
              className="gap-2 text-xs font-medium"
            >
              Got it
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleInstall}
              className="gap-2 text-xs font-medium"
            >
              {isMobile ? (
                <>
                  <Smartphone className="size-3.5" />
                  Add to Home Screen
                </>
              ) : (
                <>
                  <Download className="size-3.5" />
                  Install App
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </aside>
  );
}
