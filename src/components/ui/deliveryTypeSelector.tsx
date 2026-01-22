"use client";

import { HStack,  } from "@chakra-ui/react";
import { SelectableCard } from "./selectableCard";
import { GiKnifeFork } from "react-icons/gi";

import { IoBagHandleOutline } from "react-icons/io5";

import { MdOutlineDeliveryDining } from "react-icons/md";

import { useRadioGroup } from "@chakra-ui/radio";

type DeliveryType = "local" | "pickup" | "home";

interface Props {
  value: DeliveryType;
  onChange: (value: DeliveryType) => void;
}

export function DeliveryTypeSelector({ value, onChange }: Props) {
  const options: 
  { value: DeliveryType; label: string; icon: React.ReactNode }[] = [
    { value: "local", label: "Consumir no local", icon: <GiKnifeFork size={30} /> },
    { value: "pickup", label: "Retirar no local", icon: <IoBagHandleOutline size={30} /> },
    { value: "home", label: "Entregar em casa", icon: <MdOutlineDeliveryDining size={30} /> },
  ];

  const { getRootProps, getRadioProps } = useRadioGroup({
    name: "deliveryType",
    value,
    onChange,
  });

  return (
    <HStack {...getRootProps()} gap={4} textAlign="center" >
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
