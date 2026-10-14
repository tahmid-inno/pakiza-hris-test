import { subscribeUser, unsubscribeUser, type ActionResponse } from "@/app/actions";

/**
 * Converts a URL-safe Base64 string to a Uint8Array with standard ArrayBuffer backing.
 */
export function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export interface PushSubscriptionResult {
  success: boolean;
  subscription?: PushSubscription | null;
  error?: string;
}

/**
 * Checks whether Web Push and Service Workers are supported in the current environment.
 */
export function isPushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return "serviceWorker" in navigator && "PushManager" in window;
}

/**
 * Queries the active service worker for the existing PushSubscription, if any.
 */
export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) return null;
  try {
    const reg = await navigator.serviceWorker.ready;
    return await reg.pushManager.getSubscription();
  } catch (err) {
    console.error("[PWA] Error getting push subscription:", err);
    return null;
  }
}

/**
 * Reusable function to subscribe the current device to Web Push notifications:
 * 1. Verifies browser support and VAPID public key.
 * 2. Requests notification permission from user.
 * 3. Subscribes device via ServiceWorker PushManager.
 * 4. Dispatches the serialized subscription to the server action.
 */
export async function subscribeToPush(): Promise<PushSubscriptionResult> {
  try {
    if (!isPushSupported()) {
      return {
        success: false,
        error: "Push notifications are not supported on this browser or device.",
      };
    }

    const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!vapidKey) {
      return {
        success: false,
        error: "Missing NEXT_PUBLIC_VAPID_PUBLIC_KEY in environment variables.",
      };
    }

    // 1. Request notification permission if not yet granted
    let permission: NotificationPermission = Notification.permission;
    if (permission !== "granted") {
      try {
        permission = await Notification.requestPermission();
      } catch {
        permission = await new Promise((resolve) =>
          Notification.requestPermission(resolve),
        );
      }
    }

    if (permission !== "granted") {
      return {
        success: false,
        error:
          permission === "denied"
            ? "Notification permission was blocked in browser settings. Please allow notifications in site settings."
            : "Notification permission request was dismissed.",
      };
    }

    // 2. Ensure Service Worker registration is active
    let registration = await navigator.serviceWorker.getRegistration();
    if (!registration) {
      registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
        updateViaCache: "none",
      });
    }
    const readyRegistration = await navigator.serviceWorker.ready;

    // 3. Subscribe device with VAPID key
    const keyBuffer = urlBase64ToUint8Array(vapidKey);
    const sub = await readyRegistration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBuffer as unknown as BufferSource,
    });

    // 4. Send subscription to server action
    const serializedSub = JSON.parse(JSON.stringify(sub));
    const res = await subscribeUser(serializedSub);

    if (res.success) {
      return {
        success: true,
        subscription: sub,
      };
    } else {
      return {
        success: false,
        error: res.error || "Failed to register subscription on the server.",
      };
    }
  } catch (err: unknown) {
    console.error("[PWA] subscribeToPush error:", err);
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while subscribing to push notifications.",
    };
  }
}

/**
 * Reusable function to unsubscribe the current device from Web Push notifications:
 * 1. Unsubscribes from browser PushManager.
 * 2. Informs the server via server action.
 */
export async function unsubscribeFromPush(
  currentSub?: PushSubscription | null,
): Promise<ActionResponse> {
  try {
    let sub = currentSub;
    if (!sub && isPushSupported()) {
      sub = await getCurrentPushSubscription();
    }

    if (sub) {
      await sub.unsubscribe();
    }

    const res = await unsubscribeUser();
    return res;
  } catch (err: unknown) {
    console.error("[PWA] unsubscribeFromPush error:", err);
    return {
      success: false,
      error:
        err instanceof Error
          ? err.message
          : "Failed to unsubscribe device from push notifications.",
    };
  }
}
