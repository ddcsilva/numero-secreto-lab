import { createRound, DIFFICULTIES, submitGuess } from './game.js';
import {
    loadBestScores,
    loadSpeechEnabled,
    saveSpeechEnabled,
    updateBestScore,
} from './storage.js';
import { createSpeechController } from './speech.js';
import { createUI } from './ui.js';

const INITIAL_FEEDBACK = Object.freeze({
    kind: 'neutral',
    message: 'Tudo pronto. Faça seu primeiro palpite.',
});

const ui = createUI();
const speech = createSpeechController(() => {
    ui.renderSpeechControl(true, false, 'Leitura indisponível. Verifique as vozes do dispositivo e tente novamente.');
    saveSpeechEnabled(false);
});
let bestScores = loadBestScores();
let round = createRound();

function render(feedback = INITIAL_FEEDBACK) {
    ui.render(round, bestScores[round.difficultyId], feedback);
}

function startRound(difficultyId, { focusGuess = true } = {}) {
    round = createRound(difficultyId);
    ui.clearValidation();
    render();
    ui.clearGuess({ focus: focusGuess });

    const difficulty = DIFFICULTIES[round.difficultyId];
    speech.speak(`Nova rodada no nível ${difficulty.label}. Escolha um número de ${difficulty.min} a ${difficulty.max}.`);
}

function handleSubmit(event) {
    event.preventDefault();

    const result = submitGuess(round, ui.getGuess());

    if (result.feedback.kind === 'error') {
        ui.showValidation(result.feedback.message);
        speech.speak(result.feedback.message);
        return;
    }

    round = result.state;
    ui.clearValidation();

    if (round.status === 'won') {
        bestScores = updateBestScore(bestScores, round.difficultyId, round.attempts);
    }

    render(result.feedback);
    speech.speak(result.feedback.message);

    if (round.status === 'won') {
        ui.focusRestart();
    } else {
        ui.clearGuess();
    }
}

function handleRestart() {
    startRound(round.difficultyId);
}

function handleDifficultyChange(event) {
    if (!event.target.checked) {
        return;
    }

    startRound(event.target.value, { focusGuess: false });
}

function handleSpeechChange(event) {
    const isEnabled = speech.setEnabled(event.target.checked);

    ui.renderSpeechControl(speech.isSupported, isEnabled);
    saveSpeechEnabled(isEnabled);

    if (isEnabled) {
        speech.speak('Leitura em voz ativada.');
    }
}

const isSpeechEnabled = speech.setEnabled(loadSpeechEnabled());
ui.renderSpeechControl(speech.isSupported, isSpeechEnabled);
ui.bindHandlers({
    onSubmit: handleSubmit,
    onRestart: handleRestart,
    onDifficultyChange: handleDifficultyChange,
    onSpeechChange: handleSpeechChange,
});
render();
