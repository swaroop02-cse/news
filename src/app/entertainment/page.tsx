import CategoryPage, { generateMetadata as genMeta } from "@/app/category/[slug]/page";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return genMeta({ params: Promise.resolve({ slug: "entertainment" }) });
}

export default function EntertainmentRoute() {
  return <CategoryPage params={Promise.resolve({ slug: "entertainment" })} />;
}
