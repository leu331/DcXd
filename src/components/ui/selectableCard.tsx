import { Box, Text } from "@chakra-ui/react";
import { useRadio, UseRadioProps } from "@chakra-ui/radio"; 

type SelectableCardProps = UseRadioProps & {
  label: string;
  icon: React.ReactNode;
};

export function SelectableCard({ label, icon, ...props }: SelectableCardProps) {
  const { getInputProps, getCheckboxProps, state } = useRadio(props);

  return (
    <Box as="label" cursor="pointer">
      <input {...getInputProps()} hidden />
      <Box
        {...getCheckboxProps()}
        paddingInline="16px"
        paddingBlock="10px"
        borderRadius="md"
        textAlign="center"
        border="2px solid"
        borderColor={state.isChecked ? "orange.500" : "gray.200"}
        bg={state.isChecked ? "orange.100" : "gray.50"}
        color={state.isChecked ? "orange.600" : "gray.500"}
        transition="0.2s all"
        _hover={{ borderColor: "orange.400", bg: "orange.50" }}
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        {icon}
       
      </Box>
      <Text display="flex" justifyContent="center" maxWidth="67px" wordWrap="wrap" fontSize="sm" mt={2}>
          {label}
        </Text>
    </Box>
  );
}
