# makerundev

Open source running analytics: a Python library and CLI (`packages/makerundev`) that parses FIT, GPX and TCX files into one record stream and computes metrics, and a self-hosted FastAPI app (`apps/server`) built on it. Read `docs/v1-spec.md` for scope and build order, `GLOSSARY.md` for terms, `docs/adr/` for decisions.

## Commands

- `make sync` - install the workspace
- `make check` - ruff, mypy strict, pytest; must pass before every push
- `make format` - apply ruff formatting and fixes
- `make openapi` - write the JSON API's schema to `apps/server/openapi.json`; run it after changing an `/api` route or model
- `make sync-web`, `make build-web`, `make check-web`, `make dev-web` - the React app in `apps/web` (Node and pnpm, `docs/frontend.md`); `make check-web` must pass before every push that touches `apps/web` or the OpenAPI schema
- `make serve` - run the app on http://127.0.0.1:8000 (`MAKERUNDEV_DATA_DIR`, `MAKERUNDEV_HOST`, `MAKERUNDEV_PORT`)
- `make public-demo` - serve the read-only generated history on http://127.0.0.1:8010 after `make build-web` (`PORT`, [hosting guide](docs/public-demo.md))
- `make demo DATA_DIR=<empty dir>` - fill a data directory with a year of generated runs, the flawed recordings and `demo/manifest.json` of the figures each should show (`SEED`, `END`); serve it with `MAKERUNDEV_DATA_DIR=<dir> make serve` for UI screenshots
- `uv run makerundev --help` - the CLI
- `make release VERSION=x.y.z` - open the release PR: bumps both packages, pins the server to the same `makerundev` version and moves `[Unreleased]` in `CHANGELOG.md` under the version
- `make publish` - once that PR is merged, create the GitHub release `v<version>`, which ships PyPI and the GHCR image (`docs/releasing.md`)

## Architecture (decided - see ADRs before revisiting)

- Parsers map each format onto `STREAM_SCHEMA` in `makerundev/model.py`; metrics read only that stream and never branch on source format.
- Canonical units: UTC timestamps, degrees, metres, m/s, bpm, steps/min (both feet), watts, °C; ground contact time in ms, vertical oscillation in mm.
- FIT parsing uses `fitdecode`, never Garmin's SDK (licence, ADR 2).
- Untrusted XML is parsed with `defusedxml` only. Gzip and ZIP input is size-capped, and ordinary uploads and `load()` require one activity per ZIP. Garmin sync alone accepts several, under one shared size limit.
- The web app is a React single-page app in `apps/web` (ADR 8): Bulletproof React structure enforced by ESLint, orval-generated client from `apps/server/openapi.json`, built into `apps/server/src/makerundev_server/web/` (`docs/frontend.md`). No CDN assets, and `make check` stays Python-only.
- Every `/api` route follows `docs/api.md`: a Pydantic response model, a camelCase operation id, one tag per front-end feature, units in field names, `{items, total}` lists.
- The library must not depend on the server's stack.
- Stored facts (summary, TRIMP, laps, best efforts) and stored streams are written only by `makerundev_server/facts.py`; reads never write, and old rows catch up at start-up. A change to what a parser reads (a stream column, a model field, a unit, a mapping) bumps `PARSER_VERSION`, and each row behind it is re-read from its original (ADR 13); a change to how a fact is computed from the stream bumps `FACTS_VERSION` only (ADR 10). Neither ships a clearing migration.
- Strava: the stream mapping is library code with no HTTP (`makerundev/io/strava.py`); OAuth, the HTTP client (`httpx2`) and the sync live in the server (ADR 6).
- Map: off until the owner picks a tile source in settings; the browser fetches tiles straight from the provider, the app proxies nothing, and the route shape stays the fallback (ADR 9). A local `.pmtiles` file is served as-is from `/tiles/{name}`, only for a name in the data directory's listing, and drawn with the bundled Protomaps style, sprites and font.
- Garmin: the owner pastes their own Personal API key; the token, search and download calls live in the server on `httpx2`. Each distinct activity inside a downloaded ZIP is imported as an ordinary file row (ADR 7), which keeps its Garmin activity id in its own column, apart from Strava's `external_id`, and its listing entry on disk (ADR 11).

## Changelog

- `CHANGELOG.md` is hand-written, and `[Unreleased]` becomes the release notes word for word. A pull request that changes what a user, a CLI caller, a library caller or a JSON API client sees adds its entry under `[Unreleased]` in the same pull request: a page or how it behaves, a command or option, a public name or return value, a route, parameter or field, a migration, an environment variable.
- The same pull request corrects every `[Unreleased]` entry it makes false or incomplete.
- A breaking change starts with `**Breaking:**` and says what to do instead. A migration says to back up the data directory first. A changed metric definition says how results shift for existing data.
- A change nobody outside the code can see (a refactor, tests, internal docs) needs no entry, and the pull request says so.

## Issues

- Triage follows `docs/issues.md`: read it before opening, labelling or scheduling an issue, when a pull request closes one, and at `make publish`. Every open issue leaves with a type, area and contribution label, a milestone (or `roadmap` and a pending decision) and its fields on the roadmap board.

## Tests

- `docs/tests.md` says what each test file guards. Read it before adding or changing a test, and give a new test file its line there in the same pull request.
- FIT fixtures are generated in tests with `fit-tool` (`conftest.py` at the root), not checked in as binaries.
- Strava and Garmin tests run against the fakes in `apps/server/tests` (`strava_fake.py`, `garmin_fake.py`, `garmin_health_fake.py`), never the live API.
