"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import getUsers from "../api/albums.api";

const useUsers = () => {
  return useInfiniteQuery({
    queryKey: ["users"],

    queryFn: ({ pageParam }) => getUsers(pageParam, 30),

    initialPageParam: 0,

    getNextPageParam: (lastPage) => {
      const nextSkip = lastPage.skip + lastPage.limit;

      return nextSkip < lastPage.total ? nextSkip : undefined;
    },
  });
};

export default useUsers;
