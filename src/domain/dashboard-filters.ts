import type { Asset, AssetKind } from "./model.ts";

interface DashboardType {
  id: string;
  kind: AssetKind;
  label: string;
  single: string;
  all: string;
  fallbackAreaId?: string;
}

export const dashboardTypes: DashboardType[] = [
  {
    id: "credit-contracts",
    kind: "service",
    label: "Servizi bancari - Contratti di credito",
    single: "Servizio",
    all: "Tutti i servizi",
    fallbackAreaId: "consumer-credit",
  },
  {
    id: "investment-services",
    kind: "service",
    label: "Servizi bancari - Servizi e attività di investimento",
    single: "Servizio",
    all: "Tutti i servizi",
    fallbackAreaId: "investments",
  },
  {
    id: "payment-services",
    kind: "service",
    label: "Servizi bancari - Servizi di pagamento",
    single: "Servizio",
    all: "Tutti i servizi",
  },
  {
    id: "payment-account-services",
    kind: "service",
    label: "Servizi bancari - Servizi collegati al conto di pagamento",
    single: "Servizio",
    all: "Tutti i servizi",
    fallbackAreaId: "payment-accounts",
  },
  {
    id: "e-commerce",
    kind: "service",
    label: "Servizi di commercio elettronico",
    single: "Servizio",
    all: "Tutti i servizi",
  },
  {
    id: "product",
    kind: "product",
    label: "Prodotti",
    single: "Prodotto",
    all: "Tutti i prodotti",
  },
  {
    id: "component",
    kind: "component",
    label: "Funzionalità trasversali",
    single: "Funzionalità trasversale",
    all: "Tutte le funzionalità trasversali",
  },
];

export const getDashboardType = (id: string) =>
  dashboardTypes.find((type) => type.id === id) || dashboardTypes[3];

/** Explicit service categories take priority. Only the three established area mappings are inferred. */
export function dashboardAssetsForType(assets: Asset[], typeId: string) {
  const type = getDashboardType(typeId);
  return assets.filter(
    (asset) =>
      asset.kind === type.kind &&
      (type.kind !== "service" ||
        (asset.serviceCategoryId
          ? asset.serviceCategoryId === type.id
          : !!type.fallbackAreaId &&
            !!asset.eaaAreaIds?.includes(type.fallbackAreaId))),
  );
}

export function dashboardTypeForAsset(asset?: Asset) {
  return (
    dashboardTypes.find(
      (type) => asset && dashboardAssetsForType([asset], type.id).length,
    )?.id || "payment-account-services"
  );
}
