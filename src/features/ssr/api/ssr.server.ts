import type { SsrUser } from "../types/ssr-user.types";

export const getSsrUsers = async (): Promise<SsrUser[]> => {
  const res = await fetch("https://jsonplaceholder.typicode.com/users", {cache: "force-cache"});

  if (!res.ok) {
    throw new Error(`Failed to fetch users (${res.status})`);
  }

  return res.json();
};
