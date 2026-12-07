// The lesson engine: a pure state machine, with no React and no timers.
// The app sends events (tap, tick, dismiss, next) and draws whatever state comes back.
//
//   playing ──right tap / wait done──▶ step-done ──next──▶ playing (next step)
//                                          └──next on the last step──▶ lesson-done

import type { Hint, Lesson, Step, UserText } from "./lesson-types.ts";

export type Status = "playing" | "step-done" | "lesson-done";

export interface SessionState {
    stepIndex: number;
    status: Status;
    /** Wrong taps on this step. Never reset inside a step, so hints keep escalating. */
    wrongTaps: number;
    /** Seconds on this step, used by afterSeconds hints and waitSeconds. */
    elapsedSeconds: number;
    /** Indexes into step.hints of every hint that has fired, in firing order. */
    firedHints: number[];
    /** Kind explanation of the last wrong tap; null when nothing is showing. */
    feedback: UserText | null;
}

export type SessionEvent =
    | { type: "tap"; id: string }
    | { type: "tick"; seconds: number }
    | { type: "dismiss" } // the learner closed the feedback message
    | { type: "next" }; // the learner moves on after a step is done

export function createSession(): SessionState {
    return freshStep(0);
}

export function currentStep(lesson: Lesson, state: SessionState): Step {
    return lesson.steps[state.stepIndex];
}

/** The newest hint that fired (hints escalate, so this is the strongest one), or null. */
export function activeHint(lesson: Lesson, state: SessionState): Hint | null {
    const last = state.firedHints.at(-1);
    return last === undefined ? null : (currentStep(lesson, state).hints ?? [])[last];
}

export function reduce(lesson: Lesson, state: SessionState, event: SessionEvent): SessionState {
    const step = currentStep(lesson, state);

    switch (event.type) {
        case "next":
            if (state.status !== "step-done") return state;
            return state.stepIndex + 1 < lesson.steps.length
                ? freshStep(state.stepIndex + 1)
                : { ...state, status: "lesson-done" };

        case "dismiss":
            return { ...state, feedback: null };

        case "tick": {
            // Time stops while feedback is showing: the learner is reading.
            if (state.status !== "playing" || state.feedback !== null) return state;
            const elapsedSeconds = state.elapsedSeconds + event.seconds;
            if ("waitSeconds" in step.expect && elapsedSeconds >= step.expect.waitSeconds) {
                return { ...state, elapsedSeconds, status: "step-done" };
            }
            return fireHints(step, { ...state, elapsedSeconds });
        }

        case "tap": {
            if (state.status !== "playing") return state;
            if ("tap" in step.expect && event.id === step.expect.tap) {
                return { ...state, status: "step-done", feedback: null };
            }
            // Wrong tap. In a wait step every tap is wrong, and it restarts the
            // step: the timer goes back to 0 ("intentemos otra vez").
            const feedback = step.feedback?.[event.id] ?? step.feedback?.["default"] ?? null;
            const elapsedSeconds = "waitSeconds" in step.expect ? 0 : state.elapsedSeconds;
            return fireHints(step, { ...state, wrongTaps: state.wrongTaps + 1, elapsedSeconds, feedback });
        }
    }
}

/**
 * Which element a tap "counts as". The app passes every id under the finger,
 * innermost first (e.g. ["name-julian", "row-julian", "contact-list"]).
 * The first id the step cares about wins: the expected one, or one with its own
 * feedback. If none of them matters, the innermost id is used.
 */
export function resolveTap(step: Step, path: string[]): string {
    const matters = (id: string) =>
        ("tap" in step.expect && step.expect.tap === id) || (id !== "default" && step.feedback?.[id] !== undefined);
    return path.find(matters) ?? path[0];
}

function freshStep(stepIndex: number): SessionState {
    return { stepIndex, status: "playing", wrongTaps: 0, elapsedSeconds: 0, firedHints: [], feedback: null };
}

/** A hint fires when EITHER of its triggers is reached. Each hint fires at most once. */
function fireHints(step: Step, state: SessionState): SessionState {
    const newly = (step.hints ?? [])
        .map((hint, i) => ({ hint, i }))
        .filter(({ hint, i }) => !state.firedHints.includes(i) && isReached(hint, state))
        .map(({ i }) => i);
    return newly.length === 0 ? state : { ...state, firedHints: [...state.firedHints, ...newly] };
}

function isReached({ trigger }: Hint, state: SessionState): boolean {
    return (
        (trigger.afterSeconds !== undefined && state.elapsedSeconds >= trigger.afterSeconds) ||
        (trigger.afterWrongTaps !== undefined && state.wrongTaps >= trigger.afterWrongTaps)
    );
}
