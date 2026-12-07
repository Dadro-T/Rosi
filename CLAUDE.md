# Rosi

Rosi enseña a personas mayores a usar el celular. Each lesson shows simulated
phone screens, asks for one action per step, gives escalating hints, and
explains wrong taps kindly. Nothing real is sent, so mistakes are free.
Current goal: a family pilot (5–20 people with a helper), not a public release.

## Folder map
- `content/schema/lesson.schema.json`: the lesson contract (source of truth)
- `content/lessons/<id>.v1.json`: one lesson per file
- `content/schema/check-def.py` + `expect-cases.txt`: test one `$defs` entry by hand
- `engine/`: lesson logic shared by the validator and the app (pure TS, no React)
  - `lesson-types.ts`: TS mirror of the schema. **Update it when the schema changes.**
  - `session.ts`: the state machine. `reduce(lesson, state, event)` with events
    tap / tick / dismiss / next. A wrong tap in a wait step restarts its timer.
  - `text.ts`: `resolveText` is the only place that picks tú or usted.
- `tools/`: TypeScript semantic validator (run directly by Node 26, no build step)
  - `lesson-checks.ts`: one `Check` per rule. To add a rule, write a Check and add it to `allChecks`.
  - `lesson-checks.test.ts`: each test breaks a copy of the real lesson in one way.
- `app/`: the Expo player app (SDK 58, its own package.json). Screens switch via
  state in `App.tsx` (no router, by choice). `metro.config.js` lets it import
  `../engine` and `../content`. Add new lessons to `app/src/lessons.ts`.
  App-chrome text lives in `app/src/strings.ts` as tú/usted pairs.
  Use `npx expo install <pkg>` for dependencies (SDK-compatible versions).
- `learning/`: the user's Java exercises. Don't refactor them.

## Lesson rules
- Ids are kebab-case (`^[a-z0-9]+(-[a-z0-9]+)*$`).
- `expect.tap`, `hint.highlight` and every `feedback` key (except `default`)
  must match an id on **that step's** screen.
- A hint fires when **either** `afterSeconds` or `afterWrongTaps` is reached.
- **Tú / usted:** the learner picks at onboarding
  ("¿Te gusta que te tutee, o prefiere que le hable de usted?").
  Any text that addresses the learner MUST be a pair:
  `{ "tu": "Toca el botón verde.", "usted": "Toque el botón verde." }`
  A plain string is only OK for neutral text such as names ("Julián") or
  screen labels ("Contactos").
- Wording: short, warm, concrete, one action per instruction, no jargon
  ("toque", not "haga clic"; "celular", not "dispositivo").

## Language & locale
- Default: Colombian Spanish (es-CO) for vocabulary and the TTS voice.
- Plan for international users later: keep user-facing text in lesson
  content (never hard-coded in app code), and don't bake Colombian-only
  slang into reusable UI. When adding locales, extend `UserText` rather than
  duplicating lessons. Discuss the design first.

## Commands
```bash
# validate all lessons (same check CI will run)
check-jsonschema --schemafile content/schema/lesson.schema.json content/lessons/*.json
npm run validate     # semantic checks (refs, ids, tú/usted, file names)
npm test             # tests for the checks
npm run typecheck    # TypeScript types (Node ignores type errors when running)

# the app (from app/)
npx expo start       # then scan the QR code with Expo Go on the phone
npm run typecheck

# test one schema definition
python3 content/schema/check-def.py UserText '{"tu": "Toca", "usted": "Toque"}'
```

## How to work with the user
- Claude writes the code. After each piece, explain the key decisions
  (what you chose, the alternatives, and why) so the user can review and
  revise them. Keep explanations short and concrete.
- **Never commit or push without asking first.**
- Ask before big structural changes (schema shape, new folders, new dependencies).
- Commit prefixes: `schema:`, `lesson:`, `chore:`, `ci:`, `app:`
- Roadmap: platform = Expo + React Native + TypeScript. Next steps are
  CI validation → semantic validator → player app → ~8 pilot lessons
  (phone basics, WhatsApp, scams) → pilot via Expo / APK.
