import { Suspense } from "react";
import UsersSection from "./users/users-section";
import UsersSkeleton from "./users/users-skeleton";

const SsrUsers = () => {
  return (
    <Suspense fallback={<UsersSkeleton />}>
      <UsersSection />
    </Suspense>
  );
};

export default SsrUsers;
