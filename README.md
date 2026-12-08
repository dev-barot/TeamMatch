# TeamMatch — AI-Assisted Team Formation Platform

**Live URL:** https://teammatch-production-00324d25.up.railway.app

Students post Projects with the Positions they need; verified Students apply or get invited; an explainable Match engine ranks Projects and Students with top-5 Match Reasons.

## Run locally (≤ 5 commands)
```bash
git clone https://github.com/dev-barot/TeamMatch.git && cd TeamMatch
cp server/.env.example server/.env      # fill MONGODB_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET
npm install
npm run seed -w server                   # optional demo data
npm run dev                              # server :4000, client :5173
```

## Docs & Tests
* Docs: [UBIQUITOUS_LANGUAGE.md](UBIQUITOUS_LANGUAGE.md) · [DESIGN.md](DESIGN.md) · [TESTING.md](TESTING.md) · [AI Log](docs/AI-LOG.md)
* Run socket-free tests (unit + use cases + client Vitest): `npm test`
* Run HTTP route tests: `npm run test:http -w server`
* Run coverage report: `npm run test:coverage -w server`
* Verify doc citations: `npm run check:docs`
