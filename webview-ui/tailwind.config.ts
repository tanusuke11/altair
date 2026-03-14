import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        vscodeBg: "var(--vscode-editor-background)",
        vscodeFg: "var(--vscode-editor-foreground)",
        vscodeBorder: "var(--vscode-panel-border)"
      }
    }
  }
} satisfies Config;
