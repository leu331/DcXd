// components/ui/InputField.tsx
import {
    FormControl,
    FormLabel,
    FormErrorMessage,
  } from "@chakra-ui/form-control";

  import { FieldError } from "react-hook-form";
  
  type InputFieldProps = {
    label: string;
    name: string;
    placeholder?: string;
    error?: FieldError;
    register: any;
    type?: string;
  };
  
  export function Input({
    label,
    name,
    placeholder,
    error,
    register,
    type = "text",
  }: InputFieldProps) {
    return (
      <FormControl isInvalid={!!error}>
        <FormLabel fontWeight="700" fontSize="14px" mb="8px">
          {label}
        </FormLabel>
        <Input
          placeholder={placeholder}
          type={type}
          {...register(name)}
        />
        <FormErrorMessage>{error?.message}</FormErrorMessage>
      </FormControl>
    );
  }
  