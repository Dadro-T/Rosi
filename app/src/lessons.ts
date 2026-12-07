// Lessons bundled into the app. To add one: import its JSON and add it to the list.
// The cast is safe because CI checks every lesson against the schema and the validator.

import type { Lesson } from '../../engine/lesson-types.ts';
import videoCallStart from '../../content/lessons/video-call-start.v1.json';

export const lessons: Lesson[] = [videoCallStart as unknown as Lesson];
