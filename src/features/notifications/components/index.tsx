import { NotificationManager } from "./NotificationManager";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotificationsRoot() {
  return (
    <main className="min-h-screen bg-linear-to-b from-background via-background/95 to-muted/20 text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors mb-4"
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Link>
        </div>

        <NotificationManager />
      </div>
    </main>
  );
}
