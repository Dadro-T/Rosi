// What the app remembers on the phone. No account, no server.

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Register } from '../../engine/text.ts';

const REGISTER = 'rosi.register';
const COMPLETED = 'rosi.completedLessons';

export async function loadRegister(): Promise<Register | null> {
    const value = await AsyncStorage.getItem(REGISTER);
    return value === 'tu' || value === 'usted' ? value : null;
}

export async function saveRegister(register: Register): Promise<void> {
    await AsyncStorage.setItem(REGISTER, register);
}

export async function loadCompleted(): Promise<string[]> {
    const value = await AsyncStorage.getItem(COMPLETED);
    try {
        const parsed: unknown = value ? JSON.parse(value) : [];
        return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
    } catch {
        return [];
    }
}

export async function markCompleted(lessonId: string): Promise<string[]> {
    const completed = await loadCompleted();
    const next = completed.includes(lessonId) ? completed : [...completed, lessonId];
    await AsyncStorage.setItem(COMPLETED, JSON.stringify(next));
    return next;
}
