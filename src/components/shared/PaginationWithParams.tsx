"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  MoreHorizontal,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export interface PaginationWithParamsProps {
  /**
   * Total number of pages available.
   */
  totalPages?: number;
  /**
   * Alias for totalPages to support varied API payload conventions.
   */
  totalPage?: number;
  /**
   * Total count of all items across all pages.
   * When provided and showTotalItems is not false, displays item count range like "1–05 of 18 items".
   */
  totalItems?: number;
  /**
   * Alias for totalItems to support varied API payload conventions (e.g. meta.total).
   */
  total?: number;
  /**
   * Whether to display the total items count range (e.g. "1-05 of 18 items").
   * @default true if totalItems or total is provided
   */
  showTotalItems?: boolean;
  /**
   * The query parameter key used for page navigation in the URL.
   * @default "page"
   */
  customPageName?: string;
  /**
   * Whether to display the rows-per-page limit selector dropdown.
   * @default false
   */
  showLimit?: boolean;
  /**
   * Available row count options displayed in the limit dropdown.
   * @default [10, 20, 50, 100]
   */
  limitOptions?: number[];
  /**
   * The query parameter key used for the limit in the URL.
   * @default "limit"
   */
  customLimitName?: string;
  /**
   * Default row count per page if not present in query params.
   * @default 10
   */
  defaultLimit?: number;
  /**
   * Whether to display the jump-to-page input with total pages validation.
   * @default false
   */
  showJumpToPage?: boolean;
  /**
   * Debounce delay in milliseconds for the jump-to-page input.
   * @default 500
   */
  jumpDebounceMs?: number;
  /**
   * Additional custom CSS classes for the container.
   */
  className?: string;
}

export function PaginationWithParams({
  totalPages: propTotalPages,
  totalPage: propTotalPage,
  totalItems: propTotalItems,
  total: propTotal,
  showTotalItems,
  customPageName = "page",
  showLimit = false,
  limitOptions = [10, 20, 50, 100],
  customLimitName = "limit",
  defaultLimit = 10,
  showJumpToPage = false,
  jumpDebounceMs = 500,
  className,
}: PaginationWithParamsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentLimit = Number(
    searchParams.get(customLimitName) || defaultLimit,
  );

  const itemsCount = propTotal ?? propTotalItems;
  const isTotalItemsVisible =
    showTotalItems ?? (itemsCount !== undefined && itemsCount >= 0);

  const calculatedTotalPages =
    itemsCount !== undefined && currentLimit > 0
      ? Math.max(1, Math.ceil(itemsCount / currentLimit))
      : 1;

  const totalPages = Math.max(
    1,
    propTotalPage ?? propTotalPages ?? calculatedTotalPages,
  );

  const currentPage = Math.max(
    1,
    Math.min(totalPages, Number(searchParams.get(customPageName) || 1)),
  );

  const [jumpPage, setJumpPage] = useState("");
  const [isJumpInvalid, setIsJumpInvalid] = useState(false);

  // Items count calculation and formatting (e.g., "1-05 of 18 items")
  const rawStart = (currentPage - 1) * currentLimit + 1;
  const startItem =
    itemsCount !== undefined && itemsCount > 0
      ? Math.min(rawStart, itemsCount)
      : 0;

  const endItem =
    itemsCount !== undefined
      ? Math.min(currentPage * currentLimit, itemsCount)
      : 0;

  const safeStartItem = Math.min(startItem, endItem);
  const formattedStart = safeStartItem;
  const formattedEnd =
    itemsCount !== undefined && itemsCount >= 10 && endItem < 10 && endItem > 0
      ? String(endItem).padStart(2, "0")
      : endItem;

  const createURL = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        params.set(key, value);
      });
      return `${pathname}?${params.toString()}`;
    },
    [pathname, searchParams],
  );

  const goToPage = useCallback(
    (pageNumber: number) => {
      router.push(createURL({ [customPageName]: pageNumber.toString() }));
    },
    [router, createURL, customPageName],
  );

  const handleLimitChange = (newLimit: number) => {
    // When changing rows-per-page, reset to page 1 to prevent out-of-bounds errors
    router.push(
      createURL({
        [customLimitName]: newLimit.toString(),
        [customPageName]: "1",
      }),
    );
  };

  // Debounced jump to page effect
  useEffect(() => {
    if (!jumpPage) return;

    const timer = setTimeout(() => {
      const parsed = Number(jumpPage.trim());
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > totalPages) {
        setIsJumpInvalid(true);
        return;
      }

      setIsJumpInvalid(false);
      if (parsed !== currentPage) {
        goToPage(parsed);
        setJumpPage("");
      }
    }, jumpDebounceMs);

    return () => clearTimeout(timer);
  }, [jumpPage, totalPages, currentPage, jumpDebounceMs, goToPage]);

  const handleJumpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setJumpPage(val);

    if (val === "") {
      setIsJumpInvalid(false);
      return;
    }

    const parsed = Number(val.trim());
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > totalPages) {
      setIsJumpInvalid(true);
    } else {
      setIsJumpInvalid(false);
    }
  };

  const handleJumpKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!jumpPage) return;
      const parsed = Number(jumpPage.trim());
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= totalPages) {
        setIsJumpInvalid(false);
        if (parsed !== currentPage) {
          goToPage(parsed);
        }
        setJumpPage("");
      } else {
        setIsJumpInvalid(true);
      }
    }
  };

  interface PageItem {
    type: "page" | "ellipsis";
    value: number | "...";
    key: string;
    hideOnMobile?: boolean;
  }

  // Responsive sliding window algorithm:
  // On desktop/tablet (sm+): 7 fixed slots + 2 chevrons = 9 buttons (width is completely stable)
  // On mobile (<sm): 5 compact slots + 2 chevrons = 7 buttons (fits on all mobile devices without cropping)
  const getPageItems = (): PageItem[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => ({
        type: "page",
        value: i + 1,
        key: `page-${i + 1}`,
        hideOnMobile: false,
      }));
    }

    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => {
        const pageNum = i + 1;
        const isExtreme = pageNum === 1 || pageNum === totalPages;
        const isCurrent = pageNum === currentPage;
        return {
          type: "page",
          value: pageNum,
          key: `page-${pageNum}`,
          hideOnMobile:
            !isExtreme && !isCurrent && (pageNum === 2 || pageNum === 6),
        };
      });
    }

    // When totalPages > 7:
    // Near start (currentPage <= 4)
    if (currentPage <= 4) {
      return [
        { type: "page", value: 1, key: "page-1", hideOnMobile: false },
        {
          type: "page",
          value: 2,
          key: "page-2",
          hideOnMobile: currentPage > 2,
        },
        {
          type: "page",
          value: 3,
          key: "page-3",
          hideOnMobile: currentPage !== 3,
        },
        {
          type: "page",
          value: 4,
          key: "page-4",
          hideOnMobile: currentPage !== 4,
        },
        {
          type: "page",
          value: 5,
          key: "page-5",
          hideOnMobile: currentPage <= 2,
        },
        {
          type: "ellipsis",
          value: "...",
          key: "ellipsis-end",
          hideOnMobile: false,
        },
        {
          type: "page",
          value: totalPages,
          key: `page-${totalPages}`,
          hideOnMobile: false,
        },
      ];
    }

    // Near end (currentPage >= totalPages - 3)
    if (currentPage >= totalPages - 3) {
      return [
        { type: "page", value: 1, key: "page-1", hideOnMobile: false },
        {
          type: "ellipsis",
          value: "...",
          key: "ellipsis-start",
          hideOnMobile: false,
        },
        {
          type: "page",
          value: totalPages - 4,
          key: `page-${totalPages - 4}`,
          hideOnMobile: currentPage >= totalPages - 1,
        },
        {
          type: "page",
          value: totalPages - 3,
          key: `page-${totalPages - 3}`,
          hideOnMobile: currentPage !== totalPages - 3,
        },
        {
          type: "page",
          value: totalPages - 2,
          key: `page-${totalPages - 2}`,
          hideOnMobile: currentPage !== totalPages - 2,
        },
        {
          type: "page",
          value: totalPages - 1,
          key: `page-${totalPages - 1}`,
          hideOnMobile: currentPage <= totalPages - 2,
        },
        {
          type: "page",
          value: totalPages,
          key: `page-${totalPages}`,
          hideOnMobile: false,
        },
      ];
    }

    // In middle (currentPage > 4 && currentPage < totalPages - 3)
    return [
      { type: "page", value: 1, key: "page-1", hideOnMobile: false },
      {
        type: "ellipsis",
        value: "...",
        key: "ellipsis-start",
        hideOnMobile: false,
      },
      {
        type: "page",
        value: currentPage - 1,
        key: `page-${currentPage - 1}`,
        hideOnMobile: true,
      },
      {
        type: "page",
        value: currentPage,
        key: `page-${currentPage}`,
        hideOnMobile: false,
      },
      {
        type: "page",
        value: currentPage + 1,
        key: `page-${currentPage + 1}`,
        hideOnMobile: true,
      },
      {
        type: "ellipsis",
        value: "...",
        key: "ellipsis-end",
        hideOnMobile: false,
      },
      {
        type: "page",
        value: totalPages,
        key: `page-${totalPages}`,
        hideOnMobile: false,
      },
    ];
  };

  const hasAuxiliaryControls = showLimit || showJumpToPage;
  const hasExtraControls = hasAuxiliaryControls || isTotalItemsVisible;

  const renderPageButtons = () => (
    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 flex-nowrap justify-center overflow-x-auto max-w-full py-0.5 scrollbar-none [&::-webkit-scrollbar]:hidden">
      {/* Previous Page Button */}
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => goToPage(Math.max(1, currentPage - 1))}
        disabled={currentPage <= 1}
        aria-label="Go to previous page"
        className="size-7 sm:size-8 cursor-pointer border-border/70 text-foreground hover:bg-muted shrink-0"
      >
        <ChevronLeft className="size-3.5 sm:size-4" />
      </Button>

      {/* Numbered Page Buttons & Ellipses */}
      {getPageItems().map((item) =>
        item.type === "ellipsis" ? (
          <span
            key={item.key}
            className={cn(
              "flex size-7 sm:size-8 items-center justify-center text-xs text-muted-foreground/60 select-none shrink-0",
              item.hideOnMobile && "hidden sm:inline-flex",
            )}
            aria-hidden="true"
          >
            <MoreHorizontal className="size-3.5 sm:size-4" />
          </span>
        ) : (
          <Button
            key={item.key}
            size="icon-sm"
            variant={currentPage === item.value ? "default" : "outline"}
            onClick={() => goToPage(item.value as number)}
            aria-label={`Page ${item.value}`}
            aria-current={currentPage === item.value ? "page" : undefined}
            className={cn(
              "size-7 sm:size-8 cursor-pointer font-medium text-xs transition-colors shrink-0",
              item.hideOnMobile && "hidden sm:inline-flex",
              currentPage === item.value
                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-xs"
                : "border-border/70 text-foreground hover:bg-muted",
            )}
          >
            {item.value}
          </Button>
        ),
      )}

      {/* Next Page Button */}
      <Button
        variant="outline"
        size="icon-sm"
        onClick={() => goToPage(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage >= totalPages}
        aria-label="Go to next page"
        className="size-7 sm:size-8 cursor-pointer border-border/70 text-foreground hover:bg-muted shrink-0"
      >
        <ChevronRight className="size-3.5 sm:size-4" />
      </Button>
    </div>
  );

  // If only page buttons are needed without extra info or controls
  if (!hasExtraControls) {
    return (
      <nav
        dir="ltr"
        aria-label="Pagination"
        className={cn(
          "flex items-center justify-center py-4 text-foreground select-none w-full",
          className,
        )}
      >
        {renderPageButtons()}
      </nav>
    );
  }

  return (
    <nav
      dir="ltr"
      aria-label="Pagination"
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4 py-3 text-foreground select-none w-full",
        className,
      )}
    >
      {/* Left: Total Items Count */}
      <div className="order-2 sm:order-2 lg:order-1 sm:col-span-1 justify-self-center sm:justify-self-start text-xs text-muted-foreground whitespace-nowrap">
        {isTotalItemsVisible && itemsCount !== undefined ? (
          <span>
            <span className="font-semibold text-foreground">
              {formattedStart}-{formattedEnd}
            </span>{" "}
            of{" "}
            <span className="font-semibold text-foreground">{itemsCount}</span>{" "}
            items
          </span>
        ) : (
          <div className="hidden lg:block" />
        )}
      </div>

      {/* Middle: Main Pagination */}
      <div className="order-1 sm:order-1 lg:order-2 sm:col-span-2 lg:col-span-1 justify-self-center shrink-0 w-full lg:w-auto">
        {renderPageButtons()}
      </div>

      {/* Right: Jump to Page and Rows Per Page Dropdown */}
      <div className="order-3 sm:order-3 lg:order-3 sm:col-span-1 justify-self-center sm:justify-self-end flex items-center gap-2 sm:gap-3 shrink-0 flex-wrap sm:flex-nowrap">
        {/* Optional Debounced Jump to Page Input with Total Pages Validation */}
        {showJumpToPage && (
          <div
            className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0"
            aria-label="Jump to page"
          >
            <span className="whitespace-nowrap">Go to:</span>
            <Input
              type="number"
              min={1}
              max={totalPages}
              value={jumpPage}
              onChange={handleJumpChange}
              onKeyDown={handleJumpKeyDown}
              placeholder={`1-${totalPages}`}
              aria-label={`Page number from 1 to ${totalPages}`}
              aria-invalid={isJumpInvalid}
              className="h-8 w-14 sm:w-16 px-1.5 sm:px-2 text-center text-xs [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
          </div>
        )}

        {/* Optional Limit per page Dropdown */}
        {showLimit && (
          <div className="flex items-center gap-1.5 sm:gap-2 text-xs text-muted-foreground shrink-0">
            <span className="hidden xl:inline whitespace-nowrap">
              Items per page:
            </span>
            <span className="xl:hidden whitespace-nowrap">Items:</span>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="outline"
                    size="sm"
                    aria-label="Rows per page"
                    className="h-8 gap-1 sm:gap-1.5 px-2 sm:px-2.5 text-xs font-medium cursor-pointer border-border/70 text-foreground hover:bg-muted"
                  >
                    <span>{currentLimit}</span>
                    <ChevronDown className="size-3.5 text-muted-foreground" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="min-w-32">
                {limitOptions.map((opt) => (
                  <DropdownMenuItem
                    key={opt}
                    onClick={() => handleLimitChange(opt)}
                    className="flex items-center justify-between text-xs cursor-pointer"
                  >
                    <span>{opt}</span>
                    {currentLimit === opt && (
                      <Check className="size-3.5 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </nav>
  );
}
