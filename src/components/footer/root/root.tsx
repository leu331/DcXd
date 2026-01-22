import { Container } from "@chakra-ui/react";

interface RootProps {
  children?: React.ReactNode;
}

const Root: React.FC<RootProps> = ({ children }) => {
  return (
    <Container
      px={0}
      as="footer"
      position="fixed"
      bottom="0"
    
      zIndex="10"
      maxW="sm"
    >
      {children}
    </Container>
  );
};

export default Root;
