export interface UserWithRole {
  id: string;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  role: "ADMIN" | "SELLER" | "CUSTOMER";
  createdAt?: string;
}
