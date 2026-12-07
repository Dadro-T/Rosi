# Rosi

Rosi enseña a personas mayores a usar el celular, paso a paso y sin miedo.

Lessons show simulated phone screens: nothing is really sent or called, so
mistakes are free. Each step asks for one action, gives gentle hints if the
learner gets stuck, and explains what a wrong button would have done.

**Status:** lesson format v1, the lesson engine and a first player app
(Expo / React Native, plain styling) are done. Goal: a small family pilot.

To try the app: `cd app && npm install && npx expo start`, then scan the QR
code with Expo Go on an Android phone.

## How a lesson works
Each lesson (`content/lessons/<id>.v1.json`) is a list of steps:

| Field | What it is | Example |
|---|---|---|
| `instruction` | what to do | "Toque el botón de videollamada." |
| `screen` | the simulated screen (Box / Text / Image / Button) | a contact card |
| `expect` | the right action | `{ "tap": "btn-video" }` |
| `hints` | help that grows over time or after wrong taps | highlight the button |
| `feedback` | a kind explanation for a specific wrong tap | "Ese es el botón de llamada de audio…" |

Learners choose **tú or usted** at the start, so text addressed to them is
written in both forms: `{ "tu": "Toca aquí", "usted": "Toque aquí" }`.

## Adding a lesson
1. Create `content/lessons/<lesson-id>.v1.json`. VS Code checks it against
   the schema as you type.
2. Validate:
   ```bash
   pip install check-jsonschema
   check-jsonschema --schemafile content/schema/lesson.schema.json content/lessons/*.json
   ```
3. Open a PR. CI runs the same check.

## Project layout
- `content/schema/`: the lesson format (`lesson.schema.json`)
- `content/lessons/`: the lessons
- `learning/`: Java learning exercises
