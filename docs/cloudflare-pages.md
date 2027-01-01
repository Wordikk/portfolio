# Cloudflare Pages - mateuszkropidlowski.dev

Docelowy adres: `https://mateuszkropidlowski.dev` (bez `www`). To plan konfiguracji. Dokument nie potwierdza rejestracji domeny ani uruchomienia hostingu.

## Przygotowanie bez publikacji

1. Zaloguj się na prywatne konto Cloudflare. W [Cloudflare Registrar](https://domains.cloudflare.com/) sprawdź dostępność domeny, cenę zakupu i koszt odnowienia. Rejestracja jest płatna. Do lokalnego testu nie jest potrzebna.
2. Jeżeli kupisz domenę przez Cloudflare, jej DNS będzie już obsługiwany przez Cloudflare. Jeśli wybierzesz innego rejestratora, dodaj domenę jako strefę w Cloudflare, sprawdź kompletność rekordów (również poczty, jeśli istnieje) i ustaw u rejestratora oba wskazane serwery nazw. Dla domeny głównej strefa musi być aktywna na koncie z projektem Pages.
3. Sprawdź publiczny zakres treści, w szczególności telefon, oba CV i opis MyESP. Publiczne repozytorium jest dostępne niezależnie od hostingu. Jeśli zmienisz nazwę domeny, zaktualizuj `astro.config.mjs`, `tests/languages.spec.ts` i dokumentację.
4. W nowym oknie PowerShell uruchom lokalną symulację. Nie wywołuje ona API Cloudflare ani nie publikuje plików:

```powershell
cd C:\Portfolio
$env:SITE_URL = $null
$env:CF_PAGES = '1'
npm.cmd run check
npm.cmd test
```

`CF_PAGES=1` jest automatycznie ustawiane przez Pages. Jawne `SITE_URL` ma pierwszeństwo. Nie kopiuj testowej wartości `http://127.0.0.1:4322` z GitHub Actions do Cloudflare. Po teście zamknij okno PowerShell, aby zmienne nie wpływały na zwykły podgląd.

Tu zakończ przygotowania, jeśli strona ma pozostać niewdrożona. Nie twórz jeszcze projektu Pages. Pierwszy udany deployment udostępni stronę na `pages.dev`, nawet bez podpiętej domeny.

## Po decyzji o publikacji

1. Upewnij się, że zmiany są na `main` w [Wordikk/portfolio](https://github.com/Wordikk/portfolio) i sprawdź [wynik CI](https://github.com/Wordikk/portfolio/actions). Obecny workflow tylko testuje. Natywna integracja Pages działa niezależnie i domyślnie nie czeka na GitHub Actions.
2. W panelu Cloudflare wybierz Workers & Pages, potem Create application, potem Pages, potem Import an existing Git repository. Wybierz GitHub i zezwól aplikacji Cloudflare na dostęp tylko do `Wordikk/portfolio`. Wybierz Pages, nie projekt Workers.
3. Ustaw parametry:
   - Nazwa projektu: np. `mateusz-kropidlowski` (jeśli dostępna).
   - Production branch: `main`. Root directory: katalog główny repozytorium (pole puste).
   - Framework: Astro. Build command: `npm run build`. Output directory: `dist`.
   - Node.js: 24 z `.node-version`. Jeśli panel wymaga nadpisania, ustaw `NODE_VERSION=24`.
   - Nie dodawaj adaptera SSR, komendy `wrangler deploy`, kluczy API ani sekretów. Strona jest statyczna.
4. Save and Deploy uruchamia publiczne wdrożenie. Po jego zakończeniu sprawdź nadany adres `*.pages.dev`. Kolejne zmiany na `main` domyślnie wywołają automatyczne wdrożenia. W ustawieniach gałęzi wyłącz wdrożenia podglądowe, jeśli nie chcesz udostępniać zmian z innych gałęzi. `noindex` nie ogranicza dostępu.
5. W projekcie Pages wybierz Custom domains, potem Set up a custom domain. Wpisz `mateuszkropidlowski.dev` bez protokołu. Potwierdź proponowany rekord DNS, po sprawdzeniu ewentualnych konfliktów. Nie twórz samego CNAME z pominięciem panelu Pages.
6. Zaczekaj na aktywację domeny i certyfikatu. Przeglądarki wymagają HTTPS dla `.dev` od pierwszego połączenia. Opcjonalnie dodaj `www.mateuszkropidlowski.dev` i ustaw przekierowanie stałe na adres bez `www`, zachowując ścieżkę i parametry.

## Kontrola po wdrożeniu

- Sprawdź HTTPS i bezpośrednie wejście na `/`, `/pl/`, `/work/myesp/` i `/pl/work/myesp/#main`. Otwórz oba CV i nieistniejącą ścieżkę (status 404).
- Sprawdź `robots.txt`, `sitemap-index.xml`, `sitemap-0.xml`, `canonical`, `hreflang` i `og:image`. Powinny wskazywać docelowy adres HTTPS, nie localhost ani `pages.dev`.
- W razie problemów po kolejnej aktualizacji wybierz poprzednie poprawne wdrożenie w Deployments i użyj opcji przywrócenia. Popraw też kod na `main`, żeby następny build nie przywrócił problemu.

Dokumentacja Cloudflare: [integracja Git](https://developers.cloudflare.com/pages/get-started/git-integration/), [ustawienia budowania](https://developers.cloudflare.com/pages/configuration/build-configuration/), [wersje narzędzi](https://developers.cloudflare.com/pages/configuration/build-image/), [domeny](https://developers.cloudflare.com/pages/configuration/custom-domains/), [podglądy](https://developers.cloudflare.com/pages/configuration/preview-deployments/).
