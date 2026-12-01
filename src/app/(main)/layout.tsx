import { ReactNode } from "react";
import Navbar from "@/components/layouts/navbar";

const MainLayout = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="flex-1">{children}</div>
    </div>
  );
};

export default MainLayout;
