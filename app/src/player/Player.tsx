// One lesson, top to bottom:
//   [Salir]                 Paso 2 de 4
//   instruction text        [Repetir]
//   hint bubble (if any)
//   "Practique aquí. Nada es real."
//   ┌ practice phone ┐
//   └────────────────┘
//   feedback / ¡Muy bien! / ¡Lo logró! panel

import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Lesson } from '../../../engine/lesson-types.ts';
import { activeHint, currentStep, resolveTap } from '../../../engine/session.ts';
import { resolveText, type Register } from '../../../engine/text.ts';
import { say } from '../speech';
import { strings } from '../strings';
import { theme } from '../theme';
import { BigButton, Page } from '../ui';
import { PracticeScreen } from './PracticeScreen';
import { useLessonSession } from './useLessonSession';

interface Props {
    lesson: Lesson;
    register: Register;
    onExit: () => void;
    onComplete: () => void;
}

export function Player({ lesson, register, onExit, onComplete }: Props) {
    const { state, dispatch } = useLessonSession(lesson, register);
    const step = currentStep(lesson, state);
    const hint = activeHint(lesson, state);
    const t = (text: Parameters<typeof resolveText>[0]) => resolveText(text, register);

    useEffect(() => {
        if (state.status === 'lesson-done') onComplete();
    }, [state.status, onComplete]);

    const repeat = () => {
        const lines = [step.instruction, ...(hint?.say ? [hint.say] : [])];
        void say(...lines.map(t));
    };

    return (
        <Page>
            <View style={styles.topBar}>
                <BigButton label={strings.exit} kind="secondary" onPress={onExit} />
                <Text style={styles.progress}>{strings.stepOf(state.stepIndex + 1, lesson.steps.length)}</Text>
            </View>

            <View style={styles.instruction}>
                <Text style={styles.instructionText}>{t(step.instruction)}</Text>
                <BigButton label={`🔊 ${strings.repeat}`} onPress={repeat} />
            </View>

            {hint && (hint.say || hint.card) ? (
                <View style={styles.hint}>
                    {hint.say ? <Text style={styles.text}>💡 {t(hint.say)}</Text> : null}
                    {hint.card ? <Text style={styles.text}>🖼️ {t(hint.card.text)}</Text> : null}
                </View>
            ) : null}

            <Text style={styles.practiceLabel}>{t(strings.practiceLabel)}</Text>
            <View style={styles.phone}>
                <PracticeScreen
                    screen={step.screen}
                    register={register}
                    highlightId={hint?.highlight ?? null}
                    onTap={(path) => dispatch({ type: 'tap', id: resolveTap(step, path) })}
                />
            </View>

            {state.feedback ? (
                <View style={[styles.panel, { backgroundColor: theme.color.feedbackBg }]}>
                    <Text style={styles.text}>{t(state.feedback)}</Text>
                    <BigButton label={strings.gotIt} onPress={() => dispatch({ type: 'dismiss' })} />
                </View>
            ) : state.status === 'step-done' ? (
                <View style={[styles.panel, styles.successPanel]}>
                    <Text style={styles.successText}>{strings.wellDone}</Text>
                    <BigButton label={strings.continue} kind="success" onPress={() => dispatch({ type: 'next' })} />
                </View>
            ) : state.status === 'lesson-done' ? (
                <View style={[styles.panel, styles.successPanel]}>
                    <Text style={styles.successText}>{t(strings.lessonDone)}</Text>
                    <BigButton label={strings.backToLessons} kind="success" onPress={onExit} />
                </View>
            ) : null}
        </Page>
    );
}

const styles = StyleSheet.create({
    topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    progress: { fontSize: theme.small, color: theme.color.muted },
    instruction: { gap: 12 },
    instructionText: { fontSize: theme.title, fontWeight: '700', color: theme.color.ink },
    hint: { backgroundColor: '#E3F2FD', borderRadius: theme.radius, padding: 12, gap: 6 },
    text: { fontSize: theme.text, color: theme.color.ink },
    practiceLabel: { fontSize: theme.small, color: theme.color.muted, textAlign: 'center' },
    phone: {
        flex: 1,
        borderWidth: 10,
        borderColor: theme.color.frame,
        borderRadius: 28,
        backgroundColor: theme.color.practiceBg,
        overflow: 'hidden',
    },
    panel: { borderRadius: theme.radius, padding: 16, gap: 12 },
    successPanel: { backgroundColor: '#E6F4EA' },
    successText: { fontSize: theme.title, fontWeight: '700', color: theme.color.success, textAlign: 'center' },
});
