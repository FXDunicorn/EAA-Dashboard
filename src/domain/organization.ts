import type { Asset, Assessment } from "./model";
import { analysisBelongsToAsset, orderAnalyses } from "./model.ts";

export const legalEntityId = "intesa-sanpaolo";
export const eaaAreas = [
  {
    id: "payment-accounts",
    name: "Conti di pagamento",
    description: "Servizi relativi ai conti di pagamento.",
  },
  {
    id: "consumer-credit",
    name: "Credito ai consumatori",
    description:
      "Servizi di credito ai consumatori, inclusi i mutui della demo.",
  },
  {
    id: "investments",
    name: "Servizi di investimento",
    description: "Servizi di investimento e relative offerte commerciali.",
  },
  {
    id: "electronic-money",
    name: "Moneta elettronica",
    description: "Servizi relativi alla moneta elettronica.",
  },
] as const;
export type EaaAreaId = (typeof eaaAreas)[number]["id"];
export const areaName = (id?: string) =>
  eaaAreas.find((area) => area.id === id)?.name;
export const validArea = (id?: string | null): EaaAreaId | undefined =>
  eaaAreas.find((area) => area.id === id)?.id;

export function assetsForArea(
  assets: Asset[],
  area?: string,
  entityId = legalEntityId,
) {
  return assets.filter(
    (asset) =>
      asset.legalEntityId === entityId &&
      (!area || asset.eaaAreaIds?.includes(area)),
  );
}

/** Shared analyses are selected by membership once, never multiplied per service. */
export function analysesForAssets(
  assessments: Assessment[],
  selectedAssets: Asset[],
  assets: Asset[],
) {
  return orderAnalyses(
    assessments.filter((analysis) =>
      selectedAssets.some((asset) =>
        analysisBelongsToAsset(analysis, asset.id),
      ),
    ),
    assets,
  );
}

/** Optional dashboard additions are a viewing choice, not a normative dependency. */
export function dashboardSelection(
  assets: Asset[],
  baseAssets: Asset[],
  includeProducts: boolean,
  functionIds: string[],
) {
  const services = baseAssets.filter((asset) => asset.kind === "service");
  const entities = new Set(services.map((asset) => asset.legalEntityId));
  const linkedProducts = new Set(
    services.flatMap((asset) => asset.linkedProductIds || []),
  );
  const ids = new Set(baseAssets.map((asset) => asset.id));
  for (const asset of assets) {
    if (!entities.has(asset.legalEntityId)) continue;
    if (
      (includeProducts &&
        asset.kind === "product" &&
        linkedProducts.has(asset.id)) ||
      (asset.kind === "component" && functionIds.includes(asset.id))
    )
      ids.add(asset.id);
  }
  return assets.filter((asset) => ids.has(asset.id));
}

/** Shared channels inherit EAA areas from the services in the current view. */
export function analysisAreaIds(
  analysis: Assessment,
  assets: Asset[],
  contextServices?: Asset[],
) {
  const members = analysis.sharedServiceIds
    ? assets.filter(
        (asset) =>
          asset.kind === "service" &&
          analysis.sharedServiceIds!.includes(asset.id) &&
          (!contextServices ||
            contextServices.some((service) => service.id === asset.id)),
      )
    : assets.filter((asset) => asset.id === analysis.assetId);
  return [...new Set(members.flatMap((asset) => asset.eaaAreaIds || []))];
}

/** Service navigation reuses existing analyses in the same Legal Entity. */
export function sharedServiceAnalyses(
  service: Asset,
  assets: Asset[],
  assessments: Assessment[],
) {
  if (service.kind !== "service")
    return { digital: [], products: [], functions: [] };
  const entityAssets = assets.filter(
    (asset) => asset.legalEntityId === service.legalEntityId,
  );
  const members = (kind: "product" | "component") => {
    const ids = new Set(
      entityAssets
        .filter(
          (asset) =>
            asset.kind === kind &&
            (kind === "product"
              ? service.linkedProductIds
              : service.linkedFunctionIds
            )?.includes(asset.id),
        )
        .map((asset) => asset.id),
    );
    return orderAnalyses(
      assessments.filter(
        (analysis) => ids.has(analysis.assetId) && !analysis.sharedServiceIds,
      ),
      assets,
    );
  };
  return {
    digital: orderAnalyses(
      assessments.filter(
        (analysis) =>
          analysis.sharedServiceIds?.includes(service.id) &&
          entityAssets.some((asset) => asset.id === analysis.assetId),
      ),
      assets,
    ),
    products: members("product"),
    functions: members("component"),
  };
}
