import { Box, Container, VStack } from "@chakra-ui/react";
import Image from "next/image";
import Link from "next/link";

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <Container maxW="sm" px={0} mx="auto" gap={2} minH="100vh">
      <VStack p={4} w="full" alignItems="center" justifyContent="center">
        <Link href="/">
          <Image
            src="/static/doce-xodo.svg"
            alt="Logo"
            width={135}
            height={135}
            priority
          />
        </Link>
      </VStack>
      <Box as="main" flex="1" >
        {children}
      </Box>
    </Container>
  );
};
