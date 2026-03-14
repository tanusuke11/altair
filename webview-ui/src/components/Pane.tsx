import { InputBox } from "./InputBox";
import { TerminalView } from "./TerminalView";

export type PaneState = {
  id: number;
  status: string;
  output: string[];
  history: string[];
};

type Props = {
  pane: PaneState;
  focused: boolean;
  onSend: (paneId: number, text: string) => void;
};

export function Pane({ pane, focused, onSend }: Props) {
  return (
    <section class={`flex min-h-0 flex-col rounded border ${focused ? "border-pink-500" : "border-vscodeBorder"}`}>
      <header class="flex items-center justify-between border-b border-vscodeBorder px-2 py-1 text-xs">
        <span>Pane {pane.id}</span>
        <span class="opacity-80">{pane.status}</span>
      </header>
      <div class="min-h-0 flex-1">
        <TerminalView output={pane.output} />
      </div>
      <div class="p-2">
        <InputBox history={pane.history} onSend={(text) => onSend(pane.id, text)} />
      </div>
    </section>
  );
}
