"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Text,
  HStack,
  VStack,
  Grid,
  GridItem,
  Box,
  Progress,
  IconButton,
  Button,
} from "@chakra-ui/react";
import { OrderWithOwner, Status, StatusEnum } from "@/types";
import { updateOrderStatus } from "@/services/orders";
import { EmptyData } from "@/components/empty-data";
import { useQueue } from "@/hooks";
import { OrderDetails } from "../order-details";
import { IoClose } from "react-icons/io5";
import { Footer } from "../footer/footer";
import { FaHome } from "react-icons/fa";
import { useRouter } from "next/navigation";

const orderStyles = {
  IN_PLACE: {
    bg: "gray.100",
    bgLight: "gray.50",
    text: "black",
    textSecondary: "black",
    colorPalette: "gray",
    label: "Local",
  },
  PICKUP: {
    bg: "sun.400",
    bgLight: "sun.50",
    text: "black",
    colorPalette: "orange",
    textSecondary: "black",
    label: "Retirar",
  },
  DELIVERY: {
    bg: "secondary.500",
    bgLight: "secondary.50",
    text: "white",
    colorPalette: "teal",
    textSecondary: "black",
    label: "Delivery",
  },
};

export const statusList: Status[] = Object.keys(StatusEnum) as Status[];

export const QueueAdmin = () => {
  const searchParams = useSearchParams();
  const secretCode = searchParams.get("pass");
  const [lastServedType, setLastServedType] = useState<"common" | "priority" | null>(null);
  const [actualOrder, setActualOrder] = useState<OrderWithOwner | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithOwner | null>(null);

  const router = useRouter()

  const waiterId = searchParams.get("waiter");

  const validStatusesForQueue = statusList.filter(
    (status) => status !== "DONE"
  );

  function backToHome () {
    router.push(`/?waiter=${waiterId}`);
  }

  const { commonQueue, priorityQueue, loading } = useQueue(
    undefined,
    validStatusesForQueue
  );

  useEffect(() => {
    if (!loading) {
      const next = getNextOrder();
  
      setActualOrder((prev) => {
        if (prev?.id !== next?.id) {
          return next;
        }
        return prev;
      });
    }
  }, [commonQueue, priorityQueue, lastServedType, loading]);
  

  function getNextOrder(): OrderWithOwner | null {
    if (!commonQueue.length && !priorityQueue.length) return null;

    if (lastServedType === "common") {
      return priorityQueue[0] ?? commonQueue[0]; 
    }

    if (lastServedType === "priority") {
      return commonQueue[0] ?? priorityQueue[0];
    }

    return commonQueue[0] ?? priorityQueue[0];
  }

  if (secretCode !== "123456") {
    return (
      <VStack gap={4} py={4} px={2} w="full" mx="auto" justify="space-between">
        <Text fontSize="lg">Acesso apenas para administradores</Text>
      </VStack>
    );
  }
  

  if (loading) {
    return (
      <Box>
        <Progress.Root mt={2} size="xs" w="full" value={null}>
          <Progress.Track bg="primary.500">
            <Progress.Range />
          </Progress.Track>
        </Progress.Root>
      </Box>
    );
  }

  if (!actualOrder) {
    return <EmptyData dataName="Pedido" />;
  }

  const orderDone = async (order: OrderWithOwner) => {
    await updateOrderStatus(order.id, "DONE");
  
    setActualOrder(null); 
  
    if (lastServedType === "common") {
      setLastServedType("priority");
    } else {
      setLastServedType("common");
    }
  };

  const orderDelivered = async (order: OrderWithOwner) => {
    // Marca o pedido como "DELIVERED"
    await updateOrderStatus(order.id, "DELIVERED");
  
    setActualOrder(null); // Libera o slot para o próximo pedido
  
    if (lastServedType === "common") {
      setLastServedType("priority");
    } else {
      setLastServedType("common");
    }
  };
  
  

  const filteredStatusList = statusList.filter((status) => status !== "DELIVERED");

  const renderOrder = ({ order }: { order: OrderWithOwner }) => {
    const { bg, text, label } = orderStyles[order.orderType];
    return (
      <HStack
        onClick={() => setSelectedOrder(order)}
        w="full"
        justifyContent="space-between"
        bg={bg}
        color={text}
        p={4}
        borderRadius="sm"
        cursor="pointer"
      >
        <Text fontSize="sm">{label}</Text>
        <Text fontSize="md" fontWeight="bold">
          {order.orderNumber}
        </Text>
      </HStack>
    );
  };

  return (
    <VStack>
       <VStack gap={4} py={4} px={2} w="full" mx="auto" justify="space-between">
      <VStack gap={2} w="full" align="flex-start">
        <Text fontWeight="bold" fontSize="lg">
          Pedido atual
        </Text>
        <OrderDetails
          title="Finalizado"
          order={actualOrder}
          filteredStatusList={filteredStatusList}
          orderStyles={orderStyles}
          orderDone={orderDone}
          isCurrent={true}
          orderDelivered={orderDelivered}
        />
      </VStack>

      {selectedOrder ? (
        <VStack gap={2} w="full" align="flex-start" >
          <HStack w="full" justifyContent="space-between">
            <Text fontWeight="bold" fontSize="lg">
              Pedido selecionado
            </Text>
            <IconButton
              rounded="md"
              onClick={() => setSelectedOrder(null)}
              size="xs"
            >
              <IoClose />
            </IconButton>
          </HStack>
          <OrderDetails
          title="Finalizado"
            order={selectedOrder}
            filteredStatusList={filteredStatusList}
            orderStyles={orderStyles}
            orderDone={orderDone}
            orderDelivered={orderDelivered}
            isCurrent={true}
          />
        </VStack>
      ) : null}

      <VStack gap={4} w="full" align="flex-start">
        <Text fontWeight="bold" fontSize="lg">
          Filas
        </Text>
        <Grid templateColumns="repeat(2, 1fr)" gap={4} w="full">
          <GridItem>
            <Text fontWeight="bold" mb={2}>
              Comum
            </Text>
            {commonQueue.length === 0 ? (
              <Text></Text>
            ) : (
              <Box maxH="320px" overflowY="auto">
                 <VStack gap={2} >
                 {commonQueue
  .filter((order) => order.id !== actualOrder?.id)
  .map((order) => renderOrder({ order }))}
              </VStack>
              </Box>
             
            )}
          </GridItem>
          <GridItem>
            <Text fontWeight="bold" mb={2}>
              Prioridade
            </Text>
            {priorityQueue.length === 0 ? (
              <Text></Text>
            ) : (
              <Box maxH="320px" overflowY="auto">
                  <VStack gap={2}>
                  {priorityQueue
  .filter((order) => order.id !== actualOrder?.id)
  .map((order) => renderOrder({ order }))}
              </VStack>
              </Box>
            
            )}
          </GridItem>
        </Grid>
      </VStack>
    </VStack>
            <Footer.Extra>
               {waiterId && (
                  <HStack paddingInline={4} width="full">
                    <Button  width="100%" size="md" color="white" asChild onClick={backToHome}>
                        <HStack gap={2}>
                            <FaHome size={14}/>
                            <Text>Home</Text>
                        </HStack>
                    </Button>
                </HStack>  
                )}
            </Footer.Extra>
    </VStack>
   
  );
};
