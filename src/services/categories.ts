import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { api } from "../../utils/firebase/firebaseService";
import { Category } from "@/types/Category";

const CACHE_EXPIRATION = 60 * 60 * 1000; 

export async function getCategories(): Promise<Category[]> {
  if (typeof window !== "undefined") {
    const cached = localStorage.getItem("categories");
    if (cached) {
      const parsed = JSON.parse(cached);
      const isExpired = Date.now() - parsed.timestamp > CACHE_EXPIRATION;

      if (!isExpired) return parsed.data;
    }
  }

  try {
    const categoriesRef = collection(api, "categories");
    const categoriesSnapshot = await getDocs(categoriesRef);

    const categories: Category[] = categoriesSnapshot.docs.map((doc) => {
      const {
        name,
        slug,
        image_url,
        price,
        meter,
        size,
        serves_how_many_people,
        created_at,
      } = doc.data();

      return {
        id: doc.id,
        name,
        slug,
        imageUrl: image_url,
        price,
        meter,
        size,
        servesHowManyPeople: serves_how_many_people,
        createdAt: created_at.toDate().toString(),
      };
    });

    if (typeof window !== "undefined") {
      localStorage.setItem(
        "categories",
        JSON.stringify({ data: categories, timestamp: Date.now() })
      );
    }

    return categories;
  } catch (error) {
    throw error;
  }
}

export async function getCategoryBySlug(
  slug: string
): Promise<Category | null> {
  const cacheKey = `category-${slug}`;

  if (typeof window !== "undefined") {
    const cached = localStorage.getItem(cacheKey);
    if (cached) {
      const parsed = JSON.parse(cached);
      const isExpired = Date.now() - parsed.timestamp > CACHE_EXPIRATION;

      if (!isExpired) return parsed.data;
    }
  }

  try {
    let category: Category | null = null;
    const categoriesRef = collection(api, "categories");
    const q = query(categoriesRef, where("slug", "==", slug));
    const querySnapshot = await getDocs(q);

    querySnapshot.forEach((doc) => {
      const {
        name,
        image_url,
        price,
        meter,
        size,
        serves_how_many_people,
        created_at,
      } = doc.data();

      category = {
        id: doc.id,
        name,
        slug,
        imageUrl: image_url,
        price,
        meter,
        size,
        servesHowManyPeople: serves_how_many_people,
        createdAt: created_at.toDate().toString(),
      };
    });

    if (category && typeof window !== "undefined") {
      localStorage.setItem(
        cacheKey,
        JSON.stringify({ data: category, timestamp: Date.now() })
      );
    }

    return category;
  } catch (error) {
    throw error;
  }
}

export async function createCategory(
  name: string,
  slug: string,
  imageUrl: string,
  price: number,
  meter: number,
  size: string,
  servesHowManyPeople: number
): Promise<void> {
  try {
    const categoriesRef = collection(api, "categories");
    await setDoc(doc(categoriesRef), {
      name,
      slug,
      image_url: imageUrl,
      price,
      meter,
      size,
      serves_how_many_people: servesHowManyPeople,
      created_at: new Date(),
    });

    if (typeof window !== "undefined") {
      localStorage.removeItem("categories");
      localStorage.removeItem(`category-${slug}`);
    }
  } catch (error) {
    throw error;
  }
}
