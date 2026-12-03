"use client";

import { useEffect, useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import useUsers from "../hooks/useUsers";
import Image from "next/image";


const Album = () => {
  const parentRef = useRef<HTMLDivElement>(null);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPending,
    isError,
    error,
  } = useUsers();

  const users = data?.pages.flatMap((page) => page.users) ?? [];

  const rowVirtualizer = useVirtualizer({
    count: users.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 90,
    overscan: 10,
  });

  const virtualItems = rowVirtualizer.getVirtualItems();

  useEffect(() => {
    const lastItem = virtualItems.at(-1);

    if (
      lastItem &&
      lastItem.index >= users.length - 10 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      fetchNextPage();
    }
  }, [
    virtualItems,
    users.length,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  if (isPending) {
    return <p className="p-5">Loading users...</p>;
  }

  if (isError) {
    return <p className="p-5 text-red-500">{error.message}</p>;
  }

  return (
    <div className="mx-auto w-full p-5">
      <h1 className="mb-4 text-2xl font-bold">Users ({users.length})</h1>

      <div
        ref={parentRef}
        className="h-100 overflow-auto rounded-lg border"
      >
        <div
          style={{
            height: `${rowVirtualizer.getTotalSize()}px`,
            width: "100%",
            position: "relative",
          }}
        >
          {virtualItems.map((virtualRow) => {
            const user = users[virtualRow.index];

            return (
              <div
                key={user.id}
                className="absolute left-0 top-0 flex w-full items-center gap-4 border-b p-3"
                style={{
                  height: `${virtualRow.size}px`,
                  transform: `translateY(${virtualRow.start}px)`,
                }}
              >
                <div className="size-12 relative">
                  <Image
                    src={user.image}
                    alt={user.firstName}
                    fill
                    className="h-12 w-12 object-cover rounded-full"
                  />
                </div>

                <div>
                  <p className="font-semibold">
                    {user.firstName} {user.lastName}
                  </p>

                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>
            );
          })}
        </div>

        {isFetchingNextPage && (
          <p className="p-4 text-center">Loading more users...</p>
        )}

        {!hasNextPage && <p className="p-4 text-center">No more users!</p>}
      </div>
    </div>
  );
};

export default Album;
