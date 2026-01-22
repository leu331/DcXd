import { CartItem } from "@/types/CartItem";

export interface OrderWithOwner {
  id: string;
  methodPayment: "CREDIT_CARD" | "DEBIT_CARD" | "MONEY" | "PIX";
  orderType: "PICKUP" | "DELIVERY" | "IN_PLACE";
  owner: string;
  isPriority: boolean;
  phone: string;
  address: {
    lat: number;
    long: number
  };
  orderNumber: string;
  status: Status;
  items: CartItem[];
  total: number;
  change: number;
  createdAt: string;
  owned?: boolean;
  waiter?: string
  deviceToken?:string
}

export const StatusEnum = {
  PREPARING: "Preparando",
  DONE: "Finalizado",
  CANCELED: "Cancelado",
  DELIVERED: "Pronto",
  ON_THE_WAY: "A caminho",
} as const;

export type Status = keyof typeof StatusEnum;
