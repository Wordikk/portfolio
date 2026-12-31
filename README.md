# Mateusz Kropidłowski · Full-Stack Developer (.NET and React)

Live site: [mateuszkropidlowski.dev](https://mateuszkropidlowski.dev) · [Wersja polska](https://mateuszkropidlowski.dev/pl/)

My bilingual portfolio covers industrial software, machine-side .NET services, React interfaces and Azure. The MyESP case study follows a fictional service request from a machine operator to the customer's report. It distinguishes how the platform works from my own contributions.

![Portfolio preview](public/portfolio.png)

[English CV](public/Mateusz-Kropidlowski-CV.pdf) · [Polskie CV](public/Mateusz-Kropidlowski-CV-PL.pdf) · [Continuous integration](.github/workflows/ci.yml)

## How it works

- **Static pages:** Astro and TypeScript generate the [home page](src/components/Home.astro) and [case study](src/components/CaseStudy.astro) in English (`/`, `/work/myesp/`) and Polish (`/pl/`, `/pl/work/myesp/`).
- **Progressive enhancement:** [MyESP](src/components/MyEsp.tsx) renders React at build time. Native fragments (`#desktop`, `#link`, `#main`, `#portal`) and CSS keep all four views usable without client-side React or JavaScript.
- **Preferences:** [Layout](src/Layout.astro) remembers the selected theme and language locally. Language switching preserves the current section. Returning to `/` uses the saved preference; explicit project and section links retain their language.
- **Accessibility:** the [illustration](src/components/StackArt.astro) supports keyboard, pointer and touch interaction. Animations respect reduced motion. Fonts and artwork are served locally.

## Local development

Use Node 24 LTS and npm. On Windows PowerShell use `npm.cmd` in place of `npm` if script execution is disabled.

- `npm ci` — install locked dependencies.
- `npm run dev` — local development at `http://localhost:4321`.
- `npm run build` — generate static files in `dist/`.
- `npm run preview` — serve the last build locally.
- `npm run cover` — regenerate English and Polish Open Graph images with the dev server running on `127.0.0.1:4321`.

## Tests and continuous integration

Run `npm run check` for Astro and TypeScript diagnostics. `npm test` builds the site and tests the static preview on port 4322. By default it uses Edge on Windows; elsewhere install Chromium with `npx playwright install chromium`. For local Chrome, Firefox and WebKit tests, install Chrome, run `npx playwright install firefox webkit` and set `CROSS_BROWSER=1`.

The [GitHub Actions workflow](.github/workflows/ci.yml) runs on pull requests, pushes to `main` and manual dispatch. It uses Node 24, `npm ci`, type checking and a single production build. Playwright runs against that build in Chromium, Firefox and WebKit. The workflow has read-only repository access and no deployment step. On failure, the browser report is retained for seven days if available.

To reproduce the CI checks in PowerShell after `npm ci`:

```powershell
$env:CI = 'true'
$env:CROSS_BROWSER = '1'
$env:SITE_URL = 'http://127.0.0.1:4322'
npx playwright install chromium firefox webkit
npm run check
npm test
```

Use a fresh terminal afterwards to avoid reusing the test origin. The [browser tests](tests/) cover navigation, language and theme persistence, keyboard interaction, responsive layouts, PDFs, metadata, sitemap generation and the 404 page. The two axe checks run only in Chromium, once per theme. They complement manual accessibility testing; WebKit testing is not a substitute for testing Safari on Apple devices.

## Before publishing

Review both CVs, the phone number in the footer, profile links, employer naming permissions and scope of the MyESP write-up. Keep internal source material and actual customer data out of the repository. The SR-042 illustrations are original mockups, not production screenshots.

See the [Cloudflare Pages setup guide (PL)](docs/cloudflare-pages.md). Pages builds use `https://mateuszkropidlowski.dev` for canonical links, language alternates, Open Graph, structured data and sitemaps. `SITE_URL` takes precedence for CI or an alternative origin. A normal local build omits absolute production URLs. No deployment credentials are required for local work.
