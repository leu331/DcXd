"use client"

import { useState, useEffect } from "react"
import {
  VStack,
  Box,
  Button,
  Text,
  Input,
  Progress,
  SimpleGrid,
} from "@chakra-ui/react"
import { collection, getDoc, doc } from "firebase/firestore"
import { api } from "../../../utils/firebase/firebaseService"
import { toaster } from "../ui/toaster"
import { MotoboyData } from "@/types/MotoboyData"
import { Footer } from "../footer/footer"
import { useRouter } from "next/navigation"
import { OrderWithOwner } from "@/types"
import { useQueue } from "@/hooks"
import { EmptyData } from "@/components/empty-data"
import { OrderDetails } from "../order-details"
import { updateOrderStatus } from "@/services/orders"

export const Motoboy = () => {
  const [pin, setPin] = useState("")
  const [motoboyData, setMotoboyData] = useState<MotoboyData | null>(null)
  const [deliveryOrders, setDeliveryOrders] = useState<OrderWithOwner[]>([])
  const [selectedOrder, setSelectedOrder] = useState<OrderWithOwner | null>(null)

  const { mergedOrders, loading } = useQueue("DELIVERY", ["DELIVERED"])
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      setDeliveryOrders(mergedOrders)
    }
  }, [mergedOrders, loading])

  if (loading) {
    return (
      <Box>
        <Progress.Root mt={2} size="xs" w="full" value={null}>
          <Progress.Track bg="primary.500">
            <Progress.Range />
          </Progress.Track>
        </Progress.Root>
      </Box>
    )
  }

  if (deliveryOrders.length === 0) {
    return <EmptyData dataName="Pedidos entregues" />
  }

  function logout() {
    setMotoboyData(null)
    router.refresh()
  }

  async function handleCheckPin() {
    try {
      const docRef = doc(api, "motoboys", pin)
      const docSnap = await getDoc(docRef)

      if (docSnap.exists()) {
        setMotoboyData(docSnap.data() as MotoboyData)
        toaster.create({
          title: "Acesso liberado, seja bem vindo!",
          type: "success",
          duration: 4000,
        })
      } else {
        setMotoboyData(null)
        toaster.create({
          title: "Acesso negado, motoboy não foi encontrado!",
          type: "error",
          duration: 4000,
        })
      }
    } catch (error) {
      console.error("Erro ao verificar o PIN:", error)
      toaster.create({
        title: "Erro ao verificar o PIN",
        type: "error",
        duration: 4000,
      })
    }
  }

  const commonOrders = deliveryOrders.filter((order) => !order.isPriority)
  const priorityOrders = deliveryOrders.filter((order) => order.isPriority)

  return (
    <VStack h="80vh" overflowY="auto" overflowX="hidden">
      {!motoboyData ? (
        <>
          <Box
            display="flex"
            flexDir="column"
            justifyContent="center"
            alignItems="center"
            h="60vh"
          >
            <Text fontSize="xl" mb={2}>Digite o seu PIN de acesso</Text>
            <Input
              placeholder="PIN"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              w="100%"
            />
          </Box>

          <Footer.Root>
            <Footer.Extra>
              <Button w="100%" colorScheme="blue" onClick={handleCheckPin}>
                Acessar
              </Button>
            </Footer.Extra>
          </Footer.Root>
        </>
      ) : (
        <Box textAlign="center">
          <VStack mt={4} gap={4} align="stretch" w="full" h="80vh" pb={10}>
            <Text fontSize="lg" fontWeight="bold" marginRight="auto">
              Pedidos para entrega
            </Text>

            {selectedOrder && (
              <Box mt={0} borderRadius="md">
                <OrderDetails
                title="Finalizado"
                  order={selectedOrder}
                  filteredStatusList={[]}
                  isMotoboy={true}
                  orderStyles={{
                    DELIVERY: {
                      bg: "#F0F0F0",
                      bgLight: "secondary.50",
                      text: "black",
                      colorPalette: "teal",
                      textSecondary: "black",
                      label: "Delivery",
                    },
                    IN_PLACE: {
                      bg: "#F0F0F0",
                      bgLight: "secondary.50",
                      text: "black",
                      colorPalette: "teal",
                      textSecondary: "black",
                      label: "In_Place",
                    },
                    PICKUP: {
                      bg: "#F0F0F0",
                      bgLight: "secondary.50",
                      text: "black",
                      colorPalette: "teal",
                      textSecondary: "black",
                      label: "Pickup",
                    },
                  }}
                  orderDone={async (order) => {
                    await updateOrderStatus(order.id, "DONE")
                  }}
                  isCurrent={true}
                />
              </Box>
            )}

            <SimpleGrid columns={2} gap={4} w="full" alignItems="start">
              <VStack align="stretch" gap={2}>
                <Text
                  fontSize="md"
                  marginRight="auto"
                  fontWeight="semibold"
                  color="gray.700"
                >
                  Comum
                </Text>
                {commonOrders.map((order) => (
                  <VStack key={order.id} maxH="350px" overflowY="auto">
                    <Box
                      border="1px solid"
                      borderColor="gray.200"
                      borderRadius="md"
                      p={4}
                      cursor="pointer"
                      onClick={() => setSelectedOrder(order)}
                      display="flex"
                      justifyContent="space-between"
                      gap="40px"
                    >
                      <Text fontSize="md">
                        Pedido
                      </Text>
                      <Text fontSize="md" fontWeight="bold">
                        {order.orderNumber}
                      </Text>
                    </Box>
                  </VStack>
                ))}
              </VStack>

              <VStack align="stretch" gap={2}>
                <Text fontSize="md" fontWeight="bold" marginRight="auto">
                  Prioridade
                </Text>
                {priorityOrders.map((order) => (
                  <Box
                    key={order.id}
                    border="1px solid"
                    borderColor="gray.200"
                    borderRadius="md"
                    p={4}
                    cursor="pointer"
                    onClick={() => setSelectedOrder(order)}
                    display="flex"
                    justifyContent="space-between"
                  >
                    <Text fontSize="md">
                      Pedido
                    </Text>
                    <Text fontSize="md" fontWeight="bold">
                      {order.orderNumber}
                    </Text>
                  </Box>
                ))}
              </VStack>
            </SimpleGrid>
          </VStack>
        </Box>
      )}
    </VStack>
  )
}
