export const DIFFICULTIES = Object.freeze({
    easy: Object.freeze({ id: 'easy', label: 'Fácil', min: 1, max: 10 }),
    medium: Object.freeze({ id: 'medium', label: 'Médio', min: 1, max: 50 }),
    hard: Object.freeze({ id: 'hard', label: 'Difícil', min: 1, max: 100 }),
});

const DEFAULT_DIFFICULTY = 'medium';

function getDifficulty(difficultyId) {
    return Object.hasOwn(DIFFICULTIES, difficultyId)
        ? DIFFICULTIES[difficultyId]
        : DIFFICULTIES[DEFAULT_DIFFICULTY];
}

function generateSecretNumber(difficulty, random) {
    const randomValue = Math.min(Math.max(Number(random()), 0), 0.9999999999999999);
    const intervalSize = difficulty.max - difficulty.min + 1;

    return Math.floor(randomValue * intervalSize) + difficulty.min;
}

function createFeedback(kind, message, details = {}) {
    return {
        kind,
        message,
        direction: null,
        proximity: null,
        ...details,
    };
}

function validateGuess(round, rawValue) {
    const normalizedValue = String(rawValue).trim();

    if (!normalizedValue) {
        return createFeedback('error', 'Digite um número para iniciar a análise.');
    }

    if (!/^[0-9]+$/.test(normalizedValue)) {
        return createFeedback('error', 'Use apenas dígitos de 0 a 9, sem pontos ou vírgulas.');
    }

    const guess = Number(normalizedValue);

    if (guess < round.min || guess > round.max) {
        return createFeedback('error', `Digite um número de ${round.min} a ${round.max}.`);
    }

    const isRepeated = round.guesses.some((entry) => entry.value === guess);

    if (isRepeated) {
        return createFeedback('error', `O número ${guess} já foi analisado nesta rodada.`);
    }

    return { valid: true, guess };
}

function getProximity(distance, rangeSize) {
    const veryCloseLimit = Math.max(1, Math.ceil(rangeSize * 0.05));
    const closeLimit = Math.max(3, Math.ceil(rangeSize * 0.15));

    if (distance <= veryCloseLimit) {
        return 'very-close';
    }

    if (distance <= closeLimit) {
        return 'close';
    }

    return 'far';
}

function buildHintMessage(guess, direction, proximity) {
    const proximityMessages = {
        'very-close': 'Muito perto!',
        close: 'Está perto.',
        far: 'Ainda está longe.',
    };
    const directionMessage = direction === 'higher'
        ? `O número secreto é maior que ${guess}.`
        : `O número secreto é menor que ${guess}.`;

    return `${proximityMessages[proximity]} ${directionMessage}`;
}

export function createRound(difficultyId = DEFAULT_DIFFICULTY, random = Math.random) {
    const difficulty = getDifficulty(difficultyId);

    return {
        difficultyId: difficulty.id,
        min: difficulty.min,
        max: difficulty.max,
        secretNumber: generateSecretNumber(difficulty, random),
        attempts: 0,
        guesses: [],
        status: 'playing',
    };
}

export function submitGuess(round, rawValue) {
    if (round.status !== 'playing') {
        return {
            state: round,
            feedback: createFeedback('error', 'Esta rodada terminou. Inicie uma nova para continuar.'),
        };
    }

    const validation = validateGuess(round, rawValue);

    if (!validation.valid) {
        return { state: round, feedback: validation };
    }

    const { guess } = validation;
    const attempts = round.attempts + 1;

    if (guess === round.secretNumber) {
        const feedback = createFeedback(
            'success',
            `Você encontrou o número ${guess} em ${attempts} ${attempts === 1 ? 'tentativa' : 'tentativas'}.`,
            { proximity: 'exact' },
        );
        const entry = {
            value: guess,
            direction: null,
            proximity: 'exact',
        };

        return {
            state: {
                ...round,
                attempts,
                guesses: [entry, ...round.guesses],
                status: 'won',
            },
            feedback,
        };
    }

    const direction = guess < round.secretNumber ? 'higher' : 'lower';
    const rangeSize = round.max - round.min + 1;
    const proximity = getProximity(Math.abs(round.secretNumber - guess), rangeSize);
    const feedback = createFeedback(
        'hint',
        buildHintMessage(guess, direction, proximity),
        { direction, proximity },
    );
    const entry = { value: guess, direction, proximity };

    return {
        state: {
            ...round,
            attempts,
            guesses: [entry, ...round.guesses],
        },
        feedback,
    };
}
