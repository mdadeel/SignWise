# Contributing

Thanks for helping make SignWise safer for Bangla-speaking workers and tenants.

## Run locally

```bash
npm install
cp .env.example .env.local   # add your own GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

MongoDB is optional; without `MONGODB_URI` the app uses an in-memory cache.

## Before you commit

Run the offline corpus suite:

```bash
npm run corpus
```

It must report `3 passed, 0 failed` for **any** commit that touches
`lib/rules.ts` or `corpus/`. Never weaken an expectation to make it pass.

## Adding a red-flag rule

1. Add a `Rule` to `RULES` in `lib/rules.ts` with id `R16` or higher.
2. `check()` returns `{ quote?, severity? }` or `null`; every flag must cite a source line.
3. Add a corpus sample in `corpus/samples/` with `expected.must_flag`, plus a negative sample.
4. Run `npm run corpus`; it must pass before you commit.

## Commit style

Use Conventional Commits: `feat(rules): add R16 ...`, `fix(api): ...`,
`docs: ...`, `chore: ...`. Keep each commit focused on one change.

Do not commit `.env.local` or any real API key.
