"use client"

import { VStack, Text, Flex, Grid, Box, HStack, useBreakpointValue } from "@chakra-ui/react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "../ui/button";
import { Footer } from "../footer/footer";
import { useCart } from "@/hooks";
import { Category } from "@/types";
import { useSearchParams } from "next/navigation";
import { HiQueueList } from "react-icons/hi2";
import { GrUserAdmin } from "react-icons/gr";
import { api } from "../../../utils/firebase/firebaseService";
import { doc, getDoc, setDoc } from "firebase/firestore";  
import { useRouter } from "next/navigation"; 
import { toaster } from "../ui/toaster";
import { TbCash } from "react-icons/tb";



const verifyWaiter = async (waiterId: string) => {
  if (!waiterId) return false;  

  const waiterDocRef = doc(api, "waiters", waiterId);  // 
  const waiterDoc = await getDoc(waiterDocRef);

  return waiterDoc.exists();
};

export const Catalog = ({ categories }: { categories: Category[] }) => {
  const router = useRouter();
  const { cart, total, quantity } = useCart();
  const searchParams = useSearchParams();
  const waiterId = searchParams.get("waiter");

 
  const buildHref = (base: string) => {
    if (!waiterId) return base;
  
    const url = new URL(base, "http://localhost"); 
    url.searchParams.set("waiter", waiterId);
    return url.pathname + "?" + url.searchParams.toString();
  };
  
  async function handleAdmRoute() {
    if (!waiterId) return;
  
    const isValidWaiter = await verifyWaiter(waiterId);
    if (!isValidWaiter) {
      toaster.create({
        title: "ID do garçom não encontrado",
        description: "Informe um ID de garçom válido.",
        type: "error",
      });
      return;
    }
      router.push(`/admin?pass=123456&waiter=${waiterId}`);
    
  }

  const gridTemplateColumns = useBreakpointValue({
    base: "1fr 1fr",
    sm: "1fr 1fr",
    md: "1fr 1fr",
  });
  return (
    <>
      <Text pb={4} fontWeight="bold" fontSize="xl" textAlign="center">
        Qual seu desejo de hoje?
      </Text>
      <Grid templateColumns={gridTemplateColumns} px={1} gap={2} pb={20} paddingInline={2}>
        {categories.map((category) => (
          <Link key={category.slug} prefetch href={buildHref(`/catalog/${category.slug}`)}>
            <Box
              key={category.id}
              borderWidth="1px"
              borderRadius="lg"
              borderColor="gray.300"
              p={1}
            >
              <VStack
                minH={195}
                px={4}
                gap={3}
                align="center"
                justify="space-between"
              >
                <Image
                  src={category.imageUrl}
                  alt={category.name}
                  width={130}
                  height={130}
                  priority
                />
                <Flex flexDir="column" align="center">
                  <Text fontSize="14px">{category.name}</Text>
                  <Text color="secondary.500" fontSize="17px" fontWeight={600}>
                    R$ {category.price.toFixed(2)}
                  </Text>
                </Flex>
              </VStack>
            </Box>
          </Link>
        ))}
      </Grid>
      {cart && cart.length > 0 && total ? (
        <Footer.Root>
          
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
            <Button variant="outline" size="sm" asChild >
              <Link href={buildHref("/cart")}>Ver sacola</Link>
            </Button>
          </Footer.Sub>
          <Footer.Final>
            <VStack display="flex">
          {waiterId && (
  <HStack paddingInline={1} w="100%" gap={2}>
    <Button
      width="70%"
      size="md"
      color="white"
      onClick={handleAdmRoute}
    >
      <HStack gap={2}>
        <GrUserAdmin size={14} />
        <Text>Rota ADM</Text>
      </HStack>
    </Button>

    <Link href="/checkout" passHref style={{ width: "70%" }}>
      <Button
        disabled={cart.length === 0}
        variant="solid"
        w="170%"
      >
        <HStack>
          <TbCash />
          <Text>Pagar</Text>
        </HStack>
      </Button>
    </Link>
  </HStack>
)}

            </VStack>
            {!waiterId && (
               <Link href="/checkout" passHref style={{display: "block", width: "100%"}}>
               <Button
              disabled={cart.length === 0}
              variant="solid"
              w="100%"
              
            >
             <HStack>
          <TbCash />
          <Text>Pagar</Text>
        </HStack>
            </Button></Link>
            )}
           
          </Footer.Final>
        </Footer.Root>
      ) : (
        <Footer.Root>
          {waiterId && (
               <HStack paddingInline={4}>
               <Button  width="100%" size="md" color="white" asChild onClick={handleAdmRoute}>
                   <HStack gap={2}>
                     <GrUserAdmin size={14}/>
                     <Text>Rota ADM</Text>
                   </HStack>
               </Button>
             </HStack>  
          )}
          <Footer.Extra>
            <Button  width="100%" size="md" color="white" asChild>
              <Link href={buildHref("/queue")}>
                <HStack gap={2}>
                  <HiQueueList size={14} />
                  <Text>Fila</Text>
                </HStack>
              </Link>
            </Button>
          </Footer.Extra>
        </Footer.Root>
      )}
    </>
  );
};
