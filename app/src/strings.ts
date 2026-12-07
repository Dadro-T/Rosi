// Every text the app itself shows (not lesson content), in one place.
// Same shape as lesson text, so a future locale only has to extend UserText.

import type { UserText } from '../../engine/lesson-types.ts';

export const strings = {
    // asked before the learner has chosen, so it mixes both on purpose
    onboardingQuestion: '¿Te gusta que te tutee, o prefiere que le hable de usted?',
    chooseTu: 'Tutéame',
    chooseUsted: 'Hábleme de usted',

    lessonsTitle: { tu: '¿Qué quieres aprender hoy?', usted: '¿Qué quiere aprender hoy?' },
    done: 'Hecha',
    changeRegister: 'Cambiar tú / usted',

    repeat: 'Repetir',
    exit: 'Salir',
    stepOf: (n: number, total: number) => `Paso ${n} de ${total}`,
    gotIt: 'Entendido',
    wellDone: '¡Muy bien!',
    continue: 'Seguir',
    lessonDone: { tu: '¡Lo lograste!', usted: '¡Lo logró!' },
    backToLessons: 'Volver a las lecciones',
    practiceLabel: { tu: 'Practica aquí. Nada es real.', usted: 'Practique aquí. Nada es real.' },
} satisfies Record<string, UserText | ((...args: number[]) => string)>;
