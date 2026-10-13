"use client";

import { useState, useEffect, useSyncExternalStore } from "react";
import { subscribeUser, unsubscribeUser, sendNotification } from "@/app/actions";
import { urlBase64ToUint8Array } from "@/lib/pwa-utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BellRing, BellOff, Send, Loader2, CheckCircle2, AlertCircle } from "lucide-react";

function getIsPushSupportedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return "serviceWorker" in navigator && "PushManager" in window;
}

export function PushNotificationManager() {
  const isSupported = useSyncExternalStore(
    () => () => {},
    getIsPushSupportedSnapshot,
    () => false
  );

  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    let mounted = true;

    async function initServiceWorker() {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        const sub = await registration.pushManager.getSubscription();
        if (mounted) {
          setSubscription(sub);
        }
      } catch (err) {
        console.error("[PWA] Service worker registration error:", err);
      }
    }

    void initServiceWorker();

    return () => {
      mounted = false;
    };
  }, [isSupported]);

  async function subscribeToPush() {
    setLoading(true);
    setStatusMessage(null);
    try {
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error("Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY in environment variables.");
      }

      const registration = await navigator.serviceWorker.ready;
      const keyBuffer = urlBase64ToUint8Array(vapidKey);
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBuffer as unknown as BufferSource,
      });

      setSubscription(sub);
      const serializedSub = JSON.parse(JSON.stringify(sub));
      const res = await subscribeUser(serializedSub);

      if (res.success) {
        setStatusMessage({ type: "success", text: "Successfully subscribed to push notifications!" });
      } else {
        setStatusMessage({ type: "error", text: res.error || "Failed to register subscription on server." });
      }
    } catch (err: unknown) {
      console.error("[PWA] Subscription error:", err);
      setStatusMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Notification permission denied or unavailable.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function unsubscribeFromPush() {
    setLoading(true);
    setStatusMessage(null);
    try {
      await subscription?.unsubscribe();
      setSubscription(null);
      await unsubscribeUser();
      setStatusMessage({ type: "success", text: "Unsubscribed from push notifications." });
    } catch (err: unknown) {
      console.error("[PWA] Unsubscribe error:", err);
      setStatusMessage({ type: "error", text: "Failed to unsubscribe." });
    } finally {
      setLoading(false);
    }
  }

  async function sendTestNotification() {
    if (!subscription) return;
    setLoading(true);
    setStatusMessage(null);
    try {
      const res = await sendNotification(message || "This is a test notification from your Next.js PWA!");
      if (res.success) {
        setStatusMessage({ type: "success", text: "Notification dispatched successfully!" });
        setMessage("");
      } else {
        setStatusMessage({ type: "error", text: res.error || "Could not dispatch notification." });
      }
    } catch (err: unknown) {
      console.error("[PWA] Send error:", err);
      setStatusMessage({ type: "error", text: "Failed to send notification." });
    } finally {
      setLoading(false);
    }
  }

  if (!isSupported) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5 text-sm text-destructive flex items-center gap-3">
        <AlertCircle className="size-5 shrink-0" />
        <span>Push notifications are not supported on this browser or platform.</span>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-6 shadow-xl transition-all">
      <div className="flex items-center justify-between pb-4 border-b border-border/40">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            {subscription ? <BellRing className="size-5" /> : <BellOff className="size-5" />}
          </div>
          <div>
            <h3 className="font-semibold text-base tracking-tight">Push Notifications</h3>
            <p className="text-xs text-muted-foreground">
              {subscription ? "Subscribed and listening for alerts" : "Not subscribed to alerts"}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
            subscription
              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
              : "bg-muted text-muted-foreground"
          }`}
        >
          <span
            className={`size-1.5 rounded-full ${
              subscription ? "bg-emerald-500 animate-pulse" : "bg-muted-foreground/40"
            }`}
          />
          {subscription ? "Active" : "Inactive"}
        </span>
      </div>

      <div className="pt-5 space-y-4">
        {subscription ? (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Your device is registered. Type a message below to test live push notification delivery:
            </p>

            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                type="text"
                placeholder="Enter notification message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                disabled={loading}
                className="flex-1"
              />
              <Button
                onClick={sendTestNotification}
                disabled={loading}
                className="gap-2 shrink-0"
              >
                {loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                Send Test
              </Button>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={unsubscribeFromPush}
                disabled={loading}
                className="text-xs text-muted-foreground hover:text-destructive"
              >
                Unsubscribe Device
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Subscribe this device to receive real-time web push notifications even when the application is closed.
            </p>
            <Button
              onClick={subscribeToPush}
              disabled={loading}
              className="gap-2"
            >
              {loading ? <Loader2 className="size-4 animate-spin" /> : <BellRing className="size-4" />}
              Enable Notifications
            </Button>
          </div>
        )}

        {statusMessage && (
          <div
            className={`rounded-xl p-3 text-xs flex items-center gap-2 ${
              statusMessage.type === "success"
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20"
                : "bg-destructive/10 text-destructive border border-destructive/20"
            }`}
          >
            {statusMessage.type === "success" ? (
              <CheckCircle2 className="size-4 shrink-0" />
            ) : (
              <AlertCircle className="size-4 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}
      </div>
    </div>
  );
}
