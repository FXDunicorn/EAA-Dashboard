"use client";

import { useId } from "react";
import type { Asset } from "@/domain/model";
import {
  dashboardTypes,
  getDashboardType,
  dashboardAssetsForType,
} from "@/domain/dashboard-filters";

export function DashboardAssetPicker({
  assets,
  typeId,
  selectedId,
  onSelect,
}: {
  assets: Asset[];
  typeId: string;
  selectedId: string;
  onSelect: (typeId: string, id: string) => void;
}) {
  const id = useId();
  const typeChosen = Boolean(typeId);
  const group = getDashboardType(typeId);
  const options = dashboardAssetsForType(assets, typeId);
  const selected = options.find((asset) => asset.id === selectedId);
  return (
    <fieldset className="dashboard-combobox dashboard-level-picker">
      <legend>Mostra nella dashboard</legend>
      <div className="dashboard-picker-levels">
        <div className="dashboard-picker-level dashboard-picker-type">
          <label htmlFor={`${id}-kind`}>Tipologia</label>
          <select
            id={`${id}-kind`}
            value={typeChosen ? group.id : ""}
            onChange={(event) => {
              onSelect(event.target.value, "all");
            }}
          >
            <option value="" disabled>
              Seleziona una tipologia
            </option>
            {dashboardTypes.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        {typeChosen && (
          <div className="dashboard-picker-level">
            <label htmlFor={`${id}-asset`}>{group.single}</label>
            <select
              id={`${id}-asset`}
              value={selected?.id || "all"}
              onChange={(event) => onSelect(group.id, event.target.value)}
              disabled={!options.length}
            >
              <option value="all">{group.all}</option>
              {options.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </fieldset>
  );
}
