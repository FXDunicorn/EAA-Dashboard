"use client";

import Link from "next/link";
import { useState } from "react";
import { AssetCreateForm } from "./asset-create-form";
import { CatalogButton } from "./catalog-panel";
import { Icon } from "./icons";
import { assetsForArea } from "@/domain/organization";
import {
  dashboardTypes,
  dashboardAssetsForType,
} from "@/domain/dashboard-filters";
import type { Asset, AssetKind } from "@/domain/model";
import { useStore } from "./store";
import { ImportXmeButton } from "./import-xme";

export function AnalysisHome({
  initialCatalogId,
}: {
  initialAreaId?: string;
  initialCatalogId?: string;
}) {
  const [formKind, setFormKind] = useState<AssetKind | null>(null);
  const { assets } = useStore();
  const entityAssets = assetsForArea(assets);
  const services = entityAssets.filter((asset) => asset.kind === "service");
  const products = entityAssets.filter((asset) => asset.kind === "product");
  const functions = entityAssets.filter((asset) => asset.kind === "component");
  function assetHref(asset: Asset) {
    return `/${asset.kind === "service" ? "services" : asset.kind === "product" ? "products" : "components"}/${asset.id}`;
  }
  function objectLink(asset: Asset) {
    return (
      <Link
        href={assetHref(asset)}
        className="analysis-object-link"
        key={asset.id}
        aria-label={`Valuta ${asset.name}`}
      >
        <span>{asset.name}</span>
        <Icon name="arrow" size={16} />
      </Link>
    );
  }
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h1>Analisi</h1>
          <p>Scegli il servizio, il prodotto o la funzionalità da valutare.</p>
        </div>
        <ImportXmeButton />
        <CatalogButton
          key={initialCatalogId || "catalog"}
          initialId={initialCatalogId}
          hideTrigger
        />
      </div>
      <div className="analysis-scope-columns analysis-hierarchy">
        <section
          data-tour="analysis-services"
          className="panel analysis-scope-panel"
          aria-label="Servizi"
        >
          <header>
            <Icon name="services" size={21} />
            <h2>Servizi</h2>
            <span className="analysis-home-count">{services.length}</span>
            <button
              id="add-service-trigger"
              className="button secondary add-service-trigger"
              aria-expanded={formKind === "service"}
              aria-controls="add-service-form"
              onClick={() =>
                setFormKind(formKind === "service" ? null : "service")
              }
            >
              <Icon name="plus" size={15} /> Aggiungi servizio
            </button>
          </header>
          {formKind === "service" && (
            <AssetCreateForm
              kind="service"
              onClose={() => {
                setFormKind(null);
                document.getElementById("add-service-trigger")?.focus();
              }}
              onCreated={() => {
                setFormKind(null);
                document.getElementById("add-service-trigger")?.focus();
              }}
            />
          )}
          <div className="analysis-service-areas">
            {dashboardTypes
              .filter((type) => type.kind === "service")
              .map((category) => {
                const items = dashboardAssetsForType(entityAssets, category.id);
                const content = (
                  <div className="analysis-service-area-content">
                    <ul className="analysis-service-list">
                      {items.map((asset) => (
                        <li key={asset.id}>{objectLink(asset)}</li>
                      ))}
                    </ul>
                    {!items.length && (
                      <p className="analysis-scope-empty">Nessun servizio.</p>
                    )}
                  </div>
                );
                return (
                  <details key={category.id} className="analysis-service-area">
                    <summary className="analysis-area-title">
                      <span
                        className="analysis-area-chevron"
                        aria-hidden="true"
                      >
                        <Icon name="chevron" size={18} />
                      </span>
                      <span className="analysis-area-name">
                        {category.label}
                      </span>
                      <span>{items.length}</span>
                    </summary>
                    {content}
                  </details>
                );
              })}
          </div>
        </section>
        <section className="panel analysis-scope-panel" aria-label="Prodotti">
          <header>
            <Icon name="products" size={21} />
            <h2>Prodotti</h2>
            <span className="analysis-home-count">{products.length}</span>
            <button
              id="add-product-trigger"
              className="button secondary add-service-trigger"
              aria-expanded={formKind === "product"}
              aria-controls="add-product-form"
              onClick={() =>
                setFormKind(formKind === "product" ? null : "product")
              }
            >
              <Icon name="plus" size={15} /> Aggiungi prodotto
            </button>
          </header>
          {formKind === "product" && (
            <AssetCreateForm
              kind="product"
              onClose={() => {
                setFormKind(null);
                document.getElementById("add-product-trigger")?.focus();
              }}
              onCreated={() => {
                setFormKind(null);
                document.getElementById("add-product-trigger")?.focus();
              }}
            />
          )}
          <div className="analysis-scope-items">
            {products.map(objectLink)}
            {!products.length && (
              <p className="analysis-scope-empty">Nessun prodotto.</p>
            )}
          </div>
        </section>
        <section
          className="panel analysis-scope-panel"
          aria-label="Funzionalità trasversali"
        >
          <header>
            <Icon name="components" size={21} />
            <h2>Funzionalità trasversali</h2>
            <span className="analysis-home-count">{functions.length}</span>
          </header>
          <div className="analysis-scope-items">
            {functions.map(objectLink)}
            {!functions.length && (
              <p className="analysis-scope-empty">Nessuna funzionalità.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
