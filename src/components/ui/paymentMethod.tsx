"use client";

import { HStack } from "@chakra-ui/react";
import { SelectableCard } from "./selectableCard";
import {useRadioGroup } from "@chakra-ui/radio"

import { FaPix } from "react-icons/fa6";
import { FaCreditCard } from "react-icons/fa6"
import { BsCash } from "react-icons/bs";

type PaymentMethod = "pix" | "card" | "cash";

interface Props {
  value: PaymentMethod;
  onChange: (value: PaymentMethod) => void;
}

export function PaymentMethodSelector({ value, onChange }: Props) {
  const options: { value: PaymentMethod; label: string; icon: React.ReactNode }[] = [
    { value: "pix", label: "Pix", icon: <FaPix size={30} /> },
    { value: "card", label: "Cartão", icon: <FaCreditCard size={30} /> },
    { value: "cash", label: "Dinheiro", icon: <BsCash size={30} /> },
  ];

  const { getRootProps, getRadioProps } = useRadioGroup({
    name: "paymentMethod",
    value,
    onChange,
  });

  return (
    <HStack {...getRootProps()} gap={4}>
      {options.map((option) => (
        <SelectableCard
          key={option.value}
          {...getRadioProps({ value: option.value })}
          label={option.label}
          icon={option.icon}
        />
      ))}
    </HStack>
  );
}
