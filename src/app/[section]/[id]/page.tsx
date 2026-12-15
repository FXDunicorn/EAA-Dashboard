import { notFound, redirect } from "next/navigation";
import { assessments, assets } from "@/data/demo";
import { analysisHref } from "@/domain/model";
import { WorkspacePage } from "@/components/workspace";
import { CatalogLibrary } from "@/components/catalog-panel";
const sections = [
  "projects",
  "services",
  "products",
  "components",
  "assessments",
  "catalog",
  "gaps",
] as const;
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ section: string; id: string }>;
  searchParams: Promise<{ analysis?: string; catalog?: string }>;
}) {
  const { section, id } = await params;
  const query = await searchParams;
  if (section === "projects")
    redirect("/legal-entities/intesa-sanpaolo/dashboard");
  if (section === "catalog") return <CatalogLibrary initialId={id} />;
  if (section === "assessments") {
    const analysis = assessments.find((a) => a.id === id);
    if (analysis) redirect(analysisHref(analysis, assets));
  }
  if (!sections.includes(section as (typeof sections)[number])) notFound();
  return (
    <WorkspacePage
      section={section as (typeof sections)[number]}
      id={id}
      initialAnalysisId={query.analysis}
      initialCatalogId={query.catalog}
      key={`${section}/${id}`}
    />
  );
}
