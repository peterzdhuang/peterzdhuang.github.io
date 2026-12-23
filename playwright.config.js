import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:4174'

export default defineConfig({
  testDir: 'tests',
  timeout: 180_000,
  use: {
    baseURL: url,
    viewport: { width: 1280, height: 800 },
    // Headless Chromium draws in software unless it is told to use the Mac's own graphics.
    launchOptions: { args: process.platform === 'darwin' ? ['--use-angle=metal'] : [] },
  },
  webServer: {
    // Has its own port, so it can run while `npm run preview` is open. Vite needs the flag for a second preview.
    command: 'npm run build && npx vite preview --host 127.0.0.1 --port 4174 --strictPort --bypass-lock',
    url,
  },
})
