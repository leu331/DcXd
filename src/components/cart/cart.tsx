"use client";

import { Text, HStack, VStack, Flex } from "@chakra-ui/react";
import { CartStepperInput } from "../ui/cart-stepper-input";
import {
  BreadcrumbCurrentLink,
  BreadcrumbLink,
  BreadcrumbRoot,
} from "../ui/breadcrumb";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "../footer/footer";
import { Button } from "../ui/button";
import { useCart } from "@/hooks";
import { toaster } from "../ui/toaster";
import { LuShoppingCart } from "react-icons/lu";
import  {useSearchParams}  from "next/navigation";

export const Cart = () => {
  
 const searchParams = useSearchParams();
  const waiter = searchParams.get("waiter");  
  const { cart, updateItemQuantity, removeItem, total, quantity } = useCart();

  const handleQuantityChange = async (
    productId: string,
    newQuantity: number
  ) => {
    try {
      await updateItemQuantity(productId, newQuantity);
    } catch {
      toaster.create({
        title: "Erro ao atualizar quantidade",
        description: "Tente novamente mais tarde",
        type: "error",
      });
    }
  };

  const handleRemoveItem = async (productId: string) => {
    try {
      await removeItem(productId);
    } catch {
      toaster.create({
        title: "Erro ao remover item",
        description: "Tente novamente mais tarde",
        type: "error",
      });
    }
  };

  return (
    <>
      <BreadcrumbRoot colorPalette="gray" size="sm" px={4}>
        <BreadcrumbLink fontSize="14px" _hover={{ color: "secondary.500" }} asChild>
          <Link href="/">Catálogo</Link>
        </BreadcrumbLink>
        <BreadcrumbCurrentLink asChild>
          <Text color="secondary.500" fontSize="14px">Sacola</Text>
        </BreadcrumbCurrentLink>
      </BreadcrumbRoot>
      <Text fontWeight="bold" fontSize={["lg", "xl"]} placeSelf="center" py={2}>
        Sacola
      </Text>
      <VStack gap={4} mt={2} px={3} w="full">
        {cart.length === 0 && (
          <VStack mt={8} color="primary.500" w="full" align="center">
            <LuShoppingCart size={80} />
            <Text textAlign="center" color="gray.500">
              Sua sacola está vazia
            </Text>
            <Button variant="plain" color="primary.500" asChild>
              <Link href="/">Adicione produtos</Link>
            </Button>
          </VStack>
        )}
        {cart.map((item) => (
          <HStack w="full" justifyContent="space-between" key={item.name} >
            <HStack w="full" align="center">
              <Image
                src={item.imageUrl}
                alt={item.name}
                width={72}
                height={72}
                priority
                style={{ maxWidth: "100%", height: "auto" }}
              />
              <Flex flexDir="column" w="full" ml={2}>
                <Text fontWeight="medium" fontSize="md">
                  {item.name}
                </Text>
                <Text color="secondary.500" fontWeight={600}>
                  R$ {item.price.toFixed(2)}
                </Text>
              </Flex>
            </HStack>
            <VStack align="flex-end">
              <Text fontSize="md" color="gray.500">
                Quantidade
              </Text>
              <CartStepperInput
                value={String(item.quantity)}
                onValueChange={({ valueAsNumber }) => {
                  handleQuantityChange(item.productId, valueAsNumber);
                }}
                onDelete={() => handleRemoveItem(item.productId)}
                min={1}
              />
            </VStack>
          </HStack>
        ))}
      </VStack>
      <Footer.Root>
        {cart.length > 0 && total && (
          <Footer.Sub>
            <VStack gap={0} align="start">
              <Text fontSize="sm" color="gray.500">
                Valor total:
              </Text>
              <HStack>
                <Text fontWeight="bold"> R$ {total.toFixed(2)}</Text>
                <Text fontSize="xs" color="gray.500">
                  / {quantity} itens
                </Text>
              </HStack>
            </VStack>
          </Footer.Sub>
        )}
        <Footer.Final>
          <Button variant="outline" w="50%"  asChild>
            <Link href="/">Continuar Comprando</Link>
          </Button>
          <Button
            variant="solid"
            w="50%"
            type="button"
            disabled={cart.length === 0}
            asChild
          >
            <Link href={waiter ? `/checkout?waiter=${waiter}` : "/checkout"}>Pagar</Link>
          </Button>
        </Footer.Final>
      </Footer.Root>
    </>
  );
};
