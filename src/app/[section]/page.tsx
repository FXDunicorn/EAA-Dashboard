import { notFound, redirect } from "next/navigation";
import { analysisHome } from "@/domain/workspace-navigation";
import { validArea } from "@/domain/organization";
import { WorkspacePage } from "@/components/workspace";
import { CatalogLibrary } from "@/components/catalog-panel";
const sections = [
  "documents",
  "dashboard",
  "projects",
  "services",
  "products",
  "components",
  "assessments",
  "catalog",
  "channels",
  "gaps",
] as const;
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{
    tab?: string;
    content?: string;
    catalog?: string;
    analysis?: string;
    area?: string;
  }>;
}) {
  const { section } = await params;
  const query = await searchParams;
  if (["services", "products", "components"].includes(section)) {
    const target = new URLSearchParams();
    const area = validArea(query.area);
    if (area) target.set("area", area);
    if (query.catalog) target.set("catalog", query.catalog);
    redirect(`${analysisHome}${target.size ? `?${target}` : ""}`);
  }
  if (section === "projects")
    redirect("/legal-entities/intesa-sanpaolo/dashboard");
  if (section === "dashboard")
    redirect("/legal-entities/intesa-sanpaolo/dashboard");
  if (section === "catalog")
    return (
      <CatalogLibrary
        initialView={query.content === "documents" ? "documents" : "references"}
      />
    );
  if (section === "documents") redirect("/catalog?content=documents");
  if (section === "assessments")
    redirect(
      query.catalog
        ? `/services?catalog=${encodeURIComponent(query.catalog)}`
        : "/services",
    );
  if (!sections.includes(section as (typeof sections)[number])) notFound();
  return (
    <WorkspacePage
      section={section as Exclude<(typeof sections)[number], "documents">}
      initialCatalogTab={query.tab}
      initialCatalogId={query.catalog}
      initialAnalysisId={query.analysis}
      initialAreaId={query.area}
      key={section}
    />
  );
}
export function generateStaticParams() {
  return sections.map((section) => ({ section }));
}
