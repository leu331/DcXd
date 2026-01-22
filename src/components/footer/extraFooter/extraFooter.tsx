import { HStack } from "@chakra-ui/react";

interface ExtraFooterProps {
  children?: React.ReactNode;
}

const ExtraFooter: React.FC<ExtraFooterProps> = ({ children }) => {
  return (
    <HStack
      w="full"
      justifyContent="space-between"
      py={4}
      px={4}
      gap={1}
    >
      {children}
    </HStack>
  );
};

export default ExtraFooter;
