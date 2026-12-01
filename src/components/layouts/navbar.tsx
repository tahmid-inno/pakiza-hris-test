import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { siteInfo } from "@/config/site";
import { cn } from "@/lib/utils";

interface NavbarProps {
  className?: string;
}

const Navbar = ({ className }: NavbarProps) => {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md",
        className
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label={`${siteInfo.name} home`}
          className="flex items-center gap-2.5 rounded-lg py-1 pr-2 transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <div className="flex size-25 shrink-0 items-center justify-center overflow-hidden rounded-lg">
            <Image
              src={siteInfo.logo}
              alt={siteInfo.name}
              width={100}
              height={100}
              className="size-full object-contain"
              priority
            />
          </div>
         
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle variant="dropdown" />
        </div>
      </div>
    </header>
  );
};

export default Navbar;