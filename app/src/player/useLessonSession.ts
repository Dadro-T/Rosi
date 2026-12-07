// Connects the pure engine to the real world: a 1-second clock, and the voice.
// All the lesson logic stays in ../engine; this file only reacts to changes.

import { useEffect, useReducer, useRef } from 'react';
import type { Lesson, UserText } from '../../../engine/lesson-types.ts';
import { createSession, reduce, type SessionEvent, type SessionState } from '../../../engine/session.ts';
import { resolveText, type Register } from '../../../engine/text.ts';
import { say, stopSpeaking } from '../speech';
import { strings } from '../strings';

export function useLessonSession(lesson: Lesson, register: Register) {
    const [state, dispatch] = useReducer(
        (s: SessionState, e: SessionEvent) => reduce(lesson, s, e),
        undefined,
        createSession,
    );

    // the clock: the engine decides whether a tick matters
    useEffect(() => {
        const timer = setInterval(() => dispatch({ type: 'tick', seconds: 1 }), 1000);
        return () => {
            clearInterval(timer);
            stopSpeaking();
        };
    }, []);

    // the voice: compare with the previous state and say what's new
    const previous = useRef<SessionState | null>(null);
    useEffect(() => {
        const lines = whatToSay(lesson, previous.current, state);
        previous.current = state;
        if (lines.length > 0) void say(...lines.map((t) => resolveText(t, register)));
    }, [lesson, register, state]);

    return { state, dispatch };
}

function whatToSay(lesson: Lesson, prev: SessionState | null, next: SessionState): UserText[] {
    const step = lesson.steps[next.stepIndex];
    if (!prev || prev.stepIndex !== next.stepIndex) return [step.instruction];
    if (prev.status !== next.status) {
        if (next.status === 'step-done') return [strings.wellDone];
        if (next.status === 'lesson-done') return [strings.lessonDone];
    }
    const lines: UserText[] = [];
    if (next.wrongTaps > prev.wrongTaps && next.feedback) lines.push(next.feedback);
    for (const i of next.firedHints.slice(prev.firedHints.length)) {
        const hint = step.hints?.[i];
        if (hint?.say) lines.push(hint.say);
        if (hint?.card) lines.push(hint.card.text);
    }
    return lines;
}
