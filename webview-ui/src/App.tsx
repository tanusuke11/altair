import { useEffect, useMemo, useState } from "preact/hooks";
import { Grid, type Preset } from "./components/Grid";
import type { PaneState } from "./components/Pane";
import { useVsCodeApi } from "./hooks/useVsCodeApi";

type Msg =
  | { type: "INIT"; panes: number[] }
  | { type: "PANE_CREATED"; paneId: number; status?: string }
  | { type: "PANE_STATUS"; paneId: number; status: string }
  | { type: "PTY_DATA"; paneId: number; data: string }
  | { type: "AUTO_LAYOUT"; paneCount: number }
  | { type: "FOCUS_PANE"; paneId: number };

export function App() {
  const vscode = useVsCodeApi();
  const [panes, setPanes] = useState<PaneState[]>([{ id: 1, status: "ready", output: [], history: [] }]);
  const [focusedPaneId, setFocusedPaneId] = useState(1);
  const [preset, setPreset] = useState<Preset>("solo");
  const [broadcast, setBroadcast] = useState("");

  useEffect(() => {
    vscode.postMessage({ type: "REQUEST_INIT" });
    const h = (ev: MessageEvent<Msg>) => {
      const msg = ev.data;
      if (msg.type === "INIT") {
        setPanes(msg.panes.map((id) => ({ id, status: "ready", output: [], history: [] })));
      }
      if (msg.type === "PANE_CREATED") {
        setPanes((prev) =>
          prev.some((p) => p.id === msg.paneId) ? prev : [...prev, { id: msg.paneId, status: msg.status ?? "ready", output: [], history: [] }]
        );
      }
      if (msg.type === "PANE_STATUS") {
        setPanes((prev) => prev.map((p) => (p.id === msg.paneId ? { ...p, status: msg.status } : p)));
      }
      if (msg.type === "PTY_DATA") {
        setPanes((prev) => prev.map((p) => (p.id === msg.paneId ? { ...p, output: [...p.output, msg.data] } : p)));
      }
      if (msg.type === "AUTO_LAYOUT") {
        setPreset(msg.paneCount <= 1 ? "solo" : msg.paneCount <= 2 ? "cols2" : msg.paneCount <= 3 ? "cols3" : msg.paneCount <= 4 ? "quad" : "six");
      }
      if (msg.type === "FOCUS_PANE") setFocusedPaneId(msg.paneId);
    };
    window.addEventListener("message", h);
    return () => window.removeEventListener("message", h);
  }, [vscode]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (!e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= 6) setFocusedPaneId(n);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  const sorted = useMemo(() => [...panes].sort((a, b) => a.id - b.id), [panes]);

  const sendToPane = (paneId: number, text: string) => {
    vscode.postMessage({ type: "CMD", paneId, text });
    setPanes((prev) => prev.map((p) => (p.id === paneId ? { ...p, history: [...p.history, text] } : p)));
  };

  return (
    <main class="h-screen bg-vscodeBg text-vscodeFg">
      <header class="flex items-center gap-2 border-b border-vscodeBorder p-2">
        <select class="rounded border border-vscodeBorder bg-transparent px-2 py-1 text-xs" value={preset} onChange={(e) => setPreset((e.target as HTMLSelectElement).value as Preset)}>
          <option value="solo">Solo</option>
          <option value="cols2">Relay 2</option>
          <option value="cols3">Relay 3</option>
          <option value="quad">Squad 2x2</option>
          <option value="six">Squad 3x2</option>
        </select>
        <input
          class="flex-1 rounded border border-vscodeBorder bg-transparent px-2 py-1 text-xs"
          value={broadcast}
          onInput={(e) => setBroadcast((e.target as HTMLInputElement).value)}
          placeholder="Broadcast prompt"
        />
        <button
          class="rounded border border-vscodeBorder px-2 py-1 text-xs"
          onClick={() => {
            if (!broadcast.trim()) return;
            vscode.postMessage({ type: "BROADCAST", text: broadcast });
            setBroadcast("");
          }}
        >
          Send All
        </button>
      </header>
      <Grid panes={sorted} focusedPaneId={focusedPaneId} preset={preset} onSend={sendToPane} />
    </main>
  );
}
