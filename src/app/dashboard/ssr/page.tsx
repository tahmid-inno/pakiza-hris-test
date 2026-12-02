import type { Metadata } from "next";
import SsrUsers from "@/features/ssr/components";

export const metadata: Metadata = {
  title: "SSR Users",
  description: "Server-side rendered users list.",
  alternates: {
    canonical: "/dashboard/ssr",
  },
};

const SsrPage = () => {
  return <SsrUsers />;
};

export default SsrPage;
