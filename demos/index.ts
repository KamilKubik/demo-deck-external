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
      "Crosshair tooltip synchronised across multiple series via shared: true",
      'Smooth spline interpolation — swap type to "line" for straight segments',
      "Year selector drives React state which triggers a smooth animated chart update",
      "useFetch hook with simulated network latency and graceful loading states",
    ],
  },
];
