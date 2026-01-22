"use client"

import { useEffect, useState } from "react";
import { fetchDailyPaymentMethods, fetchAllTimePaymentMethods } from "@/services/orders";
import { doc, getDoc, getDocs, collection, onSnapshot } from "firebase/firestore";
import { api } from "../../../utils/firebase/firebaseService";

import {
  Box,
  Text,
  Grid,
  VStack,
  Heading,
  HStack,
  Spacer,
  Progress,
} from "@chakra-ui/react";
import { useSearchParams } from "next/navigation";
import loading from "@/app/loading";

export function AdmSummary() {
  const searchParams = useSearchParams();
  const secretCode = searchParams.get("pass");
  const [counters, setCounters] = useState({
    CREDIT_CARD: 0,
    PIX: 0,
    MONEY: 0,
  });

  const [allTimeCounters, setAllTimeCounters] = useState({
    CREDIT_CARD: 0,
    PIX: 0,
    MONEY: 0,
  });

  const [topItemsToday, setTopItemsToday] = useState<{ name: string; count: number }[]>([]);
  const [topItemsEver, setTopItemsEver] = useState<{ name: string; count: number }[]>([]);

  useEffect(() => {
    const getCounters = async () => {
      const daily = await fetchDailyPaymentMethods();
      const allTime = await fetchAllTimePaymentMethods();
      setCounters(daily);
      setAllTimeCounters(allTime);
    };

    const fetchTopItems = async () => {
      try {
        const fetchItems = async (docId: string) => {
          const docRef = doc(api, "counters", docId);
          const docSnap = await getDoc(docRef);

          if (!docSnap.exists()) return [];

          const data = docSnap.data();
          const itemsArray = Object.entries(data)
            .map(([productId, count]) => ({ productId, count: count as number }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

          const productDocs = await getDocs(collection(api, "products"));
          return itemsArray.map(item => {
            const found = productDocs.docs.find(d => d.id === item.productId);
            return {
              name: found?.data().name || "Desconhecido",
              count: item.count,
            };
          });
        };

        const [today, ever] = await Promise.all([
          fetchItems("topItemsDaily"),
          fetchItems("topItemsEver"),
        ]);

        setTopItemsToday(today);
        setTopItemsEver(ever);
      } catch (error) {
        console.error("Erro ao buscar top items:", error);
      }
    };

    getCounters();
    fetchTopItems();
  }, []);

  useEffect(() => {
    const fetchData = (docId: string, setState: Function) => {
      const unsubscribe = onSnapshot(doc(api, "counters", docId), async (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const itemsArray = Object.entries(data)
            .map(([productId, count]) => ({ productId, count: count as number }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

          const productDocs = await getDocs(collection(api, "products"));
          const resolvedItems = itemsArray.map(item => {
            const found = productDocs.docs.find(d => d.id === item.productId);
            return {
              name: found?.data().name || "Desconhecido",
              count: item.count,
            };
          });

          setState(resolvedItems);
        }
      });

      return unsubscribe;
    };

    const unsubscribeTopItemsDaily = fetchData("topItemsDaily", setTopItemsToday);
    const unsubscribeTopItemsEver = fetchData("topItemsEver", setTopItemsEver);
    const unsubscribeDailyPayments = onSnapshot(doc(api, "counters", "paymentMethodsDaily"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCounters({
          CREDIT_CARD: data.CREDIT_CARD || 0,
          PIX: data.PIX || 0,
          MONEY: data.MONEY || 0,
        });
      }
    });

    const unsubscribeAllTimePayments = onSnapshot(doc(api, "counters", "paymentMethodsAllTime"), (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setAllTimeCounters({
          CREDIT_CARD: data.CREDIT_CARD || 0,
          PIX: data.PIX || 0,
          MONEY: data.MONEY || 0,
        });
      }
    });

    return () => {
      unsubscribeTopItemsDaily();
      unsubscribeTopItemsEver();
      unsubscribeDailyPayments();
      unsubscribeAllTimePayments();
    };
  }, []);

  if (secretCode !== "123456") {
      return (
        <VStack gap={4} py={4} px={2} w="full" mx="auto" justify="space-between">
          <Text fontSize="lg">Acesso apenas para administradores</Text>
        </VStack>
      );
    }
    
  return (
    <Box paddingInline={4} py={8} h="80vh" overflowY="auto" overflowX="hidden">
      <VStack gap={8} align="stretch">
        <Box>
          <Text fontWeight="semibold" mb={3}>Formas de Pagamento mais utilizadas de sempre:</Text>
          <Grid templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap={4}>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Crédito</Text>
              <Text fontSize="2xl" fontWeight="bold">{allTimeCounters.CREDIT_CARD}</Text>
            </Box>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Débito</Text>
              <Text fontSize="2xl" fontWeight="bold">0</Text>
            </Box>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Pix</Text>
              <Text fontSize="2xl" fontWeight="bold">{allTimeCounters.PIX}</Text>
            </Box>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Dinheiro</Text>
              <Text fontSize="2xl" fontWeight="bold">{allTimeCounters.MONEY}</Text>
            </Box>
          </Grid>
        </Box>

        <Box>
          <Text fontWeight="semibold" mb={3}>Formas de Pagamento mais utilizadas hoje:</Text>
          <Grid templateColumns={{ base: "repeat(2, 1fr)", md: "repeat(4, 1fr)" }} gap={4}>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Crédito</Text>
              <Text fontSize="2xl" fontWeight="bold">{counters.CREDIT_CARD}</Text>
            </Box>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Débito</Text>
              <Text fontSize="2xl" fontWeight="bold">0</Text>
            </Box>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Pix</Text>
              <Text fontSize="2xl" fontWeight="bold">{counters.PIX}</Text>
            </Box>
            <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
              <Text fontSize="sm" color="gray.500">Dinheiro</Text>
              <Text fontSize="2xl" fontWeight="bold">{counters.MONEY}</Text>
            </Box>
          </Grid>
        </Box>

        <Box>
          <Text fontWeight="semibold" mb={3}>Mais pedidos de hoje:</Text>
          <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
            <VStack gap={2} align="stretch">
              {topItemsToday.length > 0 ? (
                topItemsToday.map((item, index) => (
                  <HStack key={index}>
                    <Text fontWeight="medium">{index + 1}. {item.name}</Text>
                    <Spacer />
                    <Text color="gray.500" fontSize="sm">{item.count}x</Text>
                  </HStack>
                ))
              ) : (
                <Text color="gray.400">Nenhum item registrado hoje.</Text>
              )}
            </VStack>
          </Box>
        </Box>

        <Box>
          <Text fontWeight="semibold" mb={3}>Mais pedidos de sempre:</Text>
          <Box bg="white" p={4} borderRadius="xl" boxShadow="lg">
            <VStack gap={2} align="stretch">
              {topItemsEver.length > 0 ? (
                topItemsEver.map((item, index) => (
                  <HStack key={index}>
                    <Text fontWeight="medium">{index + 1}. {item.name}</Text>
                    <Spacer />
                    <Text color="gray.500" fontSize="sm">{item.count}x</Text>
                  </HStack>
                ))
              ) : (
                <Text color="gray.400">Nenhum item registrado ainda.</Text>
              )}
            </VStack>
          </Box>
        </Box>
      </VStack>
    </Box>
  );
}
