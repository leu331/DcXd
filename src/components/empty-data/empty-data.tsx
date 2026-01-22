import { Box, Button, VStack } from "@chakra-ui/react";
import Image from "next/image";
import Link from "next/link";

interface EmptyDataProps {
  dataName: string;
}

export const EmptyData: React.FC<EmptyDataProps> = ({ dataName }) => {
  return (
    <VStack gap={4} py={20}>
      <Image
        src="/static/empty.svg"
        alt="Dados vazios"
        width={100}
        height={100}
      />
      <Box textAlign="center">
        <strong>Nenhum {dataName} encontrado</strong>
      </Box>
      <Button w="50%" asChild>
        <Link href="/">Voltar</Link>
      </Button>
    </VStack>
  );
};
