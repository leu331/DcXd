import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  Timestamp,
  where,
  runTransaction,
  onSnapshot,
  increment,
} from "firebase/firestore";
import { api } from "../../utils/firebase/firebaseService";
import { Order } from "@/types/Order";
import { OrderWithOwner } from "@/types/OrderWithOwner";

const PAYMENT_METHOD_COUNTER_DOC = "counters/paymentMethods";

type PaymentMethod = "CREDIT_CARD" | "PIX" | "MONEY" | "DEBIT_CARD";

export async function updateTopItemsCounter(items: { productId: string; quantity: number }[]) {
  try {
    const counterRef = doc(api, "counters", "topItemsDaily"); 
    const globalCounterRef = doc(api, "counters", "topItemsEver"); 

    await runTransaction(api, async (transaction) => {
      items.forEach(({ productId, quantity }) => {
        transaction.update(counterRef, {
          [productId]: increment(quantity),
        });
      });

      items.forEach(({ productId, quantity }) => {
        transaction.update(globalCounterRef, {
          [productId]: increment(quantity),
        });
      });
    });
  } catch (error) {
    console.error("Erro ao atualizar contador de top items:", error);
  }
}

export async function resetDailyCounterIfNeeded() {
  const counterRef = doc(api, "counters", "topItemsDaily");

  try {
    const today = new Date().toISOString().split("T")[0];
    await setDoc(counterRef, {
      lastResetDate: today
    });
  } catch (error) {
    console.error("Erro ao resetar o contador diário:", error);
  }
}


export function scheduleDailyReset() {
  const now = new Date();
  const nextMidnight = new Date(now.setHours(24, 0, 0, 0)); 
  const timeToWait = nextMidnight.getTime() - Date.now();

  setTimeout(async () => {
   
        await resetDailyCounterIfNeeded(); 
    await resetDailyPaymentMethodCounter(); 

    scheduleDailyReset();
  }, timeToWait);
}

export async function updatePaymentCounter(paymentMethod: PaymentMethod): Promise<void> {
  const dailyCounterRef = doc(api, "counters", "paymentMethodsDaily");
  const everCounterRef = doc(api, "counters", "paymentMethodsEver");

  const currentDate = new Date().toISOString().split("T")[0];

  await runTransaction(api, async (transaction) => {
    const dailyDoc = await transaction.get(dailyCounterRef);
    const everDoc = await transaction.get(everCounterRef);

    if (!dailyDoc.exists()) {
      transaction.set(dailyCounterRef, {
        CREDIT_CARD: 0,
        PIX: 0,
        MONEY: 0,
        DEBIT_CARD: 0,
        lastResetDate: currentDate,
      });
    }

    if (!everDoc.exists()) {
      transaction.set(everCounterRef, {
        CREDIT_CARD: 0,
        PIX: 0,
        MONEY: 0,
        DEBIT_CARD: 0,
      });
    }

    transaction.set(dailyCounterRef, {
      [paymentMethod]: increment(1),
    }, { merge: true });

    transaction.set(everCounterRef, {
      [paymentMethod]: increment(1),
    }, { merge: true });
  });
}

export async function fetchDailyPaymentMethods() {
  const counterRef = doc(api, "counters", "paymentMethodsDaily");
  const counterDoc = await getDoc(counterRef);

  const counters = {
    CREDIT_CARD: 0,
    PIX: 0,
    MONEY: 0,
    DEBIT_CARD: 0,
  };

  if (counterDoc.exists()) {
    const data = counterDoc.data();

    counters.CREDIT_CARD = data?.CREDIT_CARD || 0;
    counters.PIX = data?.PIX || 0;
    counters.MONEY = data?.MONEY || 0;
    counters.DEBIT_CARD = data?.DEBIT_CARD || 0;
  }

  return counters;
}

export async function fetchAllTimePaymentMethods() {
  const counterRef = doc(api, "counters", "paymentMethodsEver");
  const counterDoc = await getDoc(counterRef);

  const counters = {
    CREDIT_CARD: 0,
    PIX: 0,
    MONEY: 0,
    DEBIT_CARD: 0,
  };

  if (counterDoc.exists()) {
    const data = counterDoc.data();

    counters.CREDIT_CARD = data?.CREDIT_CARD || 0;
    counters.PIX = data?.PIX || 0;
    counters.MONEY = data?.MONEY || 0;
    counters.DEBIT_CARD = data?.DEBIT_CARD || 0;
  }

  return counters;
}

export async function resetDailyPaymentMethodCounter() {
  const counterRef = doc(api, "counters", "paymentMethodsDaily");

  try {
    await setDoc(counterRef, {
      CREDIT_CARD: 0,
      PIX: 0,
      MONEY: 0,
      DEBIT_CARD: 0,
    });
  } catch (error) {
    console.error("Erro ao resetar contador de métodos de pagamento diário:", error);
  }
}

const ORDER_COUNTER_DOC = "counters/orders";

export async function getNextOrderNumber(): Promise<string> {
  const counterRef = doc(api, ORDER_COUNTER_DOC);

  return await runTransaction(api, async (transaction) => {
    const counterDoc = await transaction.get(counterRef);
    let newOrderNumber = 1;
    const today = new Date().toISOString().split("T")[0]; 

    if (counterDoc.exists()) {
      const data = counterDoc.data();
      const lastDate = data?.lastResetDate;
      const lastOrderNumber = data?.lastOrderNumber || 0;

      if (lastDate === today) {
        newOrderNumber = lastOrderNumber + 1;
      }
    }

    transaction.set(counterRef, {
      lastOrderNumber: newOrderNumber,
      lastResetDate: today,
    });

    return String(newOrderNumber).padStart(3, "0");
  });
}



export async function createOrder(order: Order): Promise<void> {
  const orderRef = doc(collection(api, "orders"), order.id);

  const orderNumber = await getNextOrderNumber();
  await updatePaymentCounter(order.methodPayment);

  await setDoc(orderRef, {
    name: order.name,
    phone: order.phone,
    method_payment: order.methodPayment,
    order_type: order.orderType,
    observation: order.observation,
    order_number: orderNumber,
    address: {
      lat: order.address.lat,
      long: order.address.long
    },
    status: "PREPARING",
    change: order.change,
    created_at: Timestamp.now(),
    is_priority: order.isPriority,
    total: order.total,
    items: order.items.map(item => ({
      product_id: doc(api, "products", item.productId),
      quantity: item.quantity,
      name: item.name,
      price: item.price
    })),
    ...(order.waiterId && { waiter: order.waiterId }),
    deviceToken: order.deviceToken
  });

  await updateTopItemsCounter(
    order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    }))
  );
}
type ProductData = {
  name: string;
  price: number;
};

type CategoryData = {
  image_url: string;
};

type OrderItem = {
  name: string;
  price: string;
  quantity: number;
  product_id: string
  category_id: string
};

export async function getOrderById(
  orderId: string
): Promise<OrderWithOwner | null> {
  const orderDoc = await getDoc(doc(api, "orders", orderId));
  if (!orderDoc.exists()) return null;

  const orderData = orderDoc.data();
  
  const items: OrderItem[] = orderData.items || [];

  const validItems = await Promise.all(
    items.map(async (item: OrderItem) => {
      const productRef = item.product_id ? doc(api, "products", item.product_id) : null;
      const productDoc = productRef ? await getDoc(productRef) : null;
      const productData: ProductData = productDoc?.exists() 
        ? (productDoc.data() as ProductData) 
        : { name: "", price: 0 };
  
      const categoryRef = item.category_id 
        ? doc(api, "categories", item.category_id) 
        : null;
      const categoryDoc = categoryRef ? await getDoc(categoryRef) : null;
      const categoryData: CategoryData = categoryDoc?.exists() 
        ? (categoryDoc.data() as CategoryData) 
        : { image_url: "" };
  
      return {
        productId: productDoc?.id || "",
        quantity: item.quantity,
        name: productData.name,
        imageUrl: categoryData.image_url,
        price: productData.price,
      };
    })
  );
  const filteredItems = validItems.filter((item) => item !== null);

  return {
    id: orderDoc.id,
    phone: orderData.phone,
    methodPayment: orderData.method_payment,
    orderType: orderData.order_type,
    owner: orderData.name,
    isPriority: orderData.is_priority,
    address: orderData.address,
    orderNumber: orderData.order_number,
    status: orderData.status,
    items: filteredItems,
    total: orderData.total,
    change: orderData.change,
    createdAt: orderData.created_at.toDate().toISOString(),
    waiter: orderData.waiter,
    deviceToken: orderData.deviceToken
  };
}


export async function getOrders(): Promise<OrderWithOwner[]> {
  const ordersCollectionRef = collection(api, "orders");
  const ordersSnapshot = await getDocs(ordersCollectionRef);

  type ProductData = { name: string; price: number };
  type CategoryData = { image_url: string };

  const orders = await Promise.all(
    ordersSnapshot.docs.map(async (orderDoc) => {
      const data = orderDoc.data();
      const orderRef = doc(api, "orders", orderDoc.id);

      const itemsQuery = query(
        collection(api, "order_product_items"),
        where("order_id", "==", orderRef)
      );
      const itemsSnapshot = await getDocs(itemsQuery);

      const items = await Promise.all(
        itemsSnapshot.docs.map(async (itemDoc) => {
          const itemData = itemDoc.data();

          if (!itemData?.product_id || !itemData?.quantity) {
            console.warn(
              `Invalid item data in order ${orderDoc.id}:`,
              itemData
            );
            return null;
          }

          const productDoc = await getDoc(itemData.product_id);
          const productData = productDoc.exists()
            ? (productDoc.data() as ProductData)
            : { name: "", price: 0 };

          const categoryDoc = itemData.category_id
            ? await getDoc(itemData.category_id)
            : null;
          const categoryData = categoryDoc?.exists()
            ? (categoryDoc.data() as CategoryData)
            : { image_url: "" };

          return {
            productId: productDoc?.id || "",
            quantity: itemData.quantity,
            name: productData.name,
            imageUrl: categoryData.image_url,
            price: productData.price,
          };
        })
      );

      const validItems = items.filter((item) => item !== null) as {
        productId: string;
        quantity: number;
        name: string;
        imageUrl: string;
        price: number;
      }[];

      return {
        id: orderDoc.id,
        methodPayment: data.method_payment,
        orderType: data.order_type,
        owner: data.name,
        isPriority: data.is_priority,
        address: data.address,
        phone: data.phone,
        orderNumber: data.order_number,
        status: data.status,
        items: validItems,
        total: data.total,
        change: data.change,
        createdAt: data.created_at.toDate().toISOString(),
      };
    })
  );

  return orders;
}

export function subscribeToOrders(
  onOrdersUpdate: (orders: OrderWithOwner[]) => void,
  onError?: (error: Error) => void
) {
  const ordersCollectionRef = collection(api, "orders");

  return onSnapshot(
    ordersCollectionRef,
    async (ordersSnapshot) => {
      try {
        const orders = await Promise.all(
          ordersSnapshot.docs.map(async (orderDoc) => {
            const data = orderDoc.data();

            const items = await Promise.all(
              (data.items || []).map(async (item: any) => {
                const productDoc = await getDoc(item.product_id);
                const productData = productDoc.exists()
                  ? (productDoc.data() as { name: string; price: number; category_id?: any })
                  : { name: "", price: 0 };

                let imageUrl = "";
                if (productData.category_id) {
                  const categoryDoc = await getDoc(productData.category_id);
                  if (categoryDoc.exists()) {
                    const categoryData = categoryDoc.data() as { image_url: string };
                    imageUrl = categoryData.image_url;
                  }
                }

                return {
                  productId: productDoc.id,
                  quantity: item.quantity,
                  name: productData.name,
                  imageUrl,
                  price: productData.price,
                };
              })
            );

            return {
              id: orderDoc.id,
              methodPayment: data.method_payment,
              orderType: data.order_type,
              owner: data.name,
              isPriority: data.is_priority,
              address: data.address,
              phone: data.phone,
              orderNumber: data.order_number,
              status: data.status,
              total: data.total,
              change: data.change,
              createdAt: data.created_at.toDate().toISOString(),
              items,
            };
          })
        );

        onOrdersUpdate(orders);
      } catch (error) {
        console.error("Error processing orders:", error);
        if (onError) {
          onError(error as Error);
        }
      }
    },
    (error) => {
      console.error("Error subscribing to orders:", error);
      if (onError) {
        onError(error as Error);
      }
    }
  );
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderWithOwner["status"]
): Promise<void> {
  const orderRef = doc(api, "orders", orderId);
  await setDoc(orderRef, { status }, { merge: true });
}

export async function updateOrderPriority(
  orderId: string,
  isPriority: boolean
): Promise<void> {
  const orderRef = doc(api, "orders", orderId);
  await setDoc(orderRef, { is_priority: isPriority }, { merge: true });
}
