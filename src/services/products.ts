import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { api } from "../../utils/firebase/firebaseService";
import { Product } from "@/types/Product";
import { newUUID } from "../../utils/uuid";

const CACHE_EXPIRATION = 60 * 60 * 1000; 


export async function getProductsByCategory(
  categoryId: string
): Promise<Product[]> {
  const cacheKey = `products_by_category_${categoryId}`;

  // ✅ Garante que estamos no client antes de acessar localStorage
  if (typeof window !== "undefined") {
    const cachedData = localStorage.getItem(cacheKey);

    if (cachedData) {
      const { data, timestamp } = JSON.parse(cachedData);
      const now = new Date().getTime();

      if (now - timestamp < CACHE_EXPIRATION) {
        return data;
      }
    }
  }

  try {
    const products: Product[] = [];
    const productsRef = collection(api, "products");
    const categoryRef = doc(api, "categories", categoryId);
    const q = query(productsRef, where("category_id", "==", categoryRef));

    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      const {
        name,
        description,
        price,
        is_available,
        created_at,
        image_url,
      } = doc.data();

      products.push({
        id: doc.id,
        name,
        categoryId,
        description,
        price,
        isAvailable: is_available,
        createdAt: created_at.toDate().toISOString(),
        image_url,
      });
    });

    if (typeof window !== "undefined") {
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ data: products, timestamp: new Date().getTime() })
      );
    }

    return products;
  } catch (error) {
    throw error;
  }
}

export async function createProduct({
  categoryId,
  name,
  description,
  price,
  isAvailable,
  image_url,
}: Product): Promise<void> {
  try {
    const productRef = doc(collection(api, "products"), newUUID());
    const categoryRef = doc(api, "categories", categoryId);
    await setDoc(productRef, {
      category_id: categoryRef,
      name,
      description,
      price,
      is_available: isAvailable,
      image_url,
      created_at: new Date(),
    });
  } catch (error) {
    throw error;
  }
}
