"use client";

import { Provider } from "@/components/ui/provider";
import {
  CartProvider,
  CategoriesProvider,
  OrdersProvider,
  ProductsProvider,
} from "@/hooks";
import { Toaster } from "@/components/ui/toaster";
import { useMessaging } from "@/hooks/useMessaging";

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  useMessaging()

  return (
    <Provider>
      <OrdersProvider>
        <CartProvider>
          <CategoriesProvider>
            <ProductsProvider>{children}</ProductsProvider>
          </CategoriesProvider>
        </CartProvider>
      </OrdersProvider>
      <Toaster />
    </Provider>
  );
}
