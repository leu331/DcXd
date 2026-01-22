import { CartItem } from "@/types/CartItem";

export interface Order {
  id: string;
  orderNumber?:number, 
  methodPayment: "CREDIT_CARD" | "DEBIT_CARD" | "MONEY" | "PIX";
  orderType: "PICKUP" | "DELIVERY" | "IN_PLACE";
  address: {
    lat: number | string;
    long: number | string;
  }
  items: CartItem[];
  name: string;
  change: number;
  phone: string;
  isPriority: boolean;
  total: number
  waiterId?: string
  observation?: string
  owner?: string
  deviceToken: string
}
