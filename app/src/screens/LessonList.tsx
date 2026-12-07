// The list of lessons, one big button each. Finished ones get a check mark.

import { ScrollView, StyleSheet, Text } from 'react-native';
import type { Lesson } from '../../../engine/lesson-types.ts';
import { resolveText, type Register } from '../../../engine/text.ts';
import { strings } from '../strings';
import { theme } from '../theme';
import { BigButton, Page } from '../ui';

interface Props {
    lessons: Lesson[];
    completed: string[];
    register: Register;
    onOpen: (lesson: Lesson) => void;
    onChangeRegister: () => void;
}

export function LessonList({ lessons, completed, register, onOpen, onChangeRegister }: Props) {
    return (
        <Page>
            <Text style={styles.title}>{resolveText(strings.lessonsTitle, register)}</Text>
            <ScrollView contentContainerStyle={styles.list}>
                {lessons.map((lesson) => {
                    const done = completed.includes(lesson.id);
                    const title = resolveText(lesson.title, register);
                    return (
                        <BigButton
                            key={lesson.id}
                            label={done ? `✅ ${title} · ${strings.done}` : title}
                            kind={done ? 'secondary' : 'primary'}
                            onPress={() => onOpen(lesson)}
                        />
                    );
                })}
            </ScrollView>
            <BigButton label={strings.changeRegister} kind="secondary" onPress={onChangeRegister} />
        </Page>
    );
}

const styles = StyleSheet.create({
    title: { fontSize: theme.title, fontWeight: '700', color: theme.color.ink },
    list: { gap: theme.gap },
});
