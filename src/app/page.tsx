import { Catalog, Layout } from "@/components";
import { getCategories } from "@/services/categories";


export default async function Page() {
  const categories = await getCategories();

  return (
    <Layout>
      <Catalog categories={categories} />
    </Layout>
  );
}
