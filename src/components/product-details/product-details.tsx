"use client";

import { useForm, Controller } from "react-hook-form";
import { Text, HStack, VStack, Flex, Box } from "@chakra-ui/react";
import { StepperInput } from "../ui/stepper-input";
import {
  BreadcrumbCurrentLink,
  BreadcrumbLink,
  BreadcrumbRoot,
} from "../ui/breadcrumb";
import Image from "next/image";
import Link from "next/link";
import { Footer } from "../footer/footer";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import { Category, Product } from "@/types";
import { useCart } from "@/hooks";
import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

type FormData = {
  [key: string]: number;
};

export const ProductDetails = ({
  products,
  category,
}: {
  products: Product[];
  category: Category;
}) => {
  const router = useRouter();
  const { addItem, cart, updateItemQuantity, removeItem } = useCart();
  const searchParams = useSearchParams();
const waiterId = searchParams.get("waiter");

  const defaultValues = Object.fromEntries(
    products.map((p) => [
      p.name,
      cart.find((item) => item.productId === p.id)?.quantity ?? 0,
    ])
  ) as FormData;

  const { control, handleSubmit, watch } = useForm<FormData>({
    defaultValues,
  });
  const quantities = watch();
  const total = useMemo(
    () =>
      products.reduce(
        (acc, product) => acc + product.price * quantities[product.name],
        0
      ),
    [products, quantities]
  );
  const quantity = useMemo(
    () => products.reduce((acc, product) => acc + quantities[product.name], 0),
    [products, quantities]
  );

  const onSubmit = async (data: FormData) => {
    const selectedItems = products.map((product) => ({
      ...product,
      quantity: data[product.name],
      waiterId,
    }));
  
    for (const item of selectedItems) {
      const existingItem = cart.find((cartItem) => cartItem.productId === item.id);
  
      if (existingItem && item.quantity === 0) {
        await removeItem(item.id);
        continue;
      }
  
      if (existingItem && item.quantity !== 0) {
        await updateItemQuantity(item.id, item.quantity);
        continue;
      }
  
      if (item.quantity > 0) {
        await addItem({
          productId: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          imageUrl: item.image_url,
        });
      }
    }

    const checkoutUrl = waiterId ? `/?waiter=${waiterId}` : "/";
    router.push(checkoutUrl);
  };
  

  const isButtonDisabled = Object.values(quantities).every((qty) => qty === 0);

  return (
    <>
      <BreadcrumbRoot colorPalette="gray" size="md">
        <BreadcrumbLink px={2} fontSize="sm" _hover={{ color: "secondary.500" }} asChild>
          <Link href="/">Catálogo</Link>
        </BreadcrumbLink>
        <BreadcrumbCurrentLink asChild>
          <Text fontSize="sm" color="secondary.500">Detalhes do produto</Text>
        </BreadcrumbCurrentLink>
      </BreadcrumbRoot>
      <Text fontWeight="bold" fontSize={["lg", "xl"]} placeSelf="center" py={2}>
        {category.name}
      </Text>
      <form onSubmit={handleSubmit(onSubmit)}>
        <VStack gap={4} mt={2} pb="150px" mb={2}  px={["2", "4"]}> 
          {products.map((product) => (
            <HStack
              w="full"
              justifyContent="space-between"
              key={product.name}
             
            >
              <HStack gap={4} w="full" >
                <Image
                  src={product.image_url}
                  alt={product.name}
                  width={72}
                  height={72}
                  priority
                  style={{ maxWidth: "100%", height: "auto" }}
                />
                <Flex flexDir="column" w="full">
                  <Text fontWeight="medium" fontSize={["14px", "14px"]}>
                    {product.name}
                  </Text>
                  <Text color="secondary.500" fontSize="16px" fontWeight={600}>
                    R$ {product.price.toFixed(2)}
                  </Text>
                </Flex>
              </HStack>
              <VStack>
                <Text fontSize="md" color="gray.500">
                  Quantidade
                </Text>
                <Controller
                  name={product.name}
                  control={control}
                  render={({ field }) => (
                    <StepperInput
                      {...field}
                      defaultValue={String(field.value)}
                      value={String(field.value)}
                      onValueChange={({ valueAsNumber }) =>
                        field.onChange(valueAsNumber)
                      }
                      min={0}
                    />
                  )}
                />
              </VStack>
            </HStack>
          ))}
        </VStack>
        <Footer.Root > {/* Ajustando o padding horizontal do rodapé */}
          {quantity !== 0 && total !== 0 && (
            <Footer.Sub>
              <VStack gap={0} align="start">
                <Text fontSize="md" color="gray.500">
                  Valor total a ser adicionado:
                </Text>
                <HStack>
                  <Text fontWeight="bold" fontSize="md"> R$ {total.toFixed(2)}</Text>
                  <Text fontSize="sm" color="gray.500">
                    / {quantity} item(s)
                  </Text>
                </HStack>
              </VStack>
            </Footer.Sub>
          )}
          <Footer.Final>
            <Button variant="outline" w="50%" asChild>
              <Link href="/">Voltar</Link>
            </Button>
            <Button
              variant="solid"
              w="50%"
              type="submit"
              disabled={isButtonDisabled}
            >
              Adicionar
            </Button>
          </Footer.Final>
        </Footer.Root>
      </form>
    </>
  );
};
