"use client";

import { HStack, Button } from "@chakra-ui/react";

const categories = [
  { id: "todos", label: "Todos" },
  { id: "favoritos", label: "Favoritos" },
  { id: "mais_pedidos", label: "Mais pedidos" },
  { id: "ofertas", label: "Ofertas" },
];

interface CategoryFilterProps {
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
}

export const CategoryFilter = ({
  selectedCategory,
  setSelectedCategory,
}: CategoryFilterProps) => {
  return (
    <HStack  paddingBlock={4}>
      {categories.map((category) => (
        <Button
          key={category.id}
          onClick={() => setSelectedCategory(category.id)}
          variant={selectedCategory === category.id ? "solid" : "ghost"}
          bg={selectedCategory === category.id ? "red.50" : "gray.100"}
          color={selectedCategory === category.id ? "red.500" : "gray.500"}
          _hover={{ bg: selectedCategory === category.id ? "red.100" : "gray.200" }}
          borderRadius="full"
          px={4}
        >
          {category.label}
        </Button>
      ))}
    </HStack>
  );
};
