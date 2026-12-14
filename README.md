# Mateusz Kropidłowski — portfolio

Static Astro site in English (`/`, `/work/myesp/`) and Polish (`/pl/`, `/pl/work/myesp/`). Shared content lives in `src/components/Home.astro` and `CaseStudy.astro`. The React walkthrough uses native fragments (`#desktop`, `#link`, `#main`, `#portal`) and remains usable without JavaScript. A language selection is remembered on future visits to the bare `/`; explicit project and section links keep their own language.

## Local development

Use Node 24 LTS and npm. On Windows PowerShell use `npm.cmd` in place of `npm` if script execution is disabled.

- `npm ci` — install locked dependencies.
- `npm run dev` — local development at `http://localhost:4321`.
- `npm run check` — Astro and TypeScript diagnostics.
- `npm test` — build and test the static preview on port 4322, including axe checks in both themes. Uses installed Edge on Windows; elsewhere run `npx playwright install chromium` first.
- For Chrome, Firefox and WebKit, install Chrome locally, run `npx playwright install firefox webkit` and set `CROSS_BROWSER=1` before `npm test`. The axe checks run in Chromium only. WebKit is not a test of the Safari app.
- `npm run cover` — regenerate English and Polish Open Graph images with the dev server running on `127.0.0.1:4321`.

## Before publishing

Review both CVs, the public phone number in the footer, profile links, employer naming permissions and scope of the MyESP write-up. SR-042 is fictional; keep internal source material and actual customer data out of `public/`. The architecture section explains a product decision, not a claim of individual authorship.

Set `SITE_URL` to the final HTTPS origin in the build environment for canonical links, Open Graph and sitemap generation. Run `npm run build` and serve `dist/` as static files (e.g. Azure Static Web Apps). No deployment credentials are required for local work.
