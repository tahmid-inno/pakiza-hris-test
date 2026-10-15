"use server";

import { siteInfo } from "@/config/site";
import webpush from "web-push";

export interface ActionResponse {
  success: boolean;
  error?: string;
}

const vapidPublicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
const vapidPrivateKey = process.env.VAPID_PRIVATE_KEY;
const vapidSubject = process.env.VAPID_SUBJECT || "mailto:admin@example.com";

if (vapidPublicKey && vapidPrivateKey) {
  try {
    webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);
  } catch (error) {
    console.error("Error setting VAPID details:", error);
  }
}

// In-memory store for subscription demo. In production, persist to your database.
let subscription: webpush.PushSubscription | null = null;

export async function subscribeUser(
  sub: webpush.PushSubscription,
): Promise<ActionResponse> {
  try {
    subscription = sub;
    return { success: true };
  } catch (error) {
    console.error("Failed to subscribe user:", error);
    return { success: false, error: "Failed to save subscription." };
  }
}

export async function unsubscribeUser(): Promise<ActionResponse> {
  try {
    subscription = null;
    return { success: true };
  } catch (error) {
    console.error("Failed to unsubscribe user:", error);
    return { success: false, error: "Failed to unsubscribe." };
  }
}

export async function sendNotification(
  message: string,
  customTitle?: string,
  customUrl?: string,
): Promise<ActionResponse> {
  if (!subscription) {
    return {
      success: false,
      error: "No subscription available. Please click Subscribe first.",
    };
  }

  if (!vapidPublicKey || !vapidPrivateKey) {
    return {
      success: false,
      error: "VAPID keys are missing from environment variables.",
    };
  }

  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: customTitle || siteInfo.shortName,
        body: message || "Test notification from Next.js PWA!",
        icon: siteInfo.pwa.icon || siteInfo.icon,
        badge: siteInfo.pwa.badge,
        url: customUrl || "/",
      }),
    );
    return { success: true };
  } catch (error) {
    console.error("Error sending push notification:", error);
    return { success: false, error: "Failed to send notification." };
  }
}
