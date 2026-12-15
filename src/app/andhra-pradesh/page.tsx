import CategoryPage, { generateMetadata as genMeta } from "@/app/category/[slug]/page";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return genMeta({ params: Promise.resolve({ slug: "andhra-pradesh" }) });
}

export default function AndhraPradeshRoute() {
  return <CategoryPage params={Promise.resolve({ slug: "andhra-pradesh" })} />;
}
