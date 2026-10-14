import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "User dashboard and account control center.",
  alternates: {
    canonical: "/dashboard",
  },
};

const page = () => {
  return <div>page</div>;
};

export default page;

