"use client";

import { createContext, useEffect, useState } from "react";
import ThemeConfigurator from "../Ui/ThemeConfigurator";
import GalaxyBackground from "../Ui/GalaxyBackground";

const THEME_COLORS = [
  { name: "Pure White", hex: "#ffffff" },
  { name: "Cyber Cyan", hex: "#00f0ff" },
  { name: "Neon Emerald", hex: "#00ff66" },
  { name: "Electric Amber", hex: "#ffcc00" },
  { name: "Crimson Red", hex: "#ff3333" },
  { name: "Vivid Purple", hex: "#b000ff" },
];

export const ThemeContext = createContext(THEME_COLORS[1].hex);

export default function ThemeWrapper({ children }: { children: React.ReactNode }) {
  const [activeColor, setActiveColor] = useState(THEME_COLORS[1].hex);

  useEffect(() => {
    document.documentElement.style.setProperty("--accent", activeColor);
  }, [activeColor]);

  return (
    <ThemeContext.Provider value={activeColor}>
      <GalaxyBackground color={activeColor} />
      <ThemeConfigurator
        activeColor={activeColor}
        setActiveColor={setActiveColor}
        colors={THEME_COLORS}
      />
      <div className="relative z-10">{children}</div>
    </ThemeContext.Provider>
  );
}