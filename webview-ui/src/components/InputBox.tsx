import { useState } from "preact/hooks";

type Props = {
  history: string[];
  onSend: (text: string) => void;
};

export function InputBox({ history, onSend }: Props) {
  const [text, setText] = useState("");
  const [histIdx, setHistIdx] = useState(-1);

  return (
    <textarea
      class="w-full resize-none rounded border border-vscodeBorder bg-transparent p-2 text-sm"
      rows={2}
      value={text}
      onInput={(e) => setText((e.target as HTMLTextAreaElement).value)}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          const v = text.trim();
          if (!v) return;
          onSend(v);
          setText("");
          setHistIdx(-1);
          return;
        }
        if (e.key === "ArrowUp" && history.length) {
          e.preventDefault();
          const next = Math.min(histIdx + 1, history.length - 1);
          setHistIdx(next);
          setText(history[history.length - 1 - next] ?? "");
        }
      }}
      placeholder="Enter: send / Shift+Enter: newline"
    />
  );
}
