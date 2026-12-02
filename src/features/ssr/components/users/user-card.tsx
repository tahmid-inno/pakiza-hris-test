import { Building2, Mail, MapPin, Phone } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { UserCardProps } from "../../types/ssr-user.types";

const UserCard = ({ user }: UserCardProps) => {
  return (
    <Card className="gap-3 py-5">
      <CardHeader>
        <CardTitle>{user.name}</CardTitle>
        <CardDescription>@{user.username}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Mail className="size-4 shrink-0 text-primary" />
          <span className="truncate">{user.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="size-4 shrink-0 text-primary" />
          <span className="truncate">{user.phone}</span>
        </div>
        <div className="flex items-center gap-2">
          <Building2 className="size-4 shrink-0 text-primary" />
          <span className="truncate">{user.company.name}</span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-primary" />
          <span className="truncate">{user.address.city}</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserCard;
