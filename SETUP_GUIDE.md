# Windows setup and deployment

## Run it locally

1. Install Node.js 22 or newer from [nodejs.org](https://nodejs.org/en/download).
2. Open PowerShell in the folder containing `package.json`. You can use the Explorer address bar to open PowerShell there.
3. Check the installation and start the site.

```powershell
node --version
npm.cmd run dev
```

4. Open <http://127.0.0.1:4173/>. Press Ctrl+C in PowerShell to stop the server.

`npm.cmd` works when PowerShell prevents `npm.ps1` from running. The project does not require changing PowerShell’s execution policy.

## Commands

| Command | Purpose |
| --- | --- |
| `npm.cmd run dev` | Generate the site and start the local server |
| `npm.cmd run build` | Write static HTML, CSS, ES modules, covers and YouTube release links into `dist/` |
| `npm.cmd run preview` | Serve an existing build |
| `npm.cmd run lint` | Check JavaScript syntax and source whitespace |
| `npm.cmd test` | Run Node tests, including a temporary HTTP preview |
| `npm.cmd run typecheck` | Check the catalogue, templates, and spring helpers with TypeScript |
| `npm.cmd run test:e2e` | Run the independent Playwright test suite |

If environment port 4173 is in use, set `$env:PORT = '4180'` before starting the preview, then open <http://127.0.0.1:4180/>. The preview is loopback-only. The optional `.env.example` documents the variable and no secrets are needed.

## Install browser testing tools

The site, production build, linter and Node tests have no external dependencies. When npm registry access is available, install the development dependencies and browser engines for the additional checks.

```powershell
npm.cmd install
npx.cmd playwright install chromium firefox webkit
npm.cmd run typecheck
npm.cmd run test:e2e
```

To run only Chromium, use `npm.cmd run test:e2e -- --project "Chromium desktop"`. Browser screenshots on failure and trace artifacts are saved under `test-results/`.

## Troubleshooting

- If a preview returns 500 before the first build, run `npm.cmd run build`.
- If discs appear flat, check the reduced-motion setting and the GPU status at `chrome://gpu`. You can still browse, flip and play tracks.
- If a locally added track is missing, reopen the same browser profile, hostname and port. Personal discs are stored per origin. Clearing site data removes the library.
- If an audio file cannot be added, try a format the browser supports, such as WAV or MP3. The dialog keeps its inputs available for retry.
- A double-click on `dist/index.html` opens a file URL. Use the preview server to resolve absolute route and asset links.
- If npm cannot reach the registry, the native Node commands still work. Retry package installation on a network that allows normal npm access when you need the compiler or additional browsers.

## Deploy as a static site

Run `npm.cmd run build` and deploy the entire `dist/` tree to a static web host at its domain root. Preserve directory indexes and serve `404.html` with a real HTTP 404 for unresolved paths. No database, environment variables or build-time credentials are required for the deployed app. Serve ES modules with a JavaScript MIME type. Match the preview Content Security Policy by allowing Blob media and images for personal discs and video frames from https://www.youtube-nocookie.com.

Configure HTTPS and these headers through your hosting provider: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`. The preview server supplies a Content Security Policy limited to same-origin resources and Blob URLs and inline styles for the draggable fallback. Use the same policy where your host supports it.

After deployment, open the home page, `/archive/`, `/track/lollypop-lagelu/`, and an unknown path. Check the browser console for missing assets and the network panel for the expected status codes.
