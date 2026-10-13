"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Download, Smartphone, Share, PlusSquare, CheckCircle } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function subscribeStandalone(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(display-mode: standalone)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getStandaloneSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // @ts-expect-error - iOS Safari legacy standalone property
    window.navigator.standalone === true
  );
}

function getIsIOSSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());
}

export function InstallPrompt() {
  const isStandalone = useSyncExternalStore(subscribeStandalone, getStandaloneSnapshot, () => false);
  const isIOS = useSyncExternalStore(() => () => {}, getIsIOSSnapshot, () => false);

  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isStandalone || installed) {
    return (
      <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 shadow-lg flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-500">
            <CheckCircle className="size-5" />
          </div>
          <div>
            <h4 className="font-medium text-sm">App Installed</h4>
            <p className="text-xs text-muted-foreground">Running as a standalone native Progressive Web App.</p>
          </div>
        </div>
        <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
          Installed
        </span>
      </div>
    );
  }

  async function handleInstallClick() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  }

  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-6 shadow-xl space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-border/40">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Smartphone className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold text-base tracking-tight">Install Progressive Web App</h3>
            <p className="text-xs text-muted-foreground">Install to your home screen for quick access and offline use</p>
          </div>
        </div>

        {deferredPrompt && (
          <Button onClick={handleInstallClick} size="sm" className="gap-2">
            <Download className="size-4" />
            Install
          </Button>
        )}
      </div>

      {isIOS ? (
        <div className="rounded-xl bg-muted/50 p-4 border border-border/40 text-xs text-muted-foreground space-y-2">
          <p className="font-medium text-foreground flex items-center gap-1.5">
            <Share className="size-4 text-primary" />
            How to install on iOS Safari:
          </p>
          <ol className="list-decimal list-inside space-y-1 pl-1">
            <li>
              Tap the <strong>Share</strong> button (
              <span className="font-semibold text-foreground">⎋</span>) in Safari&apos;s toolbar.
            </li>
            <li>
              Scroll down and tap{" "}
              <strong className="text-foreground inline-flex items-center gap-1">
                Add to Home Screen <PlusSquare className="size-3 inline" />
              </strong>
              .
            </li>
            <li>Tap <strong>Add</strong> in the top-right corner to finish.</li>
          </ol>
        </div>
      ) : !deferredPrompt ? (
        <p className="text-xs text-muted-foreground">
          To install on Desktop Chrome or Edge, click the install icon in your browser address bar (top right).
        </p>
      ) : null}
    </div>
  );
}
