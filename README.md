# Altair Agents Dashboard

## Setup
```bash
npm install
npm --prefix webview-ui install
npm run build
```

## Run (Extension Development Host)
1. Open this folder in VS Code  
2. Press `F5` to launch the Extension Development Host  
3. Open the Command Palette and run `Altair: Open Control Panel`

## Notes
- Default agent launch command: `claude`
- To override it, set the `ALTAIR_AGENT_CMD` environment variable

## Specification Snapshot

### Product Goal
Altair provides a VS Code control plane for running multiple AI coding agents as a coordinated team, with both automatic orchestration and manual operator control.

### Tech Stack
- **Extension Host**: VS Code Extension API
- **Webview UI**: Preact + Tailwind CSS
- **Terminal Rendering**: xterm.js
- **PTY Process Control**: node-pty
- **Webview Build**: Vite

### Functional Requirements
1. **Dynamic Grid Layout (1–6 panes)**
   - Presets: solo, 2/3 columns, 2x2, 3x2
   - Auto-expand when sub-agents are spawned
   - Resizable panes

2. **Auto-Pilot Sub-Agent Routing**
   - Detect sub-agent triggers from main output stream
   - Auto-assign new PTY sessions to empty panes
   - Per-pane task/status badges

3. **Hybrid Manual + Auto Control**
   - Independent prompt input per pane
   - Broadcast prompt to all active panes
   - Focus switching via `Alt + 1..6`

4. **Smart Input**
   - `Enter` to send
   - `Shift + Enter` for newline
   - Per-pane prompt history

### Risks and Mitigations
- **Performance (up to 6 active panes)**: throttle inactive pane rendering and reduce redraw pressure.
- **Native dependency portability (`node-pty`)**: include compatible binaries or run `electron-rebuild` in CI/release pipeline.

