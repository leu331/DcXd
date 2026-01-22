"use client";

import { useEffect, useState } from "react";
import { OrderWithOwner } from "@/types";
import { subscribeToOrders, updateOrderStatus } from "@/services/orders";

export interface QueueData {
  mergedOrders: OrderWithOwner[];
  actualOrder: OrderWithOwner | null;
  commonQueue: OrderWithOwner[];
  priorityQueue: OrderWithOwner[];
  orderPositions: Record<string, number>;
  loading: boolean;
  finishOrder: (order: OrderWithOwner) => Promise<void>;
}

export const useQueue = (
  orderId?: string,
  validStatuses?: string[]
): QueueData => {
  const [orders, setOrders] = useState<OrderWithOwner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToOrders(
      (updatedOrders: OrderWithOwner[]) => {
        setOrders(updatedOrders);
        setLoading(false);
      },
      () => {
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  // Normaliza os pedidos e os ordena pelo número do pedido (orderNumber)
  const normalizedOrders = orders
    .map((order) => ({
      ...order,
      owned: orderId ? order.id === orderId : undefined,
    }))
    .sort((a, b) => Number(a.orderNumber) - Number(b.orderNumber));

  const filteredOrders = validStatuses
    ? normalizedOrders.filter((order) => validStatuses.includes(order.status))
    : normalizedOrders;

  const commonOrders = filteredOrders.filter((order) => !order.isPriority);
  const priorityOrders = filteredOrders.filter((order) => order.isPriority);

  const intercalateOrders = (
    common: OrderWithOwner[],
    priority: OrderWithOwner[]
  ): OrderWithOwner[] => {
    const interlaced: OrderWithOwner[] = [];
    let i = 0;
    let j = 0;
    while (i < common.length || j < priority.length) {
      if (i < common.length) {
        interlaced.push(common[i]);
        i++;
      }
      if (j < priority.length) {
        interlaced.push(priority[j]);
        j++;
      }
    }
    return interlaced;
  };

  const mergedOrders = intercalateOrders(commonOrders, priorityOrders);

  const actualOrder = mergedOrders[0] || null;

  const orderPositions = mergedOrders.reduce(
    (acc, order, index) => {
      acc[order.id] = index + 1;
      return acc;
    },
    {} as Record<string, number>
  );

  const finishOrder = async (order: OrderWithOwner) => {
    await updateOrderStatus(order.id, "DONE");

    const newCommonOrders = commonOrders.filter((item) => item.id !== order.id);
    const newPriorityOrders = priorityOrders.filter(
      (item) => item.id !== order.id
    );

    const newMergedOrders = intercalateOrders(newCommonOrders, newPriorityOrders);
    setOrders(newMergedOrders);  
  };

  return {
    mergedOrders,    
    actualOrder,     
    commonQueue: commonOrders,  
    priorityQueue: priorityOrders,  
    orderPositions, 
    loading,       
    finishOrder,    
  };
};
