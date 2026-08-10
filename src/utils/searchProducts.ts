import type { ProductType } from "../components/Product";

let cachedProducts: ProductType[] | null = null;
let fetchPromise: Promise<ProductType[]> | null = null;

export async function getAllProductsCached(): Promise<ProductType[]> {
  if (cachedProducts) return cachedProducts;

  if (fetchPromise) return fetchPromise;

  fetchPromise = (async (): Promise<ProductType[]> => {
    try {
      const res = await fetch(
        "https://ecommerce.routemisr.com/api/v1/products?limit=100",
      );
      const data = await res.json();
      const products: ProductType[] = data.data || [];
      cachedProducts = products;
      return products;
    } catch (err) {
      console.error("Error fetching products for search:", err);
      return [];
    } finally {
      fetchPromise = null;
    }
  })();

  return fetchPromise;
}

export function filterProductsByTitle(
  products: ProductType[],
  query: string,
): ProductType[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return products.filter((p) => p.title.toLowerCase().includes(q));
}
