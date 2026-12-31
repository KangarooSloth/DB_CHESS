export const BOARD_THEMES = {
  green: {
    name: "Tournament Green",
    light: "#eeeed2",
    dark: "#769656",
    // High-contrast electric cyan & amber so nothing blends into green!
    fromColor: "#f59e0b",
    toColor: "#0ea5e9",
    arrowColor: "#0284c7",
  },
  wood: {
    name: "Classic Wood",
    light: "#f0d9b5",
    dark: "#b58863",
    fromColor: "#eab308",
    toColor: "#16a34a",
    arrowColor: "#15803d",
  },
  blue: {
    name: "Ocean Blue",
    light: "#dee3e6",
    dark: "#8ca2ad",
    fromColor: "#f59e0b",
    toColor: "#10b981",
    arrowColor: "#059669",
  },
  dark: {
    name: "Midnight Slate",
    light: "#9ea3ab",
    dark: "#4b515c",
    fromColor: "#fbbf24",
    toColor: "#38bdf8",
    arrowColor: "#38bdf8",
  },
};

export const PIECE_STYLES = {
  default: { name: "Classic Default", custom: false },
  emerald: {
    name: "Emerald & Ivory",
    custom: true,
    wFill: "#fffdf5",
    wStroke: "#2b2b2b",
    bFill: "#1e5631",
    bStroke: "#d8f3dc",
  },
  cyber: {
    name: "Cyber Neon (Cyan vs Crimson)",
    custom: true,
    wFill: "#00f5d4",
    wStroke: "#0b132b",
    bFill: "#ff2a6d",
    bStroke: "#1a000d",
  },
  royal: {
    name: "Royal Gold vs Obsidian",
    custom: true,
    wFill: "#ffd166",
    wStroke: "#3d2c00",
    bFill: "#22223b",
    bStroke: "#c9ada7",
  },
};
