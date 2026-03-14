import * as os from "node:os";
import * as pty from "node-pty";

export type PtyDataEvent = { paneId: number; data: string };
export type PtyExitEvent = { paneId: number; exitCode: number };

export class PtyManager {
  private readonly panes = new Map<number, pty.IPty>();
  private readonly onDataHandlers = new Set<(e: PtyDataEvent) => void>();
  private readonly onExitHandlers = new Set<(e: PtyExitEvent) => void>();

  onData(cb: (e: PtyDataEvent) => void): () => void {
    this.onDataHandlers.add(cb);
    return () => this.onDataHandlers.delete(cb);
  }

  onExit(cb: (e: PtyExitEvent) => void): () => void {
    this.onExitHandlers.add(cb);
    return () => this.onExitHandlers.delete(cb);
  }

  createPane(paneId: number, commandLine: string, cwd: string): void {
    if (this.panes.has(paneId)) return;

    const shell = os.platform() === "win32" ? "powershell.exe" : process.env.SHELL || "bash";
    const args = os.platform() === "win32" ? ["-NoLogo", "-Command", commandLine] : ["-lc", commandLine];

    const proc = pty.spawn(shell, args, {
      cwd,
      name: "xterm-256color",
      cols: 120,
      rows: 30,
      env: process.env as Record<string, string>
    });

    proc.onData((data) => this.onDataHandlers.forEach((h) => h({ paneId, data })));
    proc.onExit(({ exitCode }) => {
      this.panes.delete(paneId);
      this.onExitHandlers.forEach((h) => h({ paneId, exitCode }));
    });

    this.panes.set(paneId, proc);
  }

  write(paneId: number, text: string): void {
    this.panes.get(paneId)?.write(text);
  }

  broadcast(text: string): void {
    for (const proc of this.panes.values()) proc.write(text);
  }

  hasPane(paneId: number): boolean {
    return this.panes.has(paneId);
  }

  dispose(): void {
    for (const proc of this.panes.values()) proc.kill();
    this.panes.clear();
  }
}
