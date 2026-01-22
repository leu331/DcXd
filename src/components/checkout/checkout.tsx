"use client";

import { Controller, useForm } from "react-hook-form";
import {
  Text,
  Flex,
  Textarea,
  Icon,
  HStack,
  Input,
  VStack,
  NumberInputRoot,
  Box,
} from "@chakra-ui/react";
import {
  BreadcrumbCurrentLink,
  BreadcrumbLink,
  BreadcrumbRoot,
} from "../ui/breadcrumb";
import Link from "next/link";
import { Footer } from "../footer/footer";
import { Button } from "../ui/button";
import { useCart } from "@/hooks";
import { Field } from "../ui/field";
import { RadioCardItem, RadioCardRoot } from "../ui/radio-card";
import { createOrder } from "@/services/orders";
import { toaster } from "../ui/toaster";
import { useRouter } from "next/navigation";
import { newUUID } from "../../../utils/uuid";
import {
  RiBankCardLine,
  RiRestaurant2Line,
  RiShoppingBag2Line,
  RiTakeawayLine,
  RiWalletLine,
} from "react-icons/ri";
import { PiPixLogo } from "react-icons/pi";
import { LuInfo } from "react-icons/lu";
import { useEffect, useState } from "react";
import { NumberInputField } from "../ui/number-input";
import { useSearchParams } from "next/navigation";
import PriorityRadio from "../ui/priorityRadio";
import { doc, getDoc } from "firebase/firestore";
import { api } from "../../../utils/firebase/firebaseService";  
import { GoogleMap, Marker, useJsApiLoader } from '@react-google-maps/api'
import { useMessaging } from "@/hooks/useMessaging";

const verifyWaiter = async (waiterId: string) => {
  if (!waiterId) return false;  

  const waiterDocRef = doc(api, "waiters", waiterId);  // 
  const waiterDoc = await getDoc(waiterDocRef);

  return waiterDoc.exists();
};

const containerStyle = {
  width: '100%',
  height: '400px',
};

const center = {
  lat: -6.21481, 
  lng: -38.4968, 
};

const onLoad = (map: google.maps.Map) => {
  console.log('Map Loaded:', map);
};

const onUnmount = (map: google.maps.Map) => {
  console.log('Map Unmounted:', map);
};

interface FormData {
  orderType: "IN_PLACE" | "PICKUP" | "DELIVERY";
  paymentMethod: "PIX" | "CREDIT_CARD" | "MONEY";
  observation: string;
  name: string;
  phone: string;
  change: number;
  is_priority: boolean;
  address: {
    lat: string,
    long: string
  }
}

const paymentMethods = [
  { value: "PIX", title: "Pix", icon: <PiPixLogo /> },
  { value: "CREDIT_CARD", title: "Cartão", icon: <RiBankCardLine /> },
  { value: "MONEY", title: "Dinheiro", icon: <RiWalletLine /> },
];

const orderTypes = [
  {
    value: "IN_PLACE",
    title: "Consumir no local",
    icon: <RiRestaurant2Line />,
  },
  { value: "PICKUP", title: "Retirar no local", icon: <RiShoppingBag2Line /> },
  { value: "DELIVERY", title: "Entregar em casa", icon: <RiTakeawayLine /> },
];

const STORAGE_KEY = "checkoutFormData";

export const Checkout = () => {
  const { getTokenIfPermitted } = useMessaging();
  const searchParams = useSearchParams();
  const waiter = searchParams.get("waiter");  
  const router = useRouter();
  const { cart, clearCart, total } = useCart();
  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    watch,
    setValue,
    getValues,
  } = useForm<FormData>({
    defaultValues: {
      orderType: "IN_PLACE",
      paymentMethod: "PIX",
      observation: "",
      name: "",
      phone: "",
      change: 0,
      is_priority: false,
      address: {
        lat: "-23.550520", 
        long: "-46.633308", 
      },
    },
  });
  
  const [userLocation, setUserLocation] = useState(center); 
  const [isLocationFetched, setIsLocationFetched] = useState(false); 

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: 'AIzaSyADsSsm00kqxkAQelRp2z4vPJ8PNHgxv7U',
  });

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          setIsLocationFetched(true);

          const geocoder = new google.maps.Geocoder();
          const latLng = new google.maps.LatLng(latitude, longitude);

          try {
            const results = await new Promise<google.maps.GeocoderResult[]>((resolve, reject) => {
              geocoder.geocode({ location: latLng }, (results, status) => {
                if (status === google.maps.GeocoderStatus.OK && results) {
                  resolve(results);
                } else {
                  reject('Geocoding failed: ' + status);
                }
              });
            });
          } catch (error) {
            console.error('Erro ao obter o endereço:', error);
          }
        },
        (error) => {
          console.error(error);
          setIsLocationFetched(false);
        }
      );
    } else {
      console.log("Geolocalização não é suportada neste navegador.");
    }
  };

  useEffect(() => {
    if (cart.length === 0) {
      router.push("/");
    }
  }, [cart, router]);

  useEffect(() => {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      const parsedData: FormData = JSON.parse(storedData);

      Object.entries(parsedData).forEach(([key, value]) => {
        if (waiter && (key === "name" || key === "phone" || key === "address" || key === "change")) {
          return; 
        }

        setValue(key as keyof FormData, value);
      });
    }
  }, [setValue, waiter]);

  function clearExpiredOrders() {
    const ORDER_IDS_KEY = "ORDER_IDS";
    const ORDER_IDS_TIMESTAMP_KEY = "ORDER_IDS_TIMESTAMP";
    const now = Date.now();  
    const storedTimestamp = localStorage.getItem(ORDER_IDS_TIMESTAMP_KEY);

    if (storedTimestamp) {
      const timeDiff = now - Number(storedTimestamp);
      const oneDay = 24 * 60 * 60 * 1000;

      if (timeDiff > oneDay) {
        localStorage.removeItem(ORDER_IDS_KEY);
        localStorage.removeItem(ORDER_IDS_TIMESTAMP_KEY);
      }
    }
  }
  
  useEffect(() => {
    clearExpiredOrders();
  }, []);
  
const onSubmit = async (data: FormData) => {
  try {
    if (Notification.permission !== "granted") {
      const permissionResult = await Notification.requestPermission();
      if (permissionResult !== "granted") {
        return;
      }
    }

    const deviceToken = await getTokenIfPermitted();

    if (!deviceToken) {
      toaster.create({
        title: "Erro ao obter o token de notificações.",
        type: "error",
      });
      return;
    }

    if (data.orderType === "DELIVERY" && !isLocationFetched) {
      toaster.create({
        title: "Por favor, use sua localização para entrega.",
        type: "error",
      });
      return;
    }

    const isPriority = waiter ? data.is_priority : false;

    if (waiter) {
      const isWaiterValid = await verifyWaiter(waiter || "");
      if (!isWaiterValid) {
        toaster.create({
          title: "Garçom não encontrado",
          type: "error",
        });
        return;
      }
    }

    const orderId = newUUID();
    createOrder({
      id: orderId,
      methodPayment: data.paymentMethod,
      orderType: data.orderType,
      observation: data.observation,
      items: cart,
      name: data.name,
      phone: data.phone,
      change:
        data.paymentMethod === "MONEY" && data.orderType === "DELIVERY"
          ? data.change
          : 0,
      isPriority,
      total: total,
      waiterId: waiter || "client",
      address: {
        lat: userLocation.lat,
        long: userLocation.lng,
      },
      deviceToken: deviceToken,
    });

    const storedOrders = JSON.parse(localStorage.getItem("ORDER_IDS") || "[]");
    storedOrders.push(orderId);
    localStorage.setItem("ORDER_IDS", JSON.stringify(storedOrders));
    if (!storedOrders.length) {
      localStorage.setItem("ORDER_IDS_TIMESTAMP", Date.now().toString());
    }

    const updatedOrders = [...storedOrders, orderId];
    localStorage.setItem("ORDER_IDS", JSON.stringify(updatedOrders));

    localStorage.setItem("FROM_CHECKOUT", "true");
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, orderId }));

    clearCart();

    setTimeout(() => {
      if (waiter) {
        router.push(`/?waiter=${waiter}`);
      } else {
        router.push("/queue");
      }
    }, 300);

  } catch (error) {
  console.error("Erro ao criar pedido:", error);

  toaster.create({
    title: error,
    description: error instanceof Error ? error.message : String(error),
    type: "error",
    duration: 5000,
  })};
}

const orderType = watch("orderType");
const paymentMethod = watch("paymentMethod");

  return (
  <>
    <BreadcrumbRoot colorPalette="gray" size="sm" px={2} mb={1}>
      <BreadcrumbLink fontSize="14px" _hover={{ color: "secondary.500" }} asChild>
        <Link href="/cart">Sacola</Link>
      </BreadcrumbLink>
      <BreadcrumbCurrentLink asChild>
        <Text color="secondary.500" fontSize="14px">Pagamento</Text>
      </BreadcrumbCurrentLink>
    </BreadcrumbRoot>

    <form onSubmit={handleSubmit(onSubmit)}>
      <Flex pb={4} direction="column" gap={4} px={2}>
        <Text fontWeight="bold" fontSize="xl" placeSelf="flex-start">
          Detalhes do Pagamento
        </Text>

        <Flex direction="column" mb={16} gap={4}>
          <Field
            label="Nome"
            invalid={!!errors.name}
            errorText={errors.name?.message as string}
          >
            <Input
              borderRadius={8}
              borderColor={errors.name ? "red.500" : "gray.300"}
              placeholder="Nome completo"
              {...register("name", {
                required: "Nome é obrigatório.",
              })}
            />
          </Field>

          <Field
            label="Celular"
            invalid={!!errors.phone}
            errorText={errors.phone?.message as string}
          >
            <Input
              borderRadius={8}
              placeholder="Telefone"
              borderColor={errors.phone ? "red.500" : "gray.300"}
              {...register("phone", {
                required: "Telefone é obrigatório.",
                pattern: {
                  value: /^\d{11}$/,
                  message: "Telefone incorreto.",
                },
              })}
            />
          </Field>

          <Field
            label="Tipo do pedido"
            invalid={!!errors.orderType}
            errorText={errors.orderType?.message as string}
          >
            <Controller
              control={control}
              name="orderType"
              render={({ field }) => (
                <RadioCardRoot
                  orientation="vertical"
                  size="lg"
                  value={field.value}
                  onValueChange={({ value }) => field.onChange(value)}
                >
                  <HStack gap={4}>
                    {orderTypes.map((item) => (
                      <VStack key={item.value} align="center">
                        <RadioCardItem
                          borderRadius={8}
                          color={field.value === item.value ? "primary.600" : "gray.500"}
                          bg={field.value === item.value ? "primary.200" : "gray.100"}
                          icon={<Icon size="xl">{item.icon}</Icon>}
                          borderColor="transparent"
                          indicator={false}
                          value={item.value}
                        />
                        <Text
                          w={20}
                          textAlign="center"
                          color={field.value === item.value ? "primary.600" : "gray.500"}
                          fontSize="sm"
                        >
                          {item.title}
                        </Text>
                      </VStack>
                    ))}
                  </HStack>
                </RadioCardRoot>
              )}
            />
          </Field>

          {orderType === "DELIVERY" && (
            <Field
              label="Endereço"
              invalid={!!errors.address}
              errorText={errors.address?.message as string}
            >
              {isLoaded && (
                <GoogleMap
                  mapContainerStyle={containerStyle}
                  center={userLocation}
                  zoom={15}
                >
                  <Marker position={userLocation} />
                </GoogleMap>
              )}

              <Box w="full" display="flex" justifyContent="center">
                <Button w="100%" onClick={getUserLocation} marginBlock={2}>
                  Usar minha localização
                </Button>
              </Box>

              <HStack gap={2} justifyContent="space-between">
                <Icon size="md" color="gray.400">
                  <LuInfo />
                </Icon>
                <Text fontSize="sm" color="gray.400">
                  Essas informações de localização são necessárias para realização da entrega.
                </Text>
              </HStack>
            </Field>
          )}

          <Field
            label="Observação"
            invalid={!!errors.observation}
            errorText={errors.observation?.message as string}
          >
            <Textarea
              borderRadius={8}
              borderColor={errors.observation ? "red.500" : "gray.300"}
              placeholder="Este campo é opcional"
              {...register("observation")}
            />
          </Field>

          <Field
            label="Método de Pagamento"
            invalid={!!errors.paymentMethod}
            errorText={errors.paymentMethod?.message as string}
          >
            <Controller
              control={control}
              name="paymentMethod"
              render={({ field }) => (
                <RadioCardRoot
                  size="lg"
                  orientation="vertical"
                  value={field.value}
                  onValueChange={({ value }) => field.onChange(value)}
                >
                  <HStack gap={4}>
                    {paymentMethods.map((item) => (
                      <VStack key={item.value} align="center">
                        <RadioCardItem
                          borderRadius={8}
                          color={field.value === item.value ? "primary.600" : "gray.500"}
                          bg={field.value === item.value ? "primary.200" : "gray.100"}
                          icon={<Icon size="xl">{item.icon}</Icon>}
                          borderColor="transparent"
                          indicator={true}
                          value={item.value}
                        />
                        <Text
                          w={20}
                          textAlign="center"
                          color={field.value === item.value ? "primary.600" : "gray.500"}
                          fontSize="sm"
                        >
                          {item.title}
                        </Text>
                      </VStack>
                    ))}
                  </HStack>
                </RadioCardRoot>
              )}
            />
          </Field>

          {waiter && (
            <Field invalid={!!errors.is_priority} errorText={errors.is_priority?.message as string}>
              <PriorityRadio
                isPriority={watch("is_priority")}
                onChange={(value: boolean) => setValue("is_priority", value)}
              />
            </Field>
          )}

          {paymentMethod === "MONEY" && orderType === "DELIVERY" && (
            <Field
              label="Troco - R$"
              invalid={!!errors.change}
              errorText={errors.change?.message as string}
            >
              <Controller
                name="change"
                control={control}
                render={({ field }) => (
                  <NumberInputRoot
                    name={field.name}
                    value={field.value?.toString() || ""}
                    onValueChange={(value) => field.onChange(value.valueAsNumber || 0)}
                    min={0}
                  >
                    <NumberInputField />
                  </NumberInputRoot>
                )}
              />
            </Field>
          )}

          <HStack gap={2} justifyContent="space-between">
            <Icon size="md" color="gray.400">
              <LuInfo />
            </Icon>
            <Text fontSize="sm" color="gray.400">
              Este app utiliza notificações em tempo real para avisar sobre o status do seu pedido.
              Por gentileza, permita notificações ao finalizar o checkout.
            </Text>
          </HStack>
        </Flex>
      </Flex>

      <Footer.Root>
        <Footer.Final>
          <Button type="button" variant="outline" w="48%" asChild>
            <Link href="/">Continuar Comprando</Link>
          </Button>
          <Button variant="solid" w="48%" type="submit" disabled={cart.length === 0}>
            Confirmar Pedido
          </Button>
        </Footer.Final>
      </Footer.Root>
    </form>
  </>
);
};

