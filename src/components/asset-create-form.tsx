"use client";
import { useState, type FormEvent } from "react";
import { eaaAreas } from "@/domain/organization";
import { componentTypes } from "@/data/demo";
import type { Asset, AssetKind } from "@/domain/model";
import { useStore } from "./store";

export function AssetCreateForm({
  kind,
  onClose,
  onCreated,
}: {
  kind: AssetKind;
  onClose: () => void;
  onCreated: (asset: Asset) => void;
}) {
  const { projects, addAssetAndAnalyses } = useStore();
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [area, setArea] = useState("payment-accounts");
  const [category, setCategory] = useState(componentTypes[0].id);
  const [error, setError] = useState("");
  const label =
    kind === "product"
      ? "prodotto"
      : kind === "component"
        ? "funzionalità"
        : "servizio";
  function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const result = addAssetAndAnalyses({
        name,
        owner,
        kind,
        eaaAreaId: kind === "component" ? undefined : area,
        categoryId: kind === "component" ? category : undefined,
        projectId: projects[0]?.id || "",
        channels: [],
      });
      onCreated(result.asset);
    } catch (error) {
      setError((error as Error).message);
    }
  }
  return (
    <form
      id={`add-${kind}-form`}
      className="inline-service-form"
      aria-label={`Aggiungi ${label}`}
      onSubmit={submit}
    >
      <label>
        Nome {label}
        <input
          autoFocus
          required
          maxLength={100}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      {kind === "component" ? (
        <label>
          Categoria
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {componentTypes.map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <label>
          Ambito EAA
          <select
            value={area}
            onChange={(event) => setArea(event.target.value)}
          >
            {eaaAreas.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Owner attività
        <input
          value={owner}
          onChange={(event) => setOwner(event.target.value)}
          placeholder="Da assegnare"
        />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="heading-buttons">
        <button type="submit" className="button primary">
          Aggiungi
        </button>
        <button type="button" className="button secondary" onClick={onClose}>
          Annulla
        </button>
      </div>
    </form>
  );
}
