import Home from "@/features/home/components";
import { Metadata } from "next";
// metadata
export const metadata: Metadata = {
  title: "Home",
  description: "Home",
  alternates: {
    canonical: "/",
  },
};
export default function page() {
  return <Home />;
}
