import { AnalysisHome } from "@/components/workspace-entry";

export default async function AnalysisPage({
  searchParams,
}: {
  searchParams: Promise<{ area?: string; catalog?: string }>;
}) {
  const query = await searchParams;
  return (
    <AnalysisHome initialAreaId={query.area} initialCatalogId={query.catalog} />
  );
}
