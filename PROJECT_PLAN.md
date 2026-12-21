# Nuvora — Project Plan

> Current project/repository name: **Nuvora**. Brand/domain availability has not yet been checked.
> Status: Planning completed; API research is the first practical task.
> Last consolidated: 2026-12-21.
> Canonical project reference: [Notion — Nuvora project plan](https://app.notion.com/p/43d1355937cf81e4ac63d2c966e9247f?pvs=204)

## 1. Product goal

Build a modern, accessible, responsive, mobile-first, single-page weather application using real weather APIs. The project is also a practical JavaScript learning project. The user will own the JavaScript architecture, API integration, state handling, error handling, and testing. AI assistance should focus on consultation, review, explanation, and debugging guidance rather than taking over implementation.

## 2. Scope by release

### V1 — first functional release

- Single-page weather dashboard, mobile-first.
- City search with autocomplete/suggestions; display city and country.
- Current location only after an explicit user click and permission.
- Current weather and feels-like temperature.
- Celsius/Fahrenheit toggle.
- Weather indicators: humidity, pressure, wind speed/direction/gusts where available, precipitation probability, UV, visibility, sunrise/sunset, moon phase where available.
- Hourly forecast in horizontally scrollable cards with an expandable temperature chart.
- Daily forecast up to seven days in horizontal cards.
- Air quality card with classification, AQI scale clearly identified, and pollutant values such as PM2.5, PM10, NO2 and O3 when supplied.
- Favorite cities and recent search history.
- Automatic theme based on system preference with manual light/dark override.
- Manual refresh and intelligent refresh/cache policy.
- Loading, success, error and unavailable-data states.
- Responsive and accessible UI.

**Not in V1:** historical weather calendar and historical charts; persistent offline weather data using IndexedDB.

### V2 — historical weather and offline

- Historical weather for the previous seven days, subject to provider coverage.
- Calendar/date selection, historical charts and detailed indicators.
- IndexedDB for cached weather data.
- Offline fallback showing cached data clearly marked as stale.
- Retry/sync when connectivity returns.
- Evaluate Service Worker and Cache API if needed.

### V3

Not scoped yet. New ideas go into a future backlog and are not allowed to interrupt current release priorities without an explicit scope decision.

## 3. Visual identity

- Design direction: balanced, modern, technological, minimal.
- Selective Glassmorphism, primarily for the main weather card and a few selected elements. Do not use Neumorphism as the main style.
- Secondary cards use solid surfaces with subtle borders/shadows.
- Palette: **Arctic Blue**:
  - White: #FFFFFF
  - Deep Blue: #17324D
  - Light Blue: #78A9D4
  - Dark Grey: #35404D
- System theme follows device preference by default; user can override manually and the choice persists.
- Minimal line icons for secondary indicators; richer weather illustration in the main card.
- Subtle atmospheric background motion depending on weather, only if readability and performance remain good.

## 4. Typography

- **Inter:** main UI, search, text, labels, indicators, numeric data, forecasts and charts.
- **Space Grotesk:** main temperature, city name and section headings.
- Balanced personality; avoid excessive futuristic styling.
- Initial scale: temperature 60–80 px; city 20–24 px; headings 18–20 px; indicators 18–22 px; body 14–16 px; labels 13–14 px; metadata 12–13 px. Adjust responsively.
- Use tabular numerals for changing numbers and times: `font-variant-numeric: tabular-nums`.

## 5. Page structure and interaction

- One page; no traditional navigation bar.
- Location search at the top.
- Main card: current temperature, city name, weather condition/illustration and feels-like temperature. Clicking temperature toggles Celsius/Fahrenheit.
- Other indicators in separate cards.
- Mobile: primarily vertical content; hourly and daily forecasts scroll horizontally.
- Desktop: dynamic grid with varied card sizes; main card roughly two-thirds of the main content area.
- Ordinary cards are not clickable/expandable. Charts and their controls have their own interactions.
- Hourly forecast: horizontal cards plus expandable temperature graph.
- Seven-day forecast: horizontal cards.
- Air quality: independent card; identify original AQI/EAQI scale, do not mix scales without explicit conversion rules.
- City search results display city and country; ask for location permission only after user action.
- Times are shown in the searched city's time zone. Distinguish provider data timestamp from app request time.

## 6. Weather data requirements

Current/forecast fields to evaluate by provider and location:
- Temperature, apparent/feels-like temperature, humidity, pressure.
- Wind speed, direction and gust speed/direction where available.
- Precipitation probability.
- UV index.
- Visibility.
- Sunrise/sunset and moon phase where available.
- Air quality and pollutants.
- Provider observation/model timestamp and app retrieval timestamp.

Default units:
- Temperature °C (user may toggle to °F).
- Wind km/h.
- Pressure hPa.
- Distance km.
- Precipitation mm.

Language: Portuguese in V1; English may be added later.

Never assume every field is available for every city or provider. Missing data must be handled explicitly.

## 7. API strategy and security

No provider has been selected. Candidates to evaluate include Visual Crossing, OpenWeather, WeatherAPI.com, Open-Meteo and other suitable providers.

Selection criteria:
- Coverage and field availability for multiple Angolan cities and at least one international city.
- Current conditions, hourly forecast and daily forecast up to seven days.
- Air quality and pollutants.
- Historical availability for V2.
- Freshness, latency and consistency.
- Free-plan quotas, limits, licensing and attribution.
- Geocoding/autocomplete quality.
- Whether credentials are required and whether browser use is allowed by provider terms.

Budget preference: free services only.

Start with one primary weather API. Add a secondary source only for missing fields or when the primary is unavailable. Do not combine conflicting values from different providers into one result. Label source/scale where relevant.

**Security:** start with frontend-compatible APIs that do not expose secret credentials. Never place secret API keys in public JavaScript or Vite variables exposed to the browser. Later, learn and implement a small backend/serverless layer for credentials and requests that require secrets. Backend technology is not chosen yet.

## 8. Intelligent refresh and storage

V1:
- Use localStorage for theme, temperature unit, favorites, recent searches and simple preferences.
- Check cached-data age and provider update policy.
- Respect provider rate limits and data refresh frequency; no fixed polling interval has been approved.
- Refresh when changing city, when data is stale, and on manual request.
- Avoid unnecessary duplicate requests.
- Display provider data time and app retrieval time separately.

V2:
- Use IndexedDB for weather-data cache.
- Distinguish cached weather data from provider historical weather.
- Mark cached/offline data as stale.
- Retry updates when connectivity returns.
- Evaluate Service Worker/Cache API as justified.

## 9. Error states and concurrency

- Independent loading/error states per data group. An air-quality failure must not blank the weather dashboard.
- If primary API fails, try the configured alternative; if both fail, show cached data if available and mark it stale.
- For missing fields, try an alternative source; otherwise show “Dados indisponíveis”.
- City-not-found: clear message and similar-location suggestions.
- During city change, keep previous city data visible with a subtle updating indicator until new data arrives.
- Use request timeout and report timeout clearly.
- Cancel previous city search when a new one starts. Only the latest search result may update UI. Evaluate `AbortController`.
- Contextual errors inside affected cards; transient toasts only for important events.

## 10. Motion and accessibility

Learn and use native CSS first:
- Spinner, skeleton, shimmer, transitions, card entrance, temperature/content transitions.
- Avoid artificial elastic scroll; keep native scrolling.
- Defer advanced scroll/ambient effects and libraries such as GSAP/Motion until the app is functional.
- Respect `prefers-reduced-motion`.

Accessibility:
- WCAG AA contrast as baseline.
- Full keyboard navigation and visible focus indicators.
- Touch targets preferably at least 44 × 44 px.
- Charts must have text/table alternatives.
- Do not rely on color alone for meaning.

## 11. Code ownership and AI boundaries

**Codex scope for the visual phase: HTML and CSS only.**
Allowed: general page structure, responsive/mobile-first layout, typography, color tokens, cards, search visual, skeleton markup/styles, CSS states and animation support.
Not allowed in this phase: JavaScript, API integration, search logic, application state, storage, or credentials.

Build visual groups progressively:
1. General page structure.
2. Search area.
3. Main weather card.
4. Secondary indicators.
5. Forecast sections.
6. Air-quality card.
7. Responsive/accessibility refinement.

**User-owned implementation:** JavaScript architecture, API calls, data transformations/validation, location search, UI state, unit conversion, storage, error/fallback handling, concurrency, tests and integration.

**Assistant role:** consultant, reviewer and debugging guide. Prefer questions and hints; do not take over code unless explicitly requested.

## 12. Backlog workflow

Organize by feature/module and respect dependencies. States:
- Pending
- In progress
- In review
- Done

Each task is complete only when expected behavior works, input/API data is validated, relevant loading/error states exist, appropriate tests pass, and existing features are not broken.

New ideas go into a future backlog and do not interrupt current version priorities without an explicit scope decision.

## 13. Development phases and backlog

### Phase 1 — API research (first practical task)
- [ ] Compare candidate weather providers.
- [ ] Test multiple Angolan cities and at least one international city.
- [ ] Verify current weather, hourly and up-to-seven-day forecasts.
- [ ] Verify air-quality fields and pollutant availability.
- [ ] Check seven-day historical availability for V2.
- [ ] Compare free quotas, rate limits, licensing and attribution.
- [ ] Compare geocoding/autocomplete options.
- [ ] Select primary and optional fallback providers based on evidence.

### Phase 2 — Visual specification and HTML/CSS
- [ ] Finalize card distribution and responsive breakpoints.
- [ ] Define CSS color/surface/spacing tokens.
- [ ] Prepare Codex prompt with strict HTML/CSS-only boundary.
- [ ] Generate general structure, then visual groups progressively.
- [ ] Verify mobile and desktop layouts, contrast and keyboard focus.

### Phase 3 — JavaScript foundation
- [ ] User defines module responsibilities.
- [ ] Request weather for one fixed city.
- [ ] Start with temperature only.
- [ ] Validate and interpret JSON.
- [ ] Render the real temperature in the main card.
- [ ] Add loading, success and error UI states.
- [ ] Test and review before adding features.

### Phase 4 — Search and location
- [ ] Implement selected geocoding solution.
- [ ] Add search suggestions/autocomplete.
- [ ] Show city and country.
- [ ] Handle no-results and similar suggestions.
- [ ] Cancel stale requests.
- [ ] Add explicit-permission current-location flow.

### Phase 5 — Weather and forecasts
- [ ] Add current weather fields progressively.
- [ ] Add Celsius/Fahrenheit conversion.
- [ ] Add feels-like and precipitation probability.
- [ ] Add UV and visibility.
- [ ] Add wind direction and gust data where available.
- [ ] Add sunrise/sunset and moon phase where available.
- [ ] Add hourly and up-to-seven-day forecasts.
- [ ] Validate city time zones and timestamps.

### Phase 6 — Air quality and preferences
- [ ] Integrate air-quality source.
- [ ] Display AQI scale, classification and available pollutants.
- [ ] Add favorite cities and recent searches.
- [ ] Add automatic/manual theme.
- [ ] Persist preferences in localStorage.

### Phase 7 — V1 polish and tests
- [ ] Add spinner and skeleton loading.
- [ ] Add essential CSS motion.
- [ ] Implement intelligent refresh.
- [ ] Test primary API failure and fallback.
- [ ] Test missing/invalid responses.
- [ ] Test timeout and cancellation.
- [ ] Test responsive layouts.
- [ ] Test WCAG AA, keyboard and reduced motion.
- [ ] Add automated tests for conversions, dates, validation and critical functions.

### Phase 8 — V1 release
- [ ] Review credential/security handling.
- [ ] Prepare production build.
- [ ] Verify deployed version.
- [ ] Fix release issues.
- [ ] Document known limitations.

### V2 — history and offline
- [ ] Add last-seven-days historical weather if provider supports it.
- [ ] Add calendar/date selection.
- [ ] Add historical charts and details.
- [ ] Add IndexedDB weather cache.
- [ ] Add offline stale-data presentation.
- [ ] Evaluate Service Worker, Cache API and synchronization.

### V3 — future
- [ ] Review future backlog after V1 validation.
- [ ] Scope only features justified by actual needs.

## 14. Decision/change log

Do not silently overwrite approved decisions. For each proposed change, record date, status (Proposed/Approved/Rejected/Superseded), reason, impact on V1/V2 and affected issues. Update this plan only after approval.

| Date | Change | Status | Rationale/impact |
|---|---|---|---|
| 2026-12-21 | Consolidated product scope, design decisions and backlog | Approved | Single source of truth |

## 15. Next action

Start Phase 1: research and compare weather APIs and geocoding options using multiple Angolan cities and at least one international city. Do not choose a provider before verifying coverage, fields, free limits, licensing and terms.
