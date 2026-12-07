// TypeScript mirror of content/schema/lesson.schema.json.
// The schema is the source of truth; keep these in sync when it changes.

export type UserText = string | { tu: string; usted: string };

export interface TextNode {
    type: "Text";
    id: string;
    text: UserText;
    style?: "body" | "title";
}

export interface ButtonNode {
    type: "Button";
    id: string;
    icon?: "message" | "voice" | "video" | "hangup";
    label?: UserText;
    style?: "normal" | "danger";
}

export interface ImageNode {
    type: "Image";
    id: string;
    src: string;
    alt?: UserText;
    shape?: "circle";
    size?: "small";
}

export interface BoxNode {
    type: "Box";
    id: string;
    scroll?: boolean;
    direction?: "row" | "column";
    children: Component[];
}

export type Component = BoxNode | TextNode | ImageNode | ButtonNode;

export type Expect = { tap: string } | { waitSeconds: number };

export interface Trigger {
    afterSeconds?: number;
    afterWrongTaps?: number;
}

export interface Hint {
    trigger: Trigger;
    say?: UserText;
    highlight?: string;
    card?: { image: string; text: UserText };
}

export interface Step {
    id: string;
    instruction: UserText;
    screen: BoxNode;
    expect: Expect;
    hints?: Hint[];
    feedback?: Record<string, UserText>;
}

export interface Lesson {
    schemaVersion: 1;
    id: string;
    title: UserText;
    prerequisites?: string[];
    steps: Step[];
}
