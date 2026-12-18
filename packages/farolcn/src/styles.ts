export const styles = `
:host {
  all: initial !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: 2147483647 !important;
  display: block !important;
  width: 100% !important;
  height: 100% !important;
  max-width: none !important;
  max-height: none !important;
  overflow: visible !important;
  background: none !important;
  pointer-events: none !important;
  --background: var(--farolcn-background, #ffffff);
  --foreground: var(--farolcn-foreground, #18181b);
  --muted: var(--farolcn-muted, #f4f4f5);
  --muted-foreground: var(--farolcn-muted-foreground, #5b5b64);
  --border: var(--farolcn-border, #e4e4e7);
  --primary: var(--farolcn-primary, #18181b);
  --primary-foreground: var(--farolcn-primary-foreground, #ffffff);
  --ring: var(--farolcn-ring, #ffffff);
  --overlay: var(--farolcn-overlay, rgb(0 0 0 / 0.6));
  --radius: var(--farolcn-radius, 12px);
  --duration: var(--farolcn-duration, 260ms);
}

:host([data-theme='dark']) {
  --background: var(--farolcn-background, #1c1c20);
  --foreground: var(--farolcn-foreground, #fafafa);
  --muted: var(--farolcn-muted, #2a2a30);
  --muted-foreground: var(--farolcn-muted-foreground, #b4b4be);
  --border: var(--farolcn-border, #3a3a42);
  --primary: var(--farolcn-primary, #fafafa);
  --primary-foreground: var(--farolcn-primary-foreground, #18181b);
  --ring: var(--farolcn-ring, #fafafa);
  --overlay: var(--farolcn-overlay, rgb(0 0 0 / 0.72));
}

*, *::before, *::after {
  box-sizing: border-box;
}

.overlay, .blocker, .ring {
  position: fixed;
  top: 0;
  left: 0;
}

.overlay {
  width: 100%;
  height: 100%;
  background: var(--overlay);
  pointer-events: auto;
}

.blocker {
  pointer-events: auto;
}

.ring {
  border: 2px solid var(--ring);
  pointer-events: none;
}

.blocker[hidden], .ring[hidden] {
  display: none;
}

.card {
  position: fixed;
  top: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(var(--farolcn-width, 360px), calc(100vw - 24px));
  max-height: calc(100vh - 24px);
  max-height: calc(100dvh - 24px);
  padding: 16px;
  overflow: auto;
  overscroll-behavior: contain;
  color: var(--foreground);
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: 0 12px 32px rgb(0 0 0 / 0.24);
  font: 400 14px/1.5 var(--farolcn-font, system-ui, sans-serif);
  overflow-wrap: anywhere;
  pointer-events: auto;
  outline: none;
}

.title, .description, .examples {
  margin: 0;
}

.title {
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
}

.description {
  color: var(--muted-foreground);
  white-space: pre-line;
}

.examples {
  display: grid;
  gap: 6px;
  padding: 0;
  list-style: none;
}

.example {
  padding: 8px 10px;
  background: var(--muted);
  border-radius: calc(var(--radius) / 2);
}

.example-label {
  display: block;
  color: var(--muted-foreground);
  font-size: 12px;
}

.example code {
  font: 400 13px/1.5 ui-monospace, monospace;
  white-space: pre-wrap;
}

.media {
  position: relative;
  flex: none;
  overflow: hidden;
  background: var(--muted);
  border-radius: calc(var(--radius) / 2);
}

.media img, .media video, .media canvas {
  display: block;
  width: 100%;
  height: auto;
}

.media canvas, .media[data-paused] img {
  display: none;
}

.media[data-paused] canvas {
  display: block;
}

.footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.progress {
  margin-inline-end: auto;
  color: var(--muted-foreground);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

button {
  min-height: 32px;
  padding: 4px 12px;
  color: var(--foreground);
  background: transparent;
  border: 1px solid transparent;
  border-radius: calc(var(--radius) / 2);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
}

button:focus-visible, video:focus-visible {
  outline: 2px solid var(--foreground);
  outline-offset: 2px;
}

button:hover {
  background: var(--muted);
}

.skip {
  color: var(--muted-foreground);
}

.previous {
  border-color: var(--border);
}

.primary, .primary:hover {
  color: var(--primary-foreground);
  background: var(--primary);
}

.primary:hover {
  opacity: 0.88;
}

.card[aria-busy='true'] .previous, .card[aria-busy='true'] .primary {
  opacity: 0.6;
  cursor: progress;
}

.toggle {
  position: absolute;
  inset-block-end: 8px;
  inset-inline-end: 8px;
  display: grid;
  place-items: center;
  width: 32px;
  padding: 0;
  background: var(--background);
  border-color: var(--border);
}

.toggle::before {
  width: 10px;
  height: 12px;
  background: currentColor;
  clip-path: polygon(0 0, 35% 0, 35% 100%, 65% 100%, 65% 0, 100% 0, 100% 100%, 0 100%);
  content: '';
}

.media[data-paused] .toggle::before {
  clip-path: polygon(10% 0, 100% 50%, 10% 100%);
}

@media (prefers-reduced-motion: no-preference) {
  :host([data-moving]) .overlay {
    transition: clip-path var(--duration) ease-out;
  }

  :host([data-moving]) .ring {
    transition: translate var(--duration) ease-out, width var(--duration) ease-out,
      height var(--duration) ease-out;
  }

  .card {
    animation: appear var(--duration) ease-out;
  }
}

@media (forced-colors: active) {
  .toggle::before {
    background: ButtonText;
    forced-color-adjust: none;
  }

  .primary {
    border-color: ButtonText;
  }
}

@keyframes appear {
  from {
    opacity: 0;
  }
}
`
