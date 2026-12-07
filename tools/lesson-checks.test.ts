// Each test breaks a copy of the real lesson in one way and checks
// that exactly the expected rule fires.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { checkLesson } from "./lesson-checks.ts";
import type { Lesson } from "../engine/lesson-types.ts";

const FILE = "video-call-start.v1.json";
const real: Lesson = JSON.parse(
    readFileSync(new URL(`../content/lessons/${FILE}`, import.meta.url), "utf8"),
);
// pretend open-an-app exists, so the real lesson is 100% clean
const ctx = { knownLessonIds: new Set(["video-call-start", "open-an-app"]) };

// copy the lesson, apply one change, return which rules fired, e.g. ["error:refs-exist"]
function rulesFor(edit: (lesson: Lesson) => void, fileName = FILE): string[] {
    const lesson = structuredClone(real); // deep copy, so the real lesson is never changed
    edit(lesson);
    return checkLesson({ fileName, lesson }, ctx).map((p) => `${p.severity}:${p.rule}`);
}

test("the real lesson has no problems", () => {
    assert.deepEqual(rulesFor(() => {}), []);
});

test("typo in expect.tap", () => {
    assert.deepEqual(rulesFor((l) => { l.steps[0].expect = { tap: "row-julain" }; }), ["error:refs-exist"]);
});

test("highlight points to an id that isn't on the screen", () => {
    assert.deepEqual(rulesFor((l) => { l.steps[1].hints![1].highlight = "btn-camera"; }), ["error:refs-exist"]);
});

test("feedback for a button that isn't on the screen", () => {
    assert.deepEqual(
        rulesFor((l) => { l.steps[1].feedback!["btn-share"] = { tu: "x", usted: "y" }; }),
        ["error:refs-exist"],
    );
});

test("duplicate id on one screen", () => {
    assert.deepEqual(
        rulesFor((l) => { l.steps[1].screen.children.push({ type: "Button", id: "btn-video", icon: "video" }); }),
        ["error:unique-ids"],
    );
});

test("duplicate step id", () => {
    assert.deepEqual(rulesFor((l) => { l.steps[1].id = l.steps[0].id; }), ["error:unique-ids"]);
});

test("instruction written only in tú", () => {
    assert.deepEqual(rulesFor((l) => { l.steps[0].instruction = "Busca a Julián."; }), ["error:both-registers"]);
});

test("file name doesn't match the lesson id", () => {
    assert.deepEqual(rulesFor(() => {}, "video-call.v1.json"), ["error:file-name-matches"]);
});

test("unknown prerequisite is only a warning", () => {
    assert.deepEqual(rulesFor((l) => { l.prerequisites = ["learn-to-fly"]; }), ["warning:prerequisites-exist"]);
});

test("a later hint that fires earlier is a warning", () => {
    assert.deepEqual(
        rulesFor((l) => { l.steps[0].hints![1].trigger.afterSeconds = 5; }),
        ["warning:hints-escalate"],
    );
});
