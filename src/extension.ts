import * as path from "node:path";
import * as vscode from "vscode";
import { Orchestrator } from "./orchestrator";
import { PtyManager } from "./pty/PtyManager";

const MAX_PANES = 6;

export function activate(context: vscode.ExtensionContext): void {
  const pty = new PtyManager();
  let panel: vscode.WebviewPanel | undefined;
  const paneIds = new Set<number>([1]);

  const orchestrator = new Orchestrator(() => {
    if (!panel) return;
    const next = nextPaneId(paneIds);
    if (!next) return;
    paneIds.add(next);
    spawnAgent(pty, next, vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? process.cwd());
    panel.webview.postMessage({ type: "PANE_CREATED", paneId: next, status: "searching" });
    panel.webview.postMessage({ type: "AUTO_LAYOUT", paneCount: paneIds.size });
  });

  pty.onData(({ paneId, data }) => {
    orchestrator.inspectOutput(paneId, data);
    panel?.webview.postMessage({ type: "PTY_DATA", paneId, data });
  });

  pty.onExit(({ paneId, exitCode }) => {
    panel?.webview.postMessage({ type: "PANE_STATUS", paneId, status: `exited(${exitCode})` });
  });

  const open = vscode.commands.registerCommand("altair.open", () => {
    if (panel) {
      panel.reveal(vscode.ViewColumn.Beside);
      return;
    }

    panel = vscode.window.createWebviewPanel("altair", "Altair", vscode.ViewColumn.Beside, {
      enableScripts: true,
      retainContextWhenHidden: true
    });

    panel.webview.html = getWebviewHtml(panel.webview, context.extensionUri);

    const cwd = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? process.cwd();
    if (!pty.hasPane(1)) spawnAgent(pty, 1, cwd);

    panel.webview.onDidReceiveMessage((msg) => {
      if (msg?.type === "CMD") pty.write(msg.paneId, `${msg.text}\r`);
      if (msg?.type === "BROADCAST") pty.broadcast(`${msg.text}\r`);
      if (msg?.type === "REQUEST_INIT") {
        panel?.webview.postMessage({ type: "INIT", panes: Array.from(paneIds) });
      }
    });

    panel.onDidDispose(() => {
      panel = undefined;
      pty.dispose();
      paneIds.clear();
      paneIds.add(1);
    });
  });

  const focusCommands = [1, 2, 3, 4, 5, 6].map((n) =>
    vscode.commands.registerCommand(`altair.focusPane${n}`, () => {
      panel?.webview.postMessage({ type: "FOCUS_PANE", paneId: n });
    })
  );

  context.subscriptions.push(open, ...focusCommands);
}

function spawnAgent(pty: PtyManager, paneId: number, cwd: string): void {
  const cmd = process.env.ALTAIR_AGENT_CMD || "claude";
  pty.createPane(paneId, cmd, cwd);
}

function nextPaneId(existing: Set<number>): number | undefined {
  for (let i = 1; i <= MAX_PANES; i++) if (!existing.has(i)) return i;
  return undefined;
}

function getWebviewHtml(webview: vscode.Webview, extUri: vscode.Uri): string {
  const js = webview.asWebviewUri(vscode.Uri.joinPath(extUri, "dist", "webview", "assets", "main.js"));
  const css = webview.asWebviewUri(vscode.Uri.joinPath(extUri, "dist", "webview", "assets", "main.css"));

  return `<!doctype html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src ${webview.cspSource};">
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link href="${css}" rel="stylesheet" />
  <title>Altair</title>
</head>
<body>
  <div id="app"></div>
  <script type="module" src="${js}"></script>
</body>
</html>`;
}

export function deactivate(): void {}
