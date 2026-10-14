"use client";

import {
  useState,
  useEffect,
  useSyncExternalStore,
  useTransition,
} from "react";
import {
  subscribeUser,
  unsubscribeUser,
  sendNotification,
} from "@/app/actions";
import { urlBase64ToUint8Array } from "@/lib/pwa-utils";
import { siteInfo } from "@/config/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Bell,
  BellOff,
  BellRing,
  Send,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldAlert,
  Smartphone,
  Globe,
  Radio,
  History,
  Trash2,
  Sparkles,
  RefreshCw,
  ExternalLink,
  Info,
} from "lucide-react";
import Link from "next/link";

interface NotificationHistoryItem {
  id: string;
  title: string;
  body: string;
  url: string;
  timestamp: string;
  status: "delivered" | "failed";
}

const PRESET_TEMPLATES = [
  {
    label: "Welcome",
    title: `Welcome to ${siteInfo.name}! 👋`,
    body: "Your notifications have been configured successfully. Enjoy real-time alerts!",
    url: "/test-notification",
  },
  {
    label: "Security Alert",
    title: "Security Alert 🔒",
    body: "A new session was detected on your account. Review your recent security activity.",
    url: "/dashboard",
  },
  {
    label: "System Update",
    title: "System Update v2.0 ⚡",
    body: "Next.js 16 and Service Worker cache have been revalidated with ultra-fast speed.",
    url: "/",
  },
  {
    label: "Special Promo",
    title: "Exclusive Offer 🎁",
    body: "Unlock full enterprise access with our seasonal promo code.",
    url: "/test-notification",
  },
];

function getIsPushSupportedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return "serviceWorker" in navigator && "PushManager" in window;
}

function getNotificationPermissionSnapshot(): NotificationPermission {
  if (typeof window === "undefined" || !("Notification" in window))
    return "default";
  return Notification.permission;
}

export function NotificationManager() {
  const isSupported = useSyncExternalStore(
    () => () => {},
    getIsPushSupportedSnapshot,
    () => false,
  );

  const browserPermission = useSyncExternalStore(
    () => () => {},
    getNotificationPermissionSnapshot,
    () => "default",
  );

  const [subscription, setSubscription] = useState<PushSubscription | null>(
    null,
  );
  const [swRegistered, setSwRegistered] = useState(false);
  const [permissionOverride, setPermissionOverride] =
    useState<NotificationPermission | null>(null);
  const permissionState = permissionOverride ?? browserPermission;

  // Form state
  const [title, setTitle] = useState(siteInfo.shortName || siteInfo.name);
  const [body, setBody] = useState(
    "This is a live test notification from your Next.js PWA!",
  );
  const [targetUrl, setTargetUrl] = useState("/test-notification");

  // History state
  const [history, setHistory] = useState<NotificationHistoryItem[]>([]);

  // UI state
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);

  const [, startTransition] = useTransition();

  // Load existing subscription on mount
  useEffect(() => {
    if (!isSupported) return;

    let mounted = true;

    async function checkSubscription() {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });

        if (mounted) {
          setSwRegistered(true);
        }

        const sub = await registration.pushManager.getSubscription();
        if (mounted) {
          setSubscription(sub);
        }
      } catch (err) {
        console.error(
          "[PWA Notification Manager] SW Registration failed:",
          err,
        );
      }
    }

    void checkSubscription();

    return () => {
      mounted = false;
    };
  }, [isSupported]);

  // Handle Subscribe
  async function handleSubscribe() {
    setLoading(true);
    setStatusMessage(null);

    try {
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error(
          "NEXT_PUBLIC_VAPID_PUBLIC_KEY is missing from environment variables.",
        );
      }

      // Request browser permission
      const permission = await Notification.requestPermission();
      setPermissionOverride(permission);

      if (permission !== "granted") {
        throw new Error(
          permission === "denied"
            ? "Notification permission was blocked in browser settings. Please unblock it to subscribe."
            : "Notification permission was dismissed.",
        );
      }

      const registration = await navigator.serviceWorker.ready;
      const keyBuffer = urlBase64ToUint8Array(vapidKey);
      const sub = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: keyBuffer as unknown as BufferSource,
      });

      setSubscription(sub);

      // Serialize and send to server
      const serializedSub = JSON.parse(JSON.stringify(sub));
      const res = await subscribeUser(serializedSub);

      if (res.success) {
        setStatusMessage({
          type: "success",
          text: "Device subscribed successfully! You can now send test push notifications.",
        });
        if (typeof window !== "undefined") {
          localStorage.setItem("pwa_notification_prompt_choice", "accepted");
        }
      } else {
        setStatusMessage({
          type: "error",
          text: res.error || "Failed to register subscription on the server.",
        });
      }
    } catch (err: unknown) {
      console.error("[PWA] Subscribe error:", err);
      setStatusMessage({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Notification permission denied or unavailable.",
      });
    } finally {
      setLoading(false);
    }
  }

  // Handle Unsubscribe
  async function handleUnsubscribe() {
    setLoading(true);
    setStatusMessage(null);

    try {
      if (subscription) {
        await subscription.unsubscribe();
      }
      setSubscription(null);
      await unsubscribeUser();
      setStatusMessage({
        type: "info",
        text: "Device unsubscribed. Push notifications are currently disabled for this device.",
      });
      if (typeof window !== "undefined") {
        localStorage.setItem("pwa_notification_prompt_choice", "dismissed");
      }
    } catch (err: unknown) {
      console.error("[PWA] Unsubscribe error:", err);
      setStatusMessage({
        type: "error",
        text: "Failed to unsubscribe. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  // Handle Send Test Notification
  async function handleSendNotification(e?: React.FormEvent) {
    if (e) e.preventDefault();

    if (!subscription) {
      setStatusMessage({
        type: "error",
        text: "Cannot send notification: This device is not subscribed yet. Please click 'Subscribe Device' first.",
      });
      return;
    }

    if (!body.trim()) {
      setStatusMessage({
        type: "error",
        text: "Notification message body cannot be empty.",
      });
      return;
    }

    setLoading(true);
    setStatusMessage(null);

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

    try {
      const res = await sendNotification(
        body,
        title || siteInfo.shortName,
        targetUrl || "/",
      );

      if (res.success) {
        setStatusMessage({
          type: "success",
          text: "Notification payload sent to Web Push service! Check your system tray/lock screen.",
        });

        // Add to history
        startTransition(() => {
          setHistory((prev) => [
            {
              id: Math.random().toString(36).substring(2, 9),
              title: title || siteInfo.shortName || siteInfo.name,
              body,
              url: targetUrl || "/",
              timestamp: timeFormatted,
              status: "delivered",
            },
            ...prev.slice(0, 9), // Keep latest 10
          ]);
        });
      } else {
        setStatusMessage({
          type: "error",
          text: res.error || "Failed to dispatch push notification.",
        });

        startTransition(() => {
          setHistory((prev) => [
            {
              id: Math.random().toString(36).substring(2, 9),
              title: title || siteInfo.shortName || siteInfo.name,
              body,
              url: targetUrl || "/",
              timestamp: timeFormatted,
              status: "failed",
            },
            ...prev.slice(0, 9),
          ]);
        });
      }
    } catch (err: unknown) {
      console.error("[PWA] Send error:", err);
      setStatusMessage({
        type: "error",
        text: "An unexpected error occurred while sending the notification.",
      });
    } finally {
      setLoading(false);
    }
  }

  // Apply template
  function applyTemplate(tpl: (typeof PRESET_TEMPLATES)[number]) {
    setTitle(tpl.title);
    setBody(tpl.body);
    setTargetUrl(tpl.url);
  }

  if (!isSupported) {
    return (
      <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-8 text-center max-w-xl mx-auto space-y-4">
        <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <ShieldAlert className="size-6" />
        </div>
        <div className="space-y-1">
          <h3 className="font-semibold text-lg text-foreground">
            Web Push Not Supported
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Your current browser environment or device does not support the Web
            Push API. Push notifications require a modern browser with Service
            Worker and PushManager support (Chrome, Firefox, Edge, or Safari
            16.4+ on iOS/macOS).
          </p>
        </div>
        <div className="pt-2">
          <Link href="/">
            <Button variant="outline" size="sm">
              Return to Home
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border/60 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border border-primary/20 bg-primary/5 text-primary mb-2">
            <Radio className="size-3 animate-pulse" />
            <span>PWA Web Push Control Center</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
            Notification Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure subscriptions, monitor device delivery state, and trigger
            VAPID-authenticated push notifications.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if ("Notification" in window) {
                setPermissionOverride(Notification.permission);
              }
              setStatusMessage({
                type: "info",
                text: "Refreshed device status check.",
              });
            }}
            className="gap-1.5 text-xs"
          >
            <RefreshCw className="size-3.5" />
            Sync Status
          </Button>

          {subscription ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={handleUnsubscribe}
              disabled={loading}
              className="gap-1.5 text-xs"
            >
              <BellOff className="size-3.5" />
              Unsubscribe
            </Button>
          ) : (
            <Button
              onClick={handleSubscribe}
              disabled={loading}
              size="sm"
              className="gap-1.5 text-xs"
            >
              {loading ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <BellRing className="size-3.5" />
              )}
              Subscribe Device
            </Button>
          )}
        </div>
      </div>

      {/* Status Bar Alerts */}
      {statusMessage && (
        <div
          className={`rounded-xl p-4 text-xs sm:text-sm flex items-start gap-3 transition-all ${
            statusMessage.type === "success"
              ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20"
              : statusMessage.type === "info"
                ? "bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20"
                : "bg-destructive/10 text-destructive border border-destructive/20"
          }`}
        >
          {statusMessage.type === "success" ? (
            <CheckCircle2 className="size-5 shrink-0 mt-0.5" />
          ) : statusMessage.type === "info" ? (
            <Info className="size-5 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="size-5 shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <span>{statusMessage.text}</span>
          </div>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-xs opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Grid: Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Subscription */}
        <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Subscription
            </span>
            <div
              className={`size-8 rounded-xl flex items-center justify-center ${
                subscription
                  ? "bg-emerald-500/10 text-emerald-500"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {subscription ? (
                <BellRing className="size-4" />
              ) : (
                <BellOff className="size-4" />
              )}
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              {subscription ? "Subscribed" : "Unsubscribed"}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {subscription
                ? "Receiving background push alerts"
                : "Device not registered for push"}
            </p>
          </div>
        </div>

        {/* Card 2: Browser Permission */}
        <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Permission
            </span>
            <div
              className={`size-8 rounded-xl flex items-center justify-center ${
                permissionState === "granted"
                  ? "bg-emerald-500/10 text-emerald-500"
                  : permissionState === "denied"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-amber-500/10 text-amber-500"
              }`}
            >
              <Bell className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-lg font-bold capitalize text-foreground">
              {permissionState}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              {permissionState === "granted"
                ? "Notification dialog permitted"
                : permissionState === "denied"
                  ? "Blocked by user in browser"
                  : "Awaiting user approval"}
            </p>
          </div>
        </div>

        {/* Card 3: Service Worker */}
        <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Service Worker
            </span>
            <div
              className={`size-8 rounded-xl flex items-center justify-center ${
                swRegistered
                  ? "bg-primary/10 text-primary"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              <Globe className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              {swRegistered ? "Active (/sw.js)" : "Inactive"}
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Pre-caching & push event handler
            </p>
          </div>
        </div>

        {/* Card 4: Delivery Protocol */}
        <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Protocol
            </span>
            <div className="size-8 rounded-xl flex items-center justify-center bg-primary/10 text-primary">
              <Smartphone className="size-4" />
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">
              VAPID Web Push
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              RFC 8292 standard encryption
            </p>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 cols): Notification Testing Form */}
        <div className="lg:col-span-8 rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-6 sm:p-8 shadow-xl space-y-6">
          <div className="flex items-center justify-between border-b border-border/40 pb-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-foreground flex items-center gap-2">
                <Send className="size-4 text-primary" />
                Dispatch Test Notification
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Compose custom payloads to test how push messages render on this
                operating system.
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-muted text-muted-foreground">
              Server Action
            </span>
          </div>

          {/* Quick Preset Buttons */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
              <Sparkles className="size-3 text-primary" />
              Quick Templates
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESET_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => applyTemplate(tpl)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-border/60 bg-card hover:bg-muted hover:border-border transition-colors text-foreground"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Notification Form */}
          <form onSubmit={handleSendNotification} className="space-y-4">
            <div className="space-y-1.5">
              <label
                className="text-xs font-semibold text-foreground"
                htmlFor="notif-title"
              >
                Notification Title
              </label>
              <Input
                id="notif-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter alert title..."
                className="text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                className="text-xs font-semibold text-foreground"
                htmlFor="notif-body"
              >
                Notification Body Message
              </label>
              <textarea
                id="notif-body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={3}
                placeholder="Enter message details..."
                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                className="text-xs font-semibold text-foreground"
                htmlFor="notif-url"
              >
                On-Click URL Destination
              </label>
              <Input
                id="notif-url"
                value={targetUrl}
                onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="/test-notification or https://..."
                className="text-sm"
              />
              <p className="text-[11px] text-muted-foreground">
                Clicking the notification in the OS notification center will
                open or focus this URL.
              </p>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
              <p className="text-xs text-muted-foreground">
                {subscription
                  ? "✓ Device subscription is active and ready."
                  : "⚠ Click 'Subscribe Device' to enable sending."}
              </p>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Button
                  type="submit"
                  disabled={loading || !subscription}
                  className="w-full sm:w-auto gap-2"
                >
                  {loading ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Send className="size-4" />
                  )}
                  Send Push Notification
                </Button>
              </div>
            </div>
          </form>
        </div>

        {/* Right Column (4 cols): Live Preview & History */}
        <div className="lg:col-span-4 space-y-6">
          {/* OS Notification Mock Preview */}
          <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                System Preview
              </span>
              <span className="text-[10px] bg-muted px-2 py-0.5 rounded text-muted-foreground">
                Simulated OS Banner
              </span>
            </div>

            <div className="rounded-xl border border-border/70 bg-card/90 p-3.5 space-y-2 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="size-5 rounded-md bg-primary text-primary-foreground flex items-center justify-center text-[10px] font-bold">
                    N
                  </div>
                  <span className="text-xs font-semibold text-foreground">
                    {title || siteInfo.shortName}
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground">now</span>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-3">
                {body || "No message body specified."}
              </p>
              <div className="pt-1 flex items-center gap-1 text-[10px] text-primary">
                <ExternalLink className="size-2.5" />
                <span>Opens {targetUrl || "/"}</span>
              </div>
            </div>
          </div>

          {/* Session Dispatch History */}
          <div className="rounded-2xl border border-border/60 bg-card/60 backdrop-blur-xl p-5 space-y-4 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="size-4 text-primary" />
                <h3 className="font-semibold text-sm text-foreground">
                  Recent Dispatches
                </h3>
              </div>
              {history.length > 0 && (
                <button
                  onClick={() => setHistory([])}
                  className="text-xs text-muted-foreground hover:text-destructive flex items-center gap-1 transition-colors"
                >
                  <Trash2 className="size-3" />
                  Clear
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">
                No notifications sent in this session yet.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl border border-border/50 bg-background/50 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground truncate max-w-[160px]">
                        {item.title}
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        {item.timestamp}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground line-clamp-2">
                      {item.body}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[10px]">
                      <span className="text-muted-foreground truncate max-w-[140px]">
                        Target: {item.url}
                      </span>
                      <span
                        className={`font-medium ${
                          item.status === "delivered"
                            ? "text-emerald-500"
                            : "text-destructive"
                        }`}
                      >
                        {item.status === "delivered" ? "Sent" : "Failed"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
