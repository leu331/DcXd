import { EmptyData, Layout, ProductDetails } from "@/components";
import { getCategoryBySlug } from "@/services/categories";
import { getProductsByCategory } from "@/services/products";
import { PageProps } from "../../../../.next/types/app/page";

interface ProductDetailsPageProps extends PageProps {
  params: Promise<{
    slug: string;
  }>;
}

const ProductDetailsPage = async ({ params }: ProductDetailsPageProps) => {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return (
      <Layout>
        <EmptyData dataName="Categoria" />;
      </Layout>
    );
  }

  const products = await getProductsByCategory(category.id);

  const availableProducts = products.filter((product) => product.isAvailable);

  if (products.length === 0) {
    return <EmptyData dataName="Produto" />;
  }

  return (
    <Layout>
      <ProductDetails products={availableProducts} category={category} />
    </Layout>
  );
};

export default ProductDetailsPage;
