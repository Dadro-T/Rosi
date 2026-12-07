// Plays the real lesson through the engine, the way a learner would.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { Lesson } from "./lesson-types.ts";
import { activeHint, createSession, reduce, resolveTap, type SessionEvent, type SessionState } from "./session.ts";
import { resolveText } from "./text.ts";

const lesson: Lesson = JSON.parse(
    readFileSync(new URL("../content/lessons/video-call-start.v1.json", import.meta.url), "utf8"),
);

/** Run events in order from a fresh session (or a given state). */
function play(events: SessionEvent[], from: SessionState = createSession()): SessionState {
    return events.reduce((s, e) => reduce(lesson, s, e), from);
}
const tap = (id: string): SessionEvent => ({ type: "tap", id });
const tick = (seconds: number): SessionEvent => ({ type: "tick", seconds });
const next: SessionEvent = { type: "next" };
const dismiss: SessionEvent = { type: "dismiss" };

test("resolveText picks the register, plain strings pass through", () => {
    assert.equal(resolveText({ tu: "Toca", usted: "Toque" }, "usted"), "Toque");
    assert.equal(resolveText("Julián", "tu"), "Julián");
});

test("perfect run: no mistakes, lesson done", () => {
    const s = play([
        tap("row-julian"), next,
        tap("btn-video"), next,
        tick(3), next,
        tick(2), next,
    ]);
    assert.equal(s.status, "lesson-done");
});

test("right tap finishes the step, but only 'next' moves on", () => {
    const s = play([tap("row-julian")]);
    assert.equal(s.status, "step-done");
    assert.equal(s.stepIndex, 0);
    assert.equal(play([next], s).stepIndex, 1);
});

test("wrong tap shows specific feedback, else default", () => {
    const onStep2 = play([tap("row-julian"), next]);
    const voice = play([tap("btn-voice")], onStep2);
    assert.match(resolveText(voice.feedback!, "tu"), /llamada de audio/);
    const other = play([tap("name-julian")], onStep2);
    assert.match(resolveText(other.feedback!, "tu"), /Ese no es el botón/);
});

test("hint fires on EITHER trigger: wrong taps or seconds", () => {
    const byTaps = play([tap("row-andres")]);
    assert.deepEqual(byTaps.firedHints, [0]);
    const bySeconds = play([tick(8)]);
    assert.deepEqual(bySeconds.firedHints, [0]);
    const both = play([tick(8), tap("row-andres"), tap("row-camila")]);
    assert.deepEqual(both.firedHints, [0, 1]);
    assert.equal(activeHint(lesson, both)?.highlight, "row-julian");
});

test("no hint before its trigger", () => {
    assert.deepEqual(play([tick(7)]).firedHints, []);
});

test("time stops while feedback is showing", () => {
    const s = play([tap("row-andres"), tick(30)]);
    assert.equal(s.elapsedSeconds, 0);
    assert.equal(play([dismiss, tick(5)], s).elapsedSeconds, 5);
});

test("hang-up during wait restarts the wait (option a)", () => {
    const waiting = play([tap("row-julian"), next, tap("btn-video"), next, tick(2)]);
    const hungUp = play([tap("btn-hangup")], waiting);
    assert.equal(hungUp.status, "playing");
    assert.equal(hungUp.elapsedSeconds, 0);
    assert.match(resolveText(hungUp.feedback!, "usted"), /Intentemos otra vez/);
    assert.deepEqual(hungUp.firedHints, [0]); // "No toque nada…"
    // after reading, the call rings again for the full 3 seconds
    assert.equal(play([dismiss, tick(2)], hungUp).status, "playing");
    assert.equal(play([dismiss, tick(3)], hungUp).status, "step-done");
});

test("new step starts clean", () => {
    const s = play([tap("row-andres"), tick(20), tap("row-julian"), next]);
    assert.deepEqual(
        { wrongTaps: s.wrongTaps, elapsedSeconds: s.elapsedSeconds, firedHints: s.firedHints, feedback: s.feedback },
        { wrongTaps: 0, elapsedSeconds: 0, firedHints: [], feedback: null },
    );
});

test("tapping the name or photo inside a row counts as the row", () => {
    const [pick, video] = lesson.steps;
    assert.equal(resolveTap(pick, ["name-julian", "row-julian", "contact-list"]), "row-julian");
    assert.equal(resolveTap(pick, ["img-sara", "row-sara", "contact-list"]), "img-sara"); // nothing special: innermost
    assert.equal(resolveTap(video, ["btn-voice", "contact-view"]), "btn-voice"); // has its own feedback
    assert.equal(resolveTap(video, ["contact-view"]), "contact-view"); // empty space
});

test("events that don't apply are ignored", () => {
    const fresh = createSession();
    assert.equal(reduce(lesson, fresh, next), fresh); // can't skip a step
    const done = play([tap("row-julian")]);
    assert.equal(reduce(lesson, done, tap("row-andres")), done); // taps after success do nothing
});
