import { Badge } from "@/components/ui/badge";
import { getSsrUsers } from "../../api/ssr.server";
import UserCard from "./user-card";

const UsersSection = async () => {
  const users = await getSsrUsers();

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Users
          </h1>
          <p className="text-sm text-muted-foreground">
            Server-side fetched directory
          </p>
        </div>
        <Badge variant="secondary">{users?.length} users</Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {users?.map((user) => (
          <UserCard key={user.id} user={user} />
        ))}
      </div>
    </section>
  );
};

export default UsersSection;
