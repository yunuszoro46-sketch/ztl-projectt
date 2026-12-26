# DokkhoPath

DokkhoPath helps placement officers at Dhaka polytechnic institutes turn employer requirements into approved curriculum action.

Live demo: https://ztl-projectt.vercel.app (no sign-in, synthetic data only)

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # rule, permission, schema and agent checks
npm run typecheck
npm run build
```

It works without an AI key. To use AI mode, set `AI_API_KEY`, `AI_BASE_URL` (an OpenAI-compatible endpoint, ending before `/chat/completions`) and `AI_MODEL` on the server. Every AI answer must pass the checks in `src/lib/schemas.ts`. If it fails twice, the rule engine finishes the job and the screen says so.

## Where things are

- `src/lib/seed.ts`: typed synthetic data and rules R01 to R11
- `src/lib/calc.ts`: scores, gap decisions, coaching order and outcomes
- `src/lib/engine.ts`: rule engine that reads posts and fills templates
- `src/lib/schemas.ts`, `src/lib/ai-core.ts`: AI schemas, checks and limits
- `src/lib/db.ts`: the only data access module, ready to swap for PostgreSQL
- `src/lib/permissions.ts`: the single permission check
- `src/lib/content.ts`: figures and text shared by all pages
