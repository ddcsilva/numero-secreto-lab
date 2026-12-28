import { DIFFICULTIES } from './game.js';

const BEST_SCORES_KEY = 'numero-secreto:best-scores:v1';
const SPEECH_ENABLED_KEY = 'numero-secreto:speech-enabled:v1';

function readItem(key) {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeItem(key, value) {
    try {
        window.localStorage.setItem(key, value);
    } catch {
        // Sem permissão ou espaço, os dados ainda valem na sessão atual.
    }
}

function validScore(value, difficulty) {
    const limit = difficulty.max - difficulty.min + 1;
    return Number.isInteger(value) && value > 0 && value <= limit ? value : null;
}

export function loadBestScores() {
    let saved;
    try {
        saved = JSON.parse(readItem(BEST_SCORES_KEY));
    } catch {
        saved = null;
    }

    const scores = {};
    for (const [id, difficulty] of Object.entries(DIFFICULTIES)) {
        scores[id] = validScore(saved?.[id], difficulty);
    }
    return scores;
}

export function updateBestScore(scores, difficultyId, attempts) {
    if (!Object.hasOwn(DIFFICULTIES, difficultyId) || !validScore(attempts, DIFFICULTIES[difficultyId])) {
        return scores;
    }

    // Outra aba pode ter melhorado um recorde desde o início da rodada.
    const latest = loadBestScores();
    const updated = { ...scores };
    for (const [id, score] of Object.entries(latest)) {
        if (score !== null && (updated[id] === null || score < updated[id])) {
            updated[id] = score;
        }
    }

    if (updated[difficultyId] === null || attempts < updated[difficultyId]) {
        updated[difficultyId] = attempts;
        writeItem(BEST_SCORES_KEY, JSON.stringify(updated));
    }
    return updated;
}

export function loadSpeechEnabled() {
    return readItem(SPEECH_ENABLED_KEY) === 'true';
}

export function saveSpeechEnabled(isEnabled) {
    writeItem(SPEECH_ENABLED_KEY, String(Boolean(isEnabled)));
}
