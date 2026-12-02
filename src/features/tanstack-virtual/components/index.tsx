"use client";

import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

type User = {
  id: number;
  name: string;
  email: string;
};

const users: User[] = Array.from({ length: 10000 }, (_, index) => ({
  id: index + 1,
  name: `User ${index + 1}`,
  email: `user${index + 1}@example.com`,
}));

const VirtualUsers = () => {
  const parentRef = useRef<HTMLDivElement>(null);

  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: users.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 70,
    overscan: 5,
  });

  return (
    <div ref={parentRef} className="h-125 overflow-auto border rounded-lg">
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => {
          const user = users[virtualItem.index];
          

          return (
            <div
              key={user.id}
              className="absolute top-0 left-0 w-full border-b p-3"
              style={{
                height: `${virtualItem.size}px`,
                transform: `translateY(${virtualItem.start}px)`,
              }}
            >
              <h3 className="font-semibold">{user.name}</h3>

              <p className="text-sm text-gray-500">{user.email}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VirtualUsers;
