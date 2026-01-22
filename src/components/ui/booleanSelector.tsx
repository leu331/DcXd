"use client";

import { HStack} from "@chakra-ui/react";
import { useRadioGroup } from "@chakra-ui/radio"
import {SelectableCard} from "./selectableCard";
import { IoMdCloseCircleOutline } from "react-icons/io";
import { GoIssueClosed } from "react-icons/go";



interface YesNoSelectorProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

export const BooleanSelector = ({ value, onChange }: YesNoSelectorProps) => {
  const options = [
    { label: "Sim", value: true, icon: <GoIssueClosed/> },
    { label: "Não", value: false, icon: <IoMdCloseCircleOutline/> },
  ];

  const { getRootProps, getRadioProps } = useRadioGroup({
    name: "booleanSelector",
    value: String(value),
    onChange: (val) => onChange(val === "true"),
  });

  const group = getRootProps();

  return (
    <HStack {...group} gap={4}>
      {options.map((option) => {
        const radio = getRadioProps({ value: String(option.value) });
        return (
            <SelectableCard
            key={String(option.value)}
            label={option.label}
            icon={option.icon}
            {...radio}
          />     
        );
      })}
    </HStack>
  );
};
