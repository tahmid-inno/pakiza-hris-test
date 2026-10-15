"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Search, Loader2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface SearchWithDebounceProps {
  /**
   * The query parameter key used for search in the URL.
   * @default "search"
   */
  name?: string;
  /**
   * Placeholder text for the input field.
   * @default "Search..."
   */
  placeholder?: string;
  /**
   * Whether search results or data are currently loading.
   * When true, shows an animated spinner in place of the magnifying glass icon.
   * @default false
   */
  isLoading?: boolean;
  /**
   * Debounce delay in milliseconds before updating the URL query parameter.
   * @default 500
   */
  debounceMs?: number;
  /**
   * The query parameter key used for page navigation to reset to 1 on new search.
   * @default "page"
   */
  pageParamName?: string;
  /**
   * Additional custom CSS classes for the container.
   */
  className?: string;
  /**
   * Additional custom CSS classes for the input field.
   */
  inputClassName?: string;
  /**
   * Whether the input is disabled.
   * @default false
   */
  disabled?: boolean;
  /**
   * Optional callback triggered on every keystroke change.
   */
  onChange?: (value: string) => void;
  /**
   * Optional callback triggered when the debounced search is executed.
   */
  onSearch?: (value: string) => void;
}

export const SearchWithDebounce = ({
  name = "search",
  placeholder = "Search...",
  isLoading = false,
  debounceMs = 500,
  pageParamName = "page",
  className,
  inputClassName,
  disabled = false,
  onChange,
  onSearch,
}: SearchWithDebounceProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const getLiveSearchParams = React.useCallback(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams(searchParams.toString());
  }, [searchParams]);

  const deleteSearchKeys = React.useCallback(
    (params: URLSearchParams) => {
      params.delete(name);
      if (name === "search") {
        params.delete("searchTerm");
      } else if (name === "searchTerm") {
        params.delete("search");
      }
    },
    [name],
  );

  const paramValue =
    searchParams.get(name) ||
    (name === "search" ? searchParams.get("searchTerm") : null) ||
    "";
  const [searchQuery, setSearchQuery] = useState(paramValue);

  // Sync internal state when URL parameter changes (e.g. on Reset Filters or browser navigation)
  useEffect(() => {
    const params = getLiveSearchParams();
    const liveVal =
      params.get(name) ||
      (name === "search" ? params.get("searchTerm") : null) ||
      "";
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSearchQuery(liveVal);
  }, [searchParams, name, getLiveSearchParams]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const params = getLiveSearchParams();
      const currentParam =
        params.get(name) ||
        (name === "search" ? params.get("searchTerm") : null) ||
        "";
      const trimmedValue = searchQuery.trim();

      if (trimmedValue === currentParam) return;

      if (trimmedValue) {
        params.set(name, trimmedValue);
        if (name === "search" && params.has("searchTerm")) {
          params.delete("searchTerm");
        } else if (name === "searchTerm" && params.has("search")) {
          params.delete("search");
        }
      } else {
        deleteSearchKeys(params);
      }

      // Reset page to 1 on new search only if page param was present
      if (pageParamName && params.has(pageParamName)) {
        params.delete(pageParamName);
      }

      const queryString = params.toString();
      const url = queryString ? `${pathname}?${queryString}` : pathname;

      router.replace(url, { scroll: false });
      onSearch?.(trimmedValue);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [
    searchQuery,
    name,
    pathname,
    router,
    debounceMs,
    pageParamName,
    onSearch,
    getLiveSearchParams,
    deleteSearchKeys,
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setSearchQuery(value);
    onChange?.(value);
  };

  const handleClear = () => {
    setSearchQuery("");
    onChange?.("");

    const params = getLiveSearchParams();
    deleteSearchKeys(params);

    if (pageParamName && params.has(pageParamName)) {
      params.delete(pageParamName);
    }

    const queryString = params.toString();
    const url = queryString ? `${pathname}?${queryString}` : pathname;

    router.replace(url, { scroll: false });
    onSearch?.("");
  };

  return (
    <div
      className={cn("relative flex items-center w-full max-w-sm", className)}
    >
      {/* Input */}
      <Input
        type="search"
        placeholder={placeholder}
        value={searchQuery}
        disabled={disabled}
        onChange={handleChange}
        className={cn(
          "w-full h-10 pl-9.5 pr-9 text-xs sm:text-sm font-normal rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm text-foreground placeholder:text-muted-foreground shadow-xs transition-all focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 [appearance:textfield] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden",
          inputClassName,
        )}
      />

      {/* Icon: Spinner when isLoading is true, Magnifying glass otherwise */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 z-10 pointer-events-none flex items-center justify-center">
        {isLoading ? (
          <Loader2
            className="size-4 animate-spin text-primary"
            aria-hidden="true"
          />
        ) : (
          <Search
            className="size-4 text-muted-foreground transition-colors"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Clear Button */}
      {searchQuery && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          onClick={handleClear}
          aria-label="Clear search query"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-10 size-6 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/80 cursor-pointer transition-colors"
        >
          <X className="size-3.5" />
        </Button>
      )}
    </div>
  );
};

export default SearchWithDebounce;
