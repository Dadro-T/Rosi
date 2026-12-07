// Reads text aloud with the phone's own voice (TTS).
// Picks a specific Spanish voice (not just a language code, which lets Android
// fall back to an English voice): Colombian first, then other Latin American,
// then any Spanish. Within a language, "Enhanced" quality wins.

import * as Speech from 'expo-speech';

const PREFERRED = ['es-CO', 'es-US', 'es-MX', 'es-419'];

interface Choice {
    language: string;
    voice?: string;
}
let choice: Promise<Choice> | null = null;

function normalize(lang: string): string {
    const [l, region] = lang.replace('_', '-').split('-');
    return region ? `${l.toLowerCase()}-${region.toUpperCase()}` : l.toLowerCase();
}

function rank(v: Speech.Voice): number {
    const lang = normalize(v.language);
    const i = PREFERRED.indexOf(lang);
    const langScore = i >= 0 ? i : lang.startsWith('es') ? PREFERRED.length : 99;
    return langScore * 10 + (v.quality === Speech.VoiceQuality.Enhanced ? 0 : 1);
}

function pickVoice(): Promise<Choice> {
    choice ??= Speech.getAvailableVoicesAsync()
        .then((voices) => {
            const spanish = voices.filter((v) => normalize(v.language).startsWith('es')).sort((a, b) => rank(a) - rank(b));
            if (__DEV__) {
                // shows up in the terminal running `npx expo start`
                console.log(`[voice] ${voices.length} voices, ${spanish.length} Spanish:`);
                for (const v of spanish) console.log(`[voice]   ${v.language}  ${v.quality}  ${v.identifier}`);
            }
            const best = spanish[0];
            if (__DEV__) console.log(`[voice] using: ${best ? best.identifier : 'none found, fallback es-CO'}`);
            return best ? { language: best.language, voice: best.identifier } : { language: 'es-CO' };
        })
        .catch(() => ({ language: 'es-CO' }));
    return choice;
}

/** Stops whatever is playing and says these, one after another. Slightly slower than normal. */
export async function say(...texts: string[]): Promise<void> {
    const { language, voice } = await pickVoice();
    await Speech.stop();
    for (const text of texts) Speech.speak(text, { language, voice, rate: 0.9 }); // speak() queues
}

export function stopSpeaking(): void {
    void Speech.stop();
}
