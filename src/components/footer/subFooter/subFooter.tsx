import { HStack } from "@chakra-ui/react";

interface SubFooterProps {
  children?: React.ReactNode;
}

const SubFooter: React.FC<SubFooterProps> = ({ children }) => {
  return (
    <HStack
      justify="space-between"
      borderBottom="1px solid"
      borderColor="gray.300"
      bg="gray.100"
      w="full"
      p={3}
    >
      {children}
    </HStack>
  );
};

export default SubFooter;
