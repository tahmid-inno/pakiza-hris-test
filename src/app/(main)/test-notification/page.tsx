import TestNotification from "@/features/notifications/components";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Push Notification Management",
  description:
    "Test, configure, and manage real-time Progressive Web App push notifications with VAPID authentication.",
  alternates: {
    canonical: "/test-notification",
  },
};

export default function TestNotificationPage() {
  return <TestNotification />;
}
