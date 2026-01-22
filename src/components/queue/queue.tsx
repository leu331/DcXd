"use client";

import { Text, HStack, VStack, Grid, GridItem, Box, Progress, Button, Link } from "@chakra-ui/react";
import { Modal, ModalOverlay, ModalContent, ModalHeader, ModalCloseButton, ModalBody } from "@chakra-ui/modal";
import { EmptyData } from "../empty-data";
import { useCart, useQueue } from "@/hooks";
import { FormatDeliveryType } from "../../utils/formatDeliveryType";
import { Footer } from "../footer/footer";
import { FaHome } from "react-icons/fa";
import { useState, useEffect } from "react";
import { toaster } from "../ui/toaster";
import { Order } from "@/types";
import Image from "next/image";
import { getPaymentMethod } from "../../utils/getPaymentMethod";
import { useRouter, useSearchParams } from 'next/navigation';
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { updateOrderPriority } from "@/services/orders";
import { formatPriorityLabel } from "../../utils/formatPriorityLabel";
import { api } from "../../../utils/firebase/firebaseService";

interface QueueProps {
  orderId: string;
}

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

export const Queue = ({ orderId }: QueueProps) => {
  const { actualOrder, commonQueue, priorityQueue, mergedOrders, loading } =
    useQueue(orderId, ["PREPARING", "ON_THE_WAY"]);
  const { cart } = useCart();
  const searchParams = useSearchParams()

  const waiter = searchParams.get("waiter");  

  const [storedOrderId, setStoredOrderId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [storedOrderIds, setStoredOrderIds] = useState<string[]>([]);

  useEffect(() => {
    const ids = JSON.parse(localStorage.getItem("ORDER_IDS") || "[]");
    setStoredOrderIds(ids);
  }, []);

  useEffect(() => {
    const keys = ["checkoutFormData", "ORDER_KEY"];
    for (const key of keys) {
      const storedData = localStorage.getItem(key);
      if (storedData) {
        try {
          const parsedData = JSON.parse(storedData);
          if (parsedData.orderId) {
            setStoredOrderId(parsedData.orderId);
            break;
          }
        } catch (error) {
          console.error(`Erro ao parsear os dados de ${key}:`, error);
        }
      }
    }
  }, []);

  useEffect(() => {
    const fromCheckout = localStorage.getItem("FROM_CHECKOUT");
    if (fromCheckout) {
      toaster.create({
        title: "Pedido confirmado!",
        description: `Obrigado pela compra, logo logo seu pedido será produzido e enviado ❤`,
        type: "success",
      });
      localStorage.removeItem("FROM_CHECKOUT");
    }
  }, [actualOrder]);

  const verifyWaiter = async (waiterId: string) => {
    if (!waiterId) return false;  
  
    const waiterDocRef = doc(api, "waiters", waiterId);  // 
    const waiterDoc = await getDoc(waiterDocRef);
  
    return waiterDoc.exists();
  };

  const getOrderColor = (orderId: string) => {
    if (storedOrderIds.includes(orderId)) {
      return { bg: "secondary.500", color: "white" };
    }
    return { bg: "#F5F5F5", color: "black" };
  };

  const handleOrderClick = (order: any) => {
    const storedOrderIds = JSON.parse(localStorage.getItem("ORDER_IDS") || "[]");

    const isWaiter = waiter; 
    if (isWaiter) {
      setSelectedOrder(order)
      setIsModalOpen(true)
    }

    if (storedOrderIds.includes(order.id)) {
      setSelectedOrder(order);
      setIsModalOpen(true);
    }
  };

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

  if (!mergedOrders || mergedOrders.length === 0) {
    return <EmptyData dataName="Pedido" />;
  }

  return (
    <>
      <VStack gap={4} py={4} px={2} w="full" mx="auto" justify="space-between">
        <VStack gap={2} w="full" align="flex-start">
          <Text fontWeight="bold" fontSize="lg">
            Pedido atual
          </Text>
          {actualOrder ? (
            <HStack
              w="full"
              justifyContent="space-between"
              bg={getOrderColor(actualOrder.id).bg}
              color={getOrderColor(actualOrder.id).color}
              p={4}
              borderRadius="md"
              textAlign="center"
              onClick={() => handleOrderClick(actualOrder)}
              cursor="pointer"
            >
              <Text fontSize="sm">
                {actualOrder.id === storedOrderId ? "Meu pedido" : "Preparando"}
              </Text>
              <Text fontSize="md" fontWeight="bold">
                {actualOrder.orderNumber}
              </Text>
            </HStack>
          ) : (
            <Text color="gray.500">Nenhum pedido</Text>
          )}
        </VStack>
  
        <VStack gap={4} w="full" align="flex-start">
          <Text fontWeight="bold" fontSize="lg">
            Filas
          </Text>
  
          <Grid templateColumns="repeat(2, 1fr)" gap={4} w="full">
            <GridItem>
              <Box>
                <Text fontWeight="bold" mb={2}>
                  Comum
                </Text>
                <Box maxH="320px" overflowY="auto" mb={12}>
                  {commonQueue
                    .filter((order) => order.id !== actualOrder?.id)
                    .map((order) => {
                      const isMyOrder = storedOrderIds.includes(order.id);
                      return (
                        <HStack
                          key={order.id}
                          w="full"
                          justifyContent="space-between"
                          bg={getOrderColor(order.id).bg}
                          color={getOrderColor(order.id).color}
                          p={4}
                          mb={2}
                          borderRadius="md"
                          textAlign="center"
                          cursor="pointer"
                          _hover={{ bg: "gray.100" }}
                          onClick={() => handleOrderClick(order)}
                        >
                          <Text fontSize="sm">{isMyOrder ? "Meu pedido" : "Pedido"}</Text>
                          <Text fontSize="md" fontWeight="bold">
                            {order.orderNumber}
                          </Text>
                        </HStack>
                      );
                    })}
                </Box>
              </Box>
            </GridItem>
  
            <GridItem>
              <Box>
                <Text fontWeight="bold" mb={2}>
                  Prioridade
                </Text>
                <Box maxH="320px" overflowY="auto" mb={12}>
                  {priorityQueue.length === 0 ? (
                    <Text paddingTop={4} color="gray.500">Nenhum pedido</Text>
                  ) : (
                    <VStack gap={2}>
                      {priorityQueue
                        .filter((order) => order.id !== actualOrder?.id)
                        .map((order) => {
                          const isMyOrder = storedOrderIds.includes(order.id);
                          return (
                            <HStack
                              key={order.id}
                              w="full"
                              justifyContent="space-between"
                              bg={getOrderColor(order.id).bg}
                              color={getOrderColor(order.id).color}
                              p={4}
                              borderRadius="md"
                              textAlign="center"
                              cursor="pointer"
                              _hover={{ bg: "gray.100" }}
                              onClick={() => handleOrderClick(order)}
                            >
                              <Text fontSize="sm">{isMyOrder ? "Meu pedido" : "Pedido"}</Text>
                              <Text fontSize="md" fontWeight="bold">
                                {order.orderNumber}
                              </Text>
                            </HStack>
                          );
                        })}
                    </VStack>
                  )}
                </Box>
              </Box>
            </GridItem>
          </Grid>
        </VStack>
  
        {cart.length === 0 && (
          <Footer.Root>
            <Footer.Extra>
              <Button variant="solid" width="100%" size="md" color="white" asChild>
                <Link href={"/"}>
                  <HStack gap={2}>
                    <FaHome size={28} />
                    <Text>Home</Text>
                  </HStack>
                </Link>
              </Button>
            </Footer.Extra>
          </Footer.Root>
        )}
      </VStack>
  
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} isCentered>
        <ModalOverlay />
        <ModalContent
          display="flex"
          width="100%"
          maxWidth="500px"
          justifyContent="center"
          alignItems="center"
          mx="auto"
          height="90vh"
          bg="white"
          p={4}
        >
          <Box>
            <VStack p={4} w="full" alignItems="center" justifyContent="center">
              <Link href="/">
                <Image
                  src="/static/doce-xodo.svg"
                  alt="Logo"
                  width={135}
                  height={135}
                />
              </Link>
            </VStack>
          </Box>
  
          <Box borderRadius={8} w="full" maxH="80vh" overflowY="auto">
            <Box
              display="flex"
              w="100%"
              justifyContent="space-between"
              color="white"
              fontWeight="bold"
              px={4}
            />
  
            <ModalBody borderRadius={10} px={4} py={2} w="full">
              {selectedOrder ? (
                <>
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    w="full"
                    paddingInline={2}
                    position="sticky"
                    top={0}
                    zIndex={10}
                    background="white"
                  >
                    <Box w="full" display="flex" justifyContent="end">
                      <ModalCloseButton cursor="pointer" />
                    </Box>
                  </Box>
  
                  <Box w="full" mt={2}>
                    <Text color="#B84820" fontWeight="bold" display="flex" mb={2} justifyContent="center">
                      Detalhes do Pedido
                    </Text>
  
                    <Text paddingInline={2} fontWeight="bold" mt={2} mb={2} display="flex" gap={1}>
                      Número do Pedido:
                      <Text fontWeight="400">{selectedOrder.orderNumber}</Text>
                    </Text>
  
                    <Text display="flex" gap={1} paddingInline={2} fontWeight="bold" mb={2}>
                      Tipo de Entrega:
                      <Text fontWeight="400">{FormatDeliveryType(selectedOrder.orderType)}</Text>
                    </Text>
  
                    {waiter && (
                      <Box display="flex" justifyContent="space-between" pb={2} alignItems="center">
                        <Box display="flex" gap={1} paddingInline={2} alignItems="center" mt={2}>
                          <Text fontWeight="bold">Status:</Text>
                          <Text>{formatPriorityLabel(selectedOrder.isPriority)}</Text>
                        </Box>
                        <Box>
                          <Button
                            h={8}
                            onClick={async () => {
                              const isWaiterValid = await verifyWaiter(waiter);
                              if (!isWaiterValid) {
                                toaster.create({
                                  title: "Garçom não encontrado",
                                  type: "error",
                                });
                                return;
                              }
                              const updatedValue = !selectedOrder.isPriority;
                              await updateOrderPriority(selectedOrder.id, updatedValue);
                              setSelectedOrder({ ...selectedOrder, isPriority: updatedValue });
                            }}
                          >
                            Alterar Prioridade
                          </Button>
                        </Box>
                      </Box>
                    )}
                    <Text border="1px solid #DCDCDC"></Text>
                    <Box paddingBottom={2} mt={2} w="full">
                      <Text fontWeight="bold" color="#B84820" mb={2} paddingInline={2}>
                        Itens do Pedido:
                      </Text>
  
                      {selectedOrder.items.map((item, index) => {
                        const { bg, text } = orderStyles[selectedOrder.orderType];
  
                        return (
                          <Box
                            key={index}
                            borderRadius="md"
                            mb={2}
                            p={3}
                            w="full"
                            color="black"
                            display="flex"
                            justifyContent="space-around"
                            gap={2}
                            alignItems="center"
                          >
                            <Image
                              src={item.imageUrl}
                              alt={item.name}
                              width={80}
                              height={72}
                              priority
                              style={{ maxWidth: "100%", height: "auto" }}
                            />
  
                            <Box display="flex" flexDir="column" justifyContent="center">
                              <Text>{item.name}</Text>
                              <Text fontWeight="semibold" color="#008280">
                                R$ {item.price.toFixed(2).replace(".", ",")}
                              </Text>
                            </Box>
  
                            <Box>
                              <Text display="flex" gap={1} mb={1}>
                                Quantidade
                              </Text>
                              <Text display="flex" fontWeight="bold" justifyContent="center">
                                {item.quantity}
                              </Text>
                            </Box>
                          </Box>
                        );
                      })}
                    </Box>
                    <Text border="1px solid #DCDCDC"></Text>
                    <Box mt={4} w="full" mb={2}>
                      <Text fontWeight="bold" mb={2} color="#B84820">
                        Informações de Pagamento:
                      </Text>
  
                      <Text fontWeight="bold" mb={2} display="flex" gap={1}>
                        Método de Pagamento:
                        <Text fontWeight="400">
                          {getPaymentMethod(selectedOrder.methodPayment)}
                        </Text>
                      </Text>
                      <Text fontWeight="bold" mb={1} display="flex" gap={1}>
                        Total da Compra:
                        <Text fontWeight="400">
                          R$ {selectedOrder.total.toFixed(2).replace(".", ",")}
                        </Text>
                      </Text>
                    </Box>
                  </Box>
                </>
              ) : (
                <Text>Não conseguimos encontrar o seu pedido</Text>
              )}
            </ModalBody>
          </Box>
        </ModalContent>
      </Modal>
    </>
  );
}  
