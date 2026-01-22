"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { getOrders } from "@/services/orders";
import { OrderWithOwner } from "@/types";

interface OrdersContextProps {
  Orders: OrderWithOwner[];
  loading: boolean;
  error: Error | null;
}

const OrdersContext = createContext<OrdersContextProps | undefined>(undefined);

export const OrdersProvider = ({ children }: { children: ReactNode }) => {
  const [Orders, setOrders] = useState<OrderWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const OrdersList = await getOrders();
        setOrders(OrdersList);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  return (
    <OrdersContext.Provider value={{ Orders, loading, error }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => {
  const context = useContext(OrdersContext);
  if (context === undefined) {
    throw new Error("useOrders must be used within a OrdersProvider");
  }
  return context;
};
