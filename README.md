# Mateusz Kropidłowski · Full-Stack Developer (.NET and React)

Live site: [mateuszkropidlowski.dev](https://mateuszkropidlowski.dev) · [Wersja polska](https://mateuszkropidlowski.dev/pl/)

This bilingual portfolio describes industrial software, machine-side .NET services, React interfaces and Azure. The MyESP case study follows a fictional service request. It starts with the machine operator and ends in the customer's report. The page separates platform behavior from my own contributions.

![Portfolio preview](public/portfolio.png)

[English CV](public/Mateusz-Kropidlowski-CV.pdf) · [Polskie CV](public/Mateusz-Kropidlowski-CV-PL.pdf) · [Continuous integration](.github/workflows/ci.yml)

## How it works

- Astro and TypeScript generate the [home page](src/components/Home.astro) and [case study](src/components/CaseStudy.astro) in English (`/`, `/work/myesp/`) and Polish (`/pl/`, `/pl/work/myesp/`).
- [MyESP](src/components/MyEsp.tsx) renders React at build time. Native fragments (`#desktop`, `#link`, `#main`, `#portal`) and CSS keep all four views usable without client-side React or JavaScript.
- [Layout](src/Layout.astro) remembers the selected theme and language locally. Language switching preserves the current section. Returning to `/` uses the saved preference. Explicit project and section links keep their language.
- The [illustration](src/components/StackArt.astro) supports keyboard, pointer and touch interaction. Animations respect reduced motion. Fonts and artwork are served locally.

## Local development

Use Node 24 LTS and npm. On Windows PowerShell, use `npm.cmd` if script execution is disabled.

- `npm ci` installs locked dependencies.
- `npm run dev` starts local development at `http://localhost:4321`.
- `npm run build` generates static files in `dist/`.
- `npm run preview` serves the last build locally.
- `npm run cover` regenerates English and Polish Open Graph images. The dev server must be running on `127.0.0.1:4321`.

## Tests and continuous integration

Run `npm run check` for Astro and TypeScript diagnostics. `npm test` builds the site and tests the static preview on port 4322. By default it uses Edge on Windows. Elsewhere, install Chromium with `npx playwright install chromium`. For local Chrome, Firefox and WebKit tests, install Chrome, run `npx playwright install firefox webkit` and set `CROSS_BROWSER=1`.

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

Use a fresh terminal afterwards to avoid reusing the test origin. The [browser tests](tests/) cover navigation, language and theme persistence, keyboard interaction, responsive layouts, PDFs, metadata, sitemap generation and the 404 page. The two axe checks run only in Chromium, once per theme. They add to manual accessibility testing. Testing WebKit does not replace testing Safari on Apple devices.

## Before publishing

Review both CVs, the phone number in the footer, profile links, employer naming permissions and the scope of the MyESP write-up. Keep internal source material and actual customer data out of the repository. The SR-042 illustrations are original mockups. They are not production screenshots.

See the [Cloudflare Pages setup guide in Polish](docs/cloudflare-pages.md). Pages builds use `https://mateuszkropidlowski.dev` for canonical links, language alternates, Open Graph, structured data and sitemaps. `SITE_URL` takes precedence for CI or an alternative origin. A normal local build omits absolute production URLs. Local work does not require deployment credentials.
