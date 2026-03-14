import { useEffect, useRef } from "preact/hooks";
import { Terminal } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import "xterm/css/xterm.css";

type Props = { output: string[] };

export function TerminalView({ output }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<Terminal>();
  const fitRef = useRef<FitAddon>();
  const writtenRef = useRef(0);

  useEffect(() => {
    if (!hostRef.current) return;
    const term = new Terminal({ convertEol: true, fontSize: 12 });
    const fit = new FitAddon();
    term.loadAddon(fit);
    term.open(hostRef.current);
    fit.fit();
    termRef.current = term;
    fitRef.current = fit;
    const onResize = () => fit.fit();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      term.dispose();
    };
  }, []);

  useEffect(() => {
    if (!termRef.current) return;
    for (let i = writtenRef.current; i < output.length; i++) termRef.current.write(output[i]);
    writtenRef.current = output.length;
  }, [output]);

  return <div ref={hostRef} class="h-full w-full overflow-hidden" />;
}
