// Semantic checks: things the JSON Schema can't express.
// Each check is one named rule, so output says exactly which rule broke.
// Assumes the lesson already passed the schema check.

import type { Component, Lesson, Step, UserText } from "../engine/lesson-types.ts";

export type Severity = "error" | "warning";

export interface Finding {
    where: string;
    message: string;
}

export interface Problem extends Finding {
    severity: Severity;
    rule: string;
}

export interface LessonFile {
    fileName: string;
    lesson: Lesson;
}

export interface Context {
    knownLessonIds: Set<string>;
}

export interface Check {
    rule: string;
    severity: Severity;
    run(file: LessonFile, ctx: Context): Finding[];
}

// ---------- helpers (the player app will need these too) ----------

/** Every id on a screen, including the root Box and nested children. */
export function collectIds(node: Component): string[] {
    const ids = [node.id];
    if (node.type === "Box") {
        for (const child of node.children) ids.push(...collectIds(child));
    }
    return ids;
}

/** Type guard: true means `text` is a { tu, usted } pair, not a plain string. */
export function isPair(text: UserText): text is { tu: string; usted: string } {
    return typeof text === "object";
}

const stepWhere = (i: number, step: Step) => `steps[${i}] (${step.id})`;

const duplicates = (ids: string[]) =>
    [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];

// ---------- errors ----------

export const refsExist: Check = {
    rule: "refs-exist",
    severity: "error",
    run({ lesson }) {
        const out: Finding[] = [];
        lesson.steps.forEach((step, i) => {
            const ids = new Set(collectIds(step.screen));
            const ref = (id: string, where: string) => {
                if (!ids.has(id)) {
                    out.push({
                        where: `${stepWhere(i, step)}.${where}`,
                        message: `"${id}" is not on this step's screen`,
                    });
                }
            };
            if ("tap" in step.expect) ref(step.expect.tap, "expect.tap");
            step.hints?.forEach((hint, j) => {
                if (hint.highlight) ref(hint.highlight, `hints[${j}].highlight`);
            });
            for (const key of Object.keys(step.feedback ?? {})) {
                if (key !== "default") ref(key, `feedback.${key}`);
            }
        });
        return out;
    },
};

export const uniqueIds: Check = {
    rule: "unique-ids",
    severity: "error",
    run({ lesson }) {
        const out: Finding[] = [];
        for (const id of duplicates(lesson.steps.map((s) => s.id))) {
            out.push({ where: "steps", message: `step id "${id}" is used more than once` });
        }
        lesson.steps.forEach((step, i) => {
            for (const id of duplicates(collectIds(step.screen))) {
                out.push({
                    where: `${stepWhere(i, step)}.screen`,
                    message: `id "${id}" is used more than once on this screen`,
                });
            }
        });
        return out;
    },
};

export const bothRegisters: Check = {
    rule: "both-registers",
    severity: "error",
    run({ lesson }) {
        const out: Finding[] = [];
        const need = (text: UserText | undefined, where: string) => {
            if (text !== undefined && !isPair(text)) {
                out.push({
                    where,
                    message: `speaks to the learner, so it needs { "tu", "usted" }: "${text}"`,
                });
            }
        };
        need(lesson.title, "title");
        lesson.steps.forEach((step, i) => {
            const at = stepWhere(i, step);
            need(step.instruction, `${at}.instruction`);
            step.hints?.forEach((hint, j) => {
                need(hint.say, `${at}.hints[${j}].say`);
                need(hint.card?.text, `${at}.hints[${j}].card.text`);
            });
            for (const [key, text] of Object.entries(step.feedback ?? {})) {
                need(text, `${at}.feedback.${key}`);
            }
        });
        return out;
    },
};

export const fileNameMatches: Check = {
    rule: "file-name-matches",
    severity: "error",
    run({ fileName, lesson }) {
        const expected = `${lesson.id}.v${lesson.schemaVersion}.json`;
        return fileName === expected
            ? []
            : [{ where: "file name", message: `expected "${expected}", got "${fileName}"` }];
    },
};

// ---------- warnings ----------

export const prerequisitesExist: Check = {
    rule: "prerequisites-exist",
    severity: "warning",
    run({ lesson }, ctx) {
        return (lesson.prerequisites ?? [])
            .filter((id) => !ctx.knownLessonIds.has(id))
            .map((id) => ({ where: "prerequisites", message: `no lesson with id "${id}" yet` }));
    },
};

export const hintsEscalate: Check = {
    rule: "hints-escalate",
    severity: "warning",
    run({ lesson }) {
        const out: Finding[] = [];
        lesson.steps.forEach((step, i) => {
            const hints = step.hints ?? [];
            for (let j = 1; j < hints.length; j++) {
                const prev = hints[j - 1].trigger;
                const cur = hints[j].trigger;
                for (const key of ["afterSeconds", "afterWrongTaps"] as const) {
                    const a = prev[key];
                    const b = cur[key];
                    if (a !== undefined && b !== undefined && b <= a) {
                        out.push({
                            where: `${stepWhere(i, step)}.hints[${j}].trigger.${key}`,
                            message: `${b} is not later than the previous hint's ${a}; hints should escalate`,
                        });
                    }
                }
            }
        });
        return out;
    },
};

export const allChecks: Check[] = [
    refsExist,
    uniqueIds,
    bothRegisters,
    fileNameMatches,
    prerequisitesExist,
    hintsEscalate,
];

/** Runs every rule on one lesson and labels each finding with its rule and severity. */
export function checkLesson(file: LessonFile, ctx: Context): Problem[] {
    return allChecks.flatMap((check) =>
        check.run(file, ctx).map((f) => ({ severity: check.severity, rule: check.rule, ...f })),
    );
}
