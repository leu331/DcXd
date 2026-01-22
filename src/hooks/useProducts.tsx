"use client";

import { createContext, useContext, useState, ReactNode } from 'react';
import { getProductsByCategory } from '@/services/products';
import { Product } from "@/types/Product";

interface ProductsContextProps {
    fetchProducts: (categoryId: string) => Promise<Product[]>;
    loading: boolean;
    error: Error | null;
}

const ProductsContext = createContext<ProductsContextProps | undefined>(undefined);

export const ProductsProvider = ({ children }: { children: ReactNode }) => {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    async function fetchProducts(categoryId: string): Promise<Product[]> {
        try {
            return await getProductsByCategory(categoryId);
        } catch (err) {
            setError(err as Error);
            return [];
        } finally {
            setLoading(false);
        }
    }

    return (
        <ProductsContext.Provider value={{ fetchProducts, loading, error }}>
            {children}
        </ProductsContext.Provider>
    );
};

export const useProducts = () => {
    const context = useContext(ProductsContext);
    if (context === undefined) {
        throw new Error('useProducts must be used within a ProductsProvider');
    }
    return context;
};