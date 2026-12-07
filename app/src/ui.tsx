// Rosi's own building blocks: big, high-contrast, easy to hit.

import { Pressable, StyleSheet, Text, View, StatusBar, type ViewStyle } from 'react-native';
import { theme } from './theme';

export function BigButton({
    label,
    onPress,
    kind = 'primary',
    style,
}: {
    label: string;
    onPress: () => void;
    kind?: 'primary' | 'secondary' | 'success';
    style?: ViewStyle;
}) {
    return (
        <Pressable
            accessibilityRole="button"
            onPress={onPress}
            style={({ pressed }) => [styles.button, styles[kind], pressed && { opacity: 0.7 }, style]}
        >
            <Text style={[styles.label, kind === 'secondary' && { color: theme.color.primary }]}>{label}</Text>
        </Pressable>
    );
}

/** Full-screen page with room for the status bar and the Android nav bar. */
export function Page({ children }: { children: React.ReactNode }) {
    return <View style={styles.page}>{children}</View>;
}

const styles = StyleSheet.create({
    page: {
        flex: 1,
        backgroundColor: theme.color.background,
        paddingTop: (StatusBar.currentHeight ?? 24) + 8,
        paddingBottom: 32,
        paddingHorizontal: theme.gap,
        gap: theme.gap,
    },
    button: {
        minHeight: theme.tapTarget,
        borderRadius: theme.radius,
        paddingHorizontal: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    primary: { backgroundColor: theme.color.primary },
    success: { backgroundColor: theme.color.success },
    secondary: { backgroundColor: 'transparent', borderWidth: 3, borderColor: theme.color.primary },
    label: { fontSize: theme.text, fontWeight: '700', color: theme.color.primaryInk, textAlign: 'center' },
});
