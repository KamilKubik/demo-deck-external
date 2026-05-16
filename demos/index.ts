import type { Demo } from "../components/types";

export const DEMOS: readonly Demo[] = [
  {
    id: "hc-line-spline",
    title: "Line & Spline Charts",
    subtitle: "Animated time-series with crosshair sync",
    stackblitzUrl:
      "https://stackblitz.com/edit/vitejs-vite-burfgft5?file=src%2FApp.tsx",
    tags: ["spline", "time-series", "animation"],
    description: [
      "useMemo-wrapped Highcharts.Options prevents unnecessary chart re-renders on unrelated state changes",
      "Crosshair tooltip synchronised across all three series via shared: true on the tooltip",
      'Smooth spline interpolation via type: "spline" — swap to "line" for straight segments',
      "Year-selector drives React state which rebuilds the options object and triggers a smooth chart update",
    ],
  },
];
