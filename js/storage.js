const BEST_SCORES_KEY = 'numero-secreto:best-scores:v1';
const SPEECH_ENABLED_KEY = 'numero-secreto:speech-enabled:v1';

const EMPTY_SCORES = Object.freeze({
    easy: null,
    medium: null,
    hard: null,
});

function getStorage() {
    try {
        const storage = window.localStorage;
        const testKey = 'numero-secreto:storage-test';

        storage.setItem(testKey, 'ok');
        storage.removeItem(testKey);

        return storage;
    } catch {
        return null;
    }
}

function isValidScore(value) {
    return value === null || (Number.isInteger(value) && value > 0);
}

export function loadBestScores() {
    const storage = getStorage();

    if (!storage) {
        return { ...EMPTY_SCORES };
    }

    try {
        const savedScores = JSON.parse(storage.getItem(BEST_SCORES_KEY) ?? '{}');

        return Object.keys(EMPTY_SCORES).reduce((scores, difficultyId) => {
            const savedValue = savedScores[difficultyId];
            scores[difficultyId] = isValidScore(savedValue) ? savedValue : null;
            return scores;
        }, {});
    } catch {
        return { ...EMPTY_SCORES };
    }
}

export function updateBestScore(scores, difficultyId, attempts) {
    const currentBest = scores[difficultyId];

    if (currentBest !== null && currentBest <= attempts) {
        return scores;
    }

    const updatedScores = { ...scores, [difficultyId]: attempts };
    const storage = getStorage();

    if (storage) {
        try {
            storage.setItem(BEST_SCORES_KEY, JSON.stringify(updatedScores));
        } catch {
            // O jogo continua funcionando mesmo quando a gravação é bloqueada.
        }
    }

    return updatedScores;
}

export function loadSpeechEnabled() {
    const storage = getStorage();

    if (!storage) {
        return false;
    }

    try {
        return storage.getItem(SPEECH_ENABLED_KEY) === 'true';
    } catch {
        return false;
    }
}

export function saveSpeechEnabled(isEnabled) {
    const storage = getStorage();

    if (!storage) {
        return;
    }

    try {
        storage.setItem(SPEECH_ENABLED_KEY, String(Boolean(isEnabled)));
    } catch {
        // A preferência permanece válida apenas durante a sessão atual.
    }
}
