"use client";

import { useState } from "react";
import { MapPin, Shapes, Eye, Menu, X } from "lucide-react";
import { MapMode } from "../types/mapMode";

type MapToolsDrawerProps = {
  mode: MapMode;
  onChangeMode(mode: MapMode): void;
};

export function MapToolsDrawer({ mode, onChangeMode }: MapToolsDrawerProps) {
  const [open, setOpen] = useState(false);

  const Button = ({
    icon,
    label,
    value,
  }: {
    icon: React.ReactNode;
    label: string;
    value: MapMode;
  }) => (
    <button
      onClick={() => {
        onChangeMode(value);
        setOpen(false);
      }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        padding: "10px 12px",
        borderRadius: 6,
        border: "none",
        cursor: "pointer",
        background: mode === value ? "#e0f2ff" : "#f5f5f5",
        fontWeight: mode === value ? 600 : 400,
      }}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <>
      {/* FAB */}
      <button
        onClick={() => setOpen(true)}
        style={{
          position: "absolute",
          bottom: 20,
          right: 20,
          zIndex: 1200,
          width: 52,
          height: 52,
          borderRadius: "50%",
          border: "none",
          background: "#2563eb",
          color: "white",
          cursor: "pointer",
          boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
        }}
      >
        <Menu />
      </button>

      {/* Drawer */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            height: "100%",
            width: 260,
            zIndex: 1300,
            background: "white",
            padding: 16,
            boxShadow: "-4px 0 12px rgba(0,0,0,0.25)",
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <strong>Ferramentas do mapa</strong>
            <button
              onClick={() => setOpen(false)}
              style={{
                border: "none",
                background: "transparent",
                cursor: "pointer",
              }}
            >
              <X />
            </button>
          </div>

          <Button icon={<Eye size={18} />} label="Visualizar" value="view" />

          <Button
            icon={<MapPin size={18} />}
            label="Criar marker"
            value="create-marker"
          />

          <Button
            icon={<Shapes size={18} />}
            label="Criar região"
            value="create-region"
          />
        </div>
      )}
    </>
  );
}
