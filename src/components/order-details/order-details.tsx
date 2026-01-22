import { Text, HStack, VStack, Center, Box } from "@chakra-ui/react";
import { Button } from "../ui/button";
import { updateOrderStatus, updateOrderPriority } from "@/services/orders";
import { Switch } from "../ui/switch";
import {
  MenuContent,
  MenuItem,
  MenuRoot,
  MenuTrigger,
} from "@/components/ui/menu";
import { OrderWithOwner, StatusEnum } from "@/types";
import Link from "next/link";
import { FormatPaymentMethod } from "../../utils/formatPaymentMethod";
import { getFirstAndLastName } from "../../utils/getFirstAndLastName";

interface OrderDetailsProps {
  order: OrderWithOwner;
  filteredStatusList: (keyof typeof StatusEnum)[]; 
  orderDone: (order: OrderWithOwner) => Promise<void>;
  orderDelivered?: (order: OrderWithOwner) => Promise<void>; // Adicionando a função orderDelivered
  orderStyles: Record<
    string,
    {
      bg: string;
      text: string;
      label: string;
      bgLight: string;
      textSecondary: string;
      colorPalette: string;
    }
  >;
  isCurrent?: boolean;
  isMotoboy?: boolean;
  title: string;
}

export const OrderDetails = ({
  order,
  filteredStatusList,
  orderDone,
  orderDelivered, // Recebendo a função orderDelivered
  orderStyles,
  isCurrent = false,
  isMotoboy = false,
  title,
}: OrderDetailsProps) => {
  const { bg, text, label, bgLight, textSecondary, colorPalette } =
    orderStyles[order.orderType];

  return (
    <VStack
      bg={bg}
      color={text}
      borderRadius="md"
      w="full"
      align="center"
      mb={4}
      fontWeight="bold"
    >
      <HStack
        borderBottom="1px solid"
        borderColor="gray.200"
        w="90%"
        justifyContent="space-between"
        p={2}
      >
        <Text fontSize="sm">{label}</Text>
        <Text fontSize="md" fontWeight="bold">
          {order.orderNumber}
        </Text>
      </HStack>

      <HStack
        borderBottom="1px solid"
        borderColor="gray.200"
        w="90%"
        justifyContent="space-between"
        p={2}
      >
        <Text fontSize="sm">{getFirstAndLastName(order.owner)}</Text>
        <Text fontSize="sm">{order.phone}</Text>
      </HStack>

      <VStack
        borderBottom="1px solid"
        borderColor="gray.200"
        w="90%"
        align="flex-start"
        justifyContent="space-between"
        py={2}
      >
        <Text fontSize="sm">Resumo do pedido</Text>
        {order.items.map((item) => (
          <HStack key={item.productId} w="full" gap={2}>
            <Center w={5} h={5} bg="gray.200" borderRadius="md">
              <Text fontSize="xs">{item.quantity}</Text>
            </Center>
            <Text fontSize="xs">{item.name}</Text>
          </HStack>
        ))}
      </VStack>

      {isMotoboy && order && order.address && (
        <>
          <HStack w="full" justifyContent="space-between" p={2}>
            <Text paddingInline={2} fontSize="sm">Endereço</Text>
          </HStack>

          <Center w="100%" borderRadius="md" overflow="hidden" mb={2} paddingInline={2}>
            <iframe
              title="Mapa do pedido"
              width="100%"
              height="150"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              src={`https://www.google.com/maps/embed/v1/view?key=AIzaSyCk9xF3u88lBB7Fo2jOVjEF7qmNDPP8uws&center=${order.address.lat},${order.address.long}&zoom=16`}
            ></iframe>
          </Center>

          <Box w="100%" paddingInline={5}>
            <Link
              href={`https://www.google.com/maps/search/?api=1&query=${order.address.lat},${order.address.long}`}
              target="_blank"
            >
              <Button bg="#B84820" color="white" mb={2} w="100%">
                Abrir no Google Maps
              </Button>
            </Link>
          </Box>
        </>
      )}

      <HStack
        borderTop={isMotoboy ? "1px solid" : undefined}
        borderBottom="1px solid"
        borderColor="gray.200"
        w="90%"
        justifyContent="space-between"
        p={2}
        paddingTop={3}
      >
        <Text fontSize="sm">Total</Text>
        <Text fontSize="sm">R$ {order.total.toFixed(2).replace(".", ",")}</Text>
      </HStack>

      <HStack
        borderBottom="1px solid"
        borderColor="gray.200"
        w="90%"
        justifyContent="space-between"
        p={2}
      >
        <Text fontSize="sm">Forma de pagamento</Text>
        <Text fontSize="sm">{FormatPaymentMethod(order.methodPayment)}</Text>
      </HStack>

      {order.change > 0 && (
        <HStack
          borderBottom="1px solid"
          borderColor="gray.200"
          w="90%"
          justifyContent="space-between"
          p={2}
        >
          <Text fontSize="sm">Troco</Text>
          <Text fontSize="sm">R$ {order.change.toFixed(2).replace(".", ",")}</Text>
        </HStack>
      )}

      {!isCurrent && (
        <>
          <HStack
            borderBottom="1px solid"
            borderColor="gray.200"
            w="90%"
            justifyContent="space-between"
            p={2}
          >
            <Text fontSize="sm">Status</Text>
            <Text fontSize="sm">{StatusEnum[order.status]}</Text>
          </HStack>

          <HStack
            borderBottom="1px solid"
            borderColor="gray.200"
            w="90%"
            justifyContent="space-between"
            p={2}
          >
            <Text fontSize="sm">Prioridade</Text>
            <Switch
              size="xs"
              colorPalette={colorPalette}
              checked={order.isPriority}
              onCheckedChange={() =>
                updateOrderPriority(order.id, !order.isPriority)
              }
            />
          </HStack>
        </>
      )}

{orderDelivered && order.orderType === "DELIVERY" && (
  <HStack w="90%" justifyContent="space-between" p={2}>
    <Button
      flex={1}
      bg="#B84820"
      color="white"
      fontSize="sm"
      onClick={() => orderDelivered(order)} 
    >
      Pronto para Retirada
    </Button>
  </HStack>
)}

      <HStack w="90%" justifyContent="space-between" p={2}>
        <Button
          flex={1}
          bg="sun.700"
          color="white"
          mb={3}
          fontSize="sm"
          onClick={() => orderDone(order)}
        >
          {title}
        </Button>
      </HStack>

     
    </VStack>
  );
};
