import { HStack } from "@chakra-ui/react";

interface FinalFooterProps {
  children?: React.ReactNode;
}

const FinalFooter: React.FC<FinalFooterProps> = ({ children }) => {
  return (
    <HStack
      w="full"
      justifyContent="space-between"
      bg="gray.50"
      py={4}
      px={4}
      gap={1}
      
      borderTop="1px solid"
      borderColor="gray.300"
    >
      {children}
    </HStack>
  );
};

export default FinalFooter;
