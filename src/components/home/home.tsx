import { Box, VStack } from "@chakra-ui/react";
import Image from "next/image";
import { Button } from "../ui/button";
import Link from "next/link";

export const Home = () => {
  return (
    <VStack h="100vh" maxW={400} mx="auto" justifyContent="space-between">
      <Box
        position="absolute"
        top="0"
        left="50"
        maxW={550}
        w="full"
        h="full"
        bgImage="url('/static/bg-home.png')"
        bgSize="cover"
        backgroundPosition="center"
        zIndex={1}
      />
      <VStack h="full" justifyContent="center" zIndex={2}>
        <Image
          src="/static/doce-xodo-white.png"
          alt="Logo"
          width={200}
          height={200}
          priority
        />
      </VStack>
      <VStack gap={4} w="full" pb={4} zIndex={2}>
        <Button
          bgColor="sun.400"
          variant="solid"
          w="full"
          _hover={{ bg: "sun.500" }}
          asChild
        >
          <Link href="/login">Login</Link>
        </Button>
        <Button
          color="white"
          borderColor="white"
          variant="outline"
          _hover={{ bg: "white", color: "sun.400" }}
          colorPalette={"white"}
          w="full"
        >
          <Link href="/">Continuar sem login</Link>
        </Button>
        <Button color="white" variant="plain" asChild>
          <Link href="/register">Cadastrar</Link>
        </Button>
      </VStack>
    </VStack>
  );
};
