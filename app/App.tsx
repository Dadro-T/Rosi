// Which screen is showing. A plain state switch instead of a router:
// four screens don't need more.
//   loading → onboarding (first time) → lessons ⇄ player

import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import type { Lesson } from '../engine/lesson-types.ts';
import type { Register } from '../engine/text.ts';
import { lessons } from './src/lessons';
import { Player } from './src/player/Player';
import { LessonList } from './src/screens/LessonList';
import { Onboarding } from './src/screens/Onboarding';
import { loadCompleted, loadRegister, markCompleted, saveRegister } from './src/storage';
import { Page } from './src/ui';

type Screen =
    | { name: 'loading' }
    | { name: 'onboarding' }
    | { name: 'lessons' }
    | { name: 'player'; lesson: Lesson };

export default function App() {
    const [screen, setScreen] = useState<Screen>({ name: 'loading' });
    const [register, setRegister] = useState<Register>('usted');
    const [completed, setCompleted] = useState<string[]>([]);

    useEffect(() => {
        void Promise.all([loadRegister(), loadCompleted()]).then(([saved, done]) => {
            setCompleted(done);
            if (saved) setRegister(saved);
            setScreen(saved ? { name: 'lessons' } : { name: 'onboarding' });
        });
    }, []);

    const choose = (r: Register) => {
        setRegister(r);
        void saveRegister(r);
        setScreen({ name: 'lessons' });
    };

    const lessonId = screen.name === 'player' ? screen.lesson.id : null;
    const complete = useCallback(() => {
        if (lessonId) void markCompleted(lessonId).then(setCompleted);
    }, [lessonId]);

    return (
        <>
            <StatusBar style="dark" />
            {screen.name === 'loading' ? (
                <Page>{null}</Page>
            ) : screen.name === 'onboarding' ? (
                <Onboarding onChoose={choose} />
            ) : screen.name === 'lessons' ? (
                <LessonList
                    lessons={lessons}
                    completed={completed}
                    register={register}
                    onOpen={(lesson) => setScreen({ name: 'player', lesson })}
                    onChangeRegister={() => setScreen({ name: 'onboarding' })}
                />
            ) : (
                <Player
                    lesson={screen.lesson}
                    register={register}
                    onExit={() => setScreen({ name: 'lessons' })}
                    onComplete={complete}
                />
            )}
        </>
    );
}
