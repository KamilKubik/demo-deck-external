export interface Demo {
  readonly id: string;
  readonly title: string;
  readonly subtitle: string;
  readonly tags: readonly string[];
  readonly description: readonly string[];
  /** Full StackBlitz project URL, e.g. https://stackblitz.com/edit/my-project?file=src%2FApp.tsx */
  readonly stackblitzUrl: string;
}

/** Sidebar only needs these three fields — Demo satisfies this automatically. */
export type DemoMeta = Pick<Demo, "id" | "title" | "subtitle">;

export type ColorTheme = "light" | "dark";
