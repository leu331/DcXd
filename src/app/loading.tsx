import { Box, Container, Progress, VStack } from "@chakra-ui/react";
import Image from "next/image";

export default function Loading() {
  return (
    <Container maxW="sm" px={1} mx="auto" gap={2} minH="100vh">
      <VStack
        p={4}
        w="full"
        h="100vh"
        alignItems="center"
        justifyContent="center"
      >
        <Box>
          <Image
            src="/static/doce-xodo.svg"
            alt="Logo"
            width={135}
            height={135}
            priority
          />
          <Progress.Root mt={2} size="xs" maxW="180px" value={null}>
            <Progress.Track bg="primary.500">
              <Progress.Range />
            </Progress.Track>
          </Progress.Root>
        </Box>
      </VStack>
    </Container>
  );
}
