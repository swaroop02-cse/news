import CategoryPage, { generateMetadata as genMeta } from "@/app/category/[slug]/page";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return genMeta({ params: Promise.resolve({ slug: "technology" }) });
}

export default function TechnologyRoute() {
  return <CategoryPage params={Promise.resolve({ slug: "technology" })} />;
}
