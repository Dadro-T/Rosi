// Draws a lesson screen (Box / Text / Image / Button) as the "practice phone".
// Every element is tappable. A tap reports all ids under the finger, innermost
// first, and the engine's resolveTap decides which one counts.

import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { ButtonNode, Component, ImageNode } from '../../../engine/lesson-types.ts';
import { resolveText, type Register } from '../../../engine/text.ts';
import { theme } from '../theme';

interface Props {
    screen: Component;
    register: Register;
    highlightId: string | null;
    onTap: (path: string[]) => void;
}

export function PracticeScreen(props: Props) {
    return <Node {...props} node={props.screen} parents={[]} />;
}

function Node({ node, parents, ...props }: Props & { node: Component; parents: string[] }) {
    const path = [node.id, ...parents];
    const highlighted = props.highlightId === node.id;

    let content: React.ReactNode;
    switch (node.type) {
        case 'Box': {
            const children = node.children.map((child) => (
                <Node key={child.id} {...props} node={child} parents={path} />
            ));
            const row: ViewStyle = node.direction === 'row' ? styles.row : styles.column;
            content = node.scroll ? (
                <ScrollView contentContainerStyle={row}>{children}</ScrollView>
            ) : (
                <View style={row}>{children}</View>
            );
            break;
        }
        case 'Text':
            content = (
                <Text style={node.style === 'title' ? styles.title : styles.body}>
                    {resolveText(node.text, props.register)}
                </Text>
            );
            break;
        case 'Image':
            content = <ImagePlaceholder node={node} register={props.register} />;
            break;
        case 'Button':
            content = <PracticeButton node={node} register={props.register} />;
            break;
    }

    return (
        <Pressable
            onPress={() => props.onTap(path)}
            style={[node.type === 'Box' && node.scroll ? styles.fill : null, highlighted && styles.highlight]}
        >
            {content}
        </Pressable>
    );
}

// Real pictures come with the asset list (Phase 4). Until then: a grey shape.
function ImagePlaceholder({ node, register }: { node: ImageNode; register: Register }) {
    const round = node.shape === 'circle';
    const size = node.size === 'small' ? 72 : round ? 56 : undefined;
    return (
        <View
            style={[
                styles.image,
                round && { borderRadius: 999 },
                size ? { width: size, height: size } : styles.bigImage,
            ]}
        >
            {node.alt && !round ? (
                <Text style={styles.imageAlt}>{resolveText(node.alt, register)}</Text>
            ) : null}
        </View>
    );
}

// Temporary icons until we pick an icon set in Phase 3.
const ICONS: Record<NonNullable<ButtonNode['icon']>, string> = {
    message: '💬',
    voice: '📞',
    video: '📹',
    hangup: '📵',
};

function PracticeButton({ node, register }: { node: ButtonNode; register: Register }) {
    const danger = node.style === 'danger';
    return (
        <View style={[styles.button, danger && styles.danger]}>
            {node.icon ? <Text style={styles.icon}>{ICONS[node.icon]}</Text> : null}
            {node.label ? (
                <Text style={[styles.body, danger && { color: '#fff' }]}>{resolveText(node.label, register)}</Text>
            ) : null}
        </View>
    );
}

const styles = StyleSheet.create({
    fill: { flex: 1 },
    column: { gap: 12, padding: 12 },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8 },
    title: { fontSize: theme.title, fontWeight: '700', color: theme.color.ink },
    body: { fontSize: theme.text, color: theme.color.ink },
    image: { backgroundColor: '#D9D9D9', alignItems: 'center', justifyContent: 'center' },
    bigImage: { width: '100%', height: 220, borderRadius: 12 },
    imageAlt: { fontSize: theme.small, color: theme.color.muted, padding: 8, textAlign: 'center' },
    button: {
        minWidth: 64,
        minHeight: 64,
        borderRadius: 32,
        backgroundColor: '#ECECEC',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 8,
        paddingHorizontal: 12,
    },
    danger: { backgroundColor: theme.color.danger },
    icon: { fontSize: 30 },
    highlight: { borderWidth: 5, borderColor: theme.color.highlight, borderRadius: 12 },
});
