import { Stack, Box,} from "@chakra-ui/react";
import { FormControl, FormLabel } from "@chakra-ui/form-control";
import { useRadio, useRadioGroup } from "@chakra-ui/radio"

interface PriorityRadioProps {
  isPriority: boolean;
  onChange: (value: boolean) => void;
}

const PriorityOption = (props: any) => {
  const { getInputProps, getRadioProps, state } = useRadio(props);
  const input = getInputProps();
  const checkbox = getRadioProps();

  return (
    <Box as="label" w="100%">
      <input {...input} />
      <Box
        {...checkbox}
        cursor="pointer"
        borderWidth="2px"
        borderRadius="md"
      
        px={4}
        py={2}
        textAlign="center"
        fontWeight="medium"
        bg={state.isChecked ? (props.value === "priority" ? "#B84820" : "#008280") : "white"}
        color={state.isChecked ? "white" : "gray.800"}
        
        _hover={{ borderColor: state.isChecked ? undefined : "gray.400" }}
        transition="all 0.2s"
      >
        {props.children}
      </Box>
    </Box>
  );
};

const PriorityRadio = ({ isPriority, onChange }: PriorityRadioProps) => {
  const options = [
    { label: "Prioritário", value: "priority" },
    { label: "Normal", value: "normal" },
  ];

  const { getRootProps, getRadioProps } = useRadioGroup({
    name: "priority",
    value: isPriority ? "priority" : "normal",
    onChange: (value) => onChange(value === "priority"),
  });

  const group = getRootProps();

  return (
    <FormControl as="fieldset">
      <FormLabel as="legend" fontWeight="medium" mb={2}>
        Prioridade do Pedido
      </FormLabel>
      <Stack {...group} gap={3}>
        {options.map((option) => (
          <PriorityOption key={option.value} {...getRadioProps({ value: option.value })}>
            {option.label}
          </PriorityOption>
        ))}
      </Stack>
    </FormControl>
  );
};

export default PriorityRadio;
