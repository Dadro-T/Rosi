// First screen: tú or usted. The question is also read aloud.

import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { Register } from '../../../engine/text.ts';
import { say } from '../speech';
import { strings } from '../strings';
import { theme } from '../theme';
import { BigButton, Page } from '../ui';

export function Onboarding({ onChoose }: { onChoose: (register: Register) => void }) {
    useEffect(() => {
        void say(strings.onboardingQuestion);
    }, []);

    return (
        <Page>
            <View style={styles.center}>
                <Text style={styles.question}>{strings.onboardingQuestion}</Text>
                <BigButton label={strings.chooseTu} onPress={() => onChoose('tu')} />
                <BigButton label={strings.chooseUsted} onPress={() => onChoose('usted')} />
            </View>
        </Page>
    );
}

const styles = StyleSheet.create({
    center: { flex: 1, justifyContent: 'center', gap: 24 },
    question: { fontSize: theme.title, fontWeight: '700', color: theme.color.ink, textAlign: 'center' },
});
