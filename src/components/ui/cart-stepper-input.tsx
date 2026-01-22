import * as React from "react";
import { Box, HStack, NumberInput } from "@chakra-ui/react";
import { LuMinus, LuPlus, LuTrash } from "react-icons/lu";

export interface CartStepperInputProps extends NumberInput.RootProps {
  value: string; // Recebe o valor como string
  onValueChange: (newValue: { valueAsNumber: number }) => void; // Função de callback
  onDelete: () => void; // Função para deletar
}

export const CartStepperInput = React.forwardRef<
  HTMLDivElement,
  CartStepperInputProps
>(function CartStepperInput(props, ref) {
  const { value, onValueChange, onDelete, ...rest } = props;

  const [localValue, setLocalValue] = React.useState(value);

  React.useEffect(() => {
    setLocalValue(value);
  }, [value]);

  return (
    <NumberInput.Root {...rest} unstyled ref={ref} value={localValue}>
      <HStack gap="2">
        {Number(localValue) > 1 ? (
          <DecrementTrigger
            onClick={() => {
              const newValue = Math.max(Number(localValue) - 1, 1);
              setLocalValue(String(newValue));
              onValueChange({ valueAsNumber: newValue });
            }}
          />
        ) : (
          <DeleteTrigger onClick={onDelete} />
        )}
        <NumberInput.ValueText textAlign="center" fontSize="lg" minW="3ch">
          {localValue}
        </NumberInput.ValueText>
        <IncrementTrigger
          onClick={() => {
            const newValue = Number(localValue) + 1;
            setLocalValue(String(newValue));
            onValueChange({ valueAsNumber: newValue });
          }}
        />
      </HStack>
    </NumberInput.Root>
  );
});

const DecrementTrigger = React.forwardRef<
  HTMLButtonElement,
  NumberInput.DecrementTriggerProps
>(function DecrementTrigger(props, ref) {
  return (
    <NumberInput.DecrementTrigger {...props} asChild ref={ref}>
      <Box
        color="primary.500"
        _hover={{ color: "primary.600", cursor: "pointer" }}
        _disabled={{ color: "gray.400" }}
      >
        <LuMinus size={20} color="primary.500" />
      </Box>
    </NumberInput.DecrementTrigger>
  );
});

const IncrementTrigger = React.forwardRef<
  HTMLButtonElement,
  NumberInput.IncrementTriggerProps
>(function IncrementTrigger(props, ref) {
  return (
    <NumberInput.IncrementTrigger {...props} asChild ref={ref}>
      <Box
        color="primary.500"
        _hover={{ color: "primary.600", cursor: "pointer" }}
        _disabled={{ color: "gray.400" }}
      >
        <LuPlus size={20} />
      </Box>
    </NumberInput.IncrementTrigger>
  );
});

const DeleteTrigger = (props: { onClick: () => void }) => (
  <Box
    color="red.500"
    _hover={{ color: "red.600", cursor: "pointer" }}
    onClick={props.onClick}
  >
    <LuTrash size={20} />
  </Box>
);
