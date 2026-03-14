type SpawnCallback = (sourcePaneId: number) => void;

export class Orchestrator {
  private readonly pattern = /(sub[- ]?agent|agent team|delegat(e|ing))/i;
  private readonly cooldown = new Map<number, number>();

  constructor(private readonly onSpawnRequested: SpawnCallback) {}

  inspectOutput(paneId: number, chunk: string): void {
    if (!this.pattern.test(chunk)) return;

    const now = Date.now();
    const last = this.cooldown.get(paneId) ?? 0;
    if (now - last < 4000) return;

    this.cooldown.set(paneId, now);
    this.onSpawnRequested(paneId);
  }
}
