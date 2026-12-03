import type { UsersResponse } from "../types/user.type";

const BASE_URL = "https://dummyjson.com";

const getUsers = async (
  skip: number = 0,
  limit: number = 30,
): Promise<UsersResponse> => {
  const response = await fetch(`${BASE_URL}/users?limit=${limit}&skip=${skip}`);

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  return response.json();
};

export default getUsers;
