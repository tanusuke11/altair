import { Pane, type PaneState } from "./Pane";

export type Preset = "solo" | "cols2" | "cols3" | "quad" | "six";

type Props = {
  panes: PaneState[];
  focusedPaneId: number;
  preset: Preset;
  onSend: (paneId: number, text: string) => void;
};

export function Grid({ panes, focusedPaneId, preset, onSend }: Props) {
  const style = layoutStyle(preset, panes.length);
  return (
    <div class="grid h-[calc(100vh-90px)] gap-2 p-2" style={style}>
      {panes.map((p) => (
        <Pane key={p.id} pane={p} focused={p.id === focusedPaneId} onSend={onSend} />
      ))}
    </div>
  );
}

function layoutStyle(preset: Preset, count: number): Record<string, string> {
  if (preset === "solo" || count === 1) return { gridTemplateColumns: "1fr", gridAutoRows: "1fr" };
  if (preset === "cols2") return { gridTemplateColumns: "1fr 1fr", gridAutoRows: "1fr" };
  if (preset === "cols3") return { gridTemplateColumns: "1fr 1fr 1fr", gridAutoRows: "1fr" };
  if (preset === "quad") return { gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr" };
  return { gridTemplateColumns: "1fr 1fr 1fr", gridTemplateRows: "1fr 1fr" };
}
