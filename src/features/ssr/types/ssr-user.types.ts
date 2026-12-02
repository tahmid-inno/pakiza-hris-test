export interface SsrUser {
  id: number;
  name: string;
  username: string;
  email: string;
  phone: string;
  address: {
    city: string;
  };
  company: {
    name: string;
  };
}

export interface UserCardProps {
  user: SsrUser;
}
