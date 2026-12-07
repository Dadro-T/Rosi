// Picks the tú or usted version of a text. The only place that does this,
// so the app never touches the {tu, usted} shape directly.

import type { UserText } from "./lesson-types.ts";

export type Register = "tu" | "usted";

export function resolveText(text: UserText, register: Register): string {
    return typeof text === "string" ? text : text[register];
}
