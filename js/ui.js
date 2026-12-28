const PROXIMITY_LABELS = Object.freeze({
    'very-close': 'Muito perto',
    close: 'Perto',
    far: 'Longe',
    exact: 'Exato',
});

function getRequiredElement(selector) {
    const element = document.querySelector(selector);

    if (!element) {
        throw new Error(`Elemento obrigatório não encontrado: ${selector}`);
    }

    return element;
}

function createHistoryItem(entry) {
    const item = document.createElement('li');
    const number = document.createElement('span');
    const result = document.createElement('span');
    const direction = document.createElement('span');

    item.className = 'history__item';
    item.dataset.proximity = entry.proximity;

    number.className = 'history__number';
    number.textContent = String(entry.value);

    result.className = 'history__result';
    result.textContent = PROXIMITY_LABELS[entry.proximity];

    direction.className = 'history__direction';

    if (entry.direction === 'higher') {
        direction.textContent = '↑ O segredo é maior';
    } else if (entry.direction === 'lower') {
        direction.textContent = '↓ O segredo é menor';
    } else {
        direction.textContent = '✓ Número encontrado';
    }

    item.append(number, result, direction);

    return item;
}

function createEmptyHistoryItem() {
    const item = document.createElement('li');

    item.className = 'history__empty';
    item.textContent = 'Nenhum palpite analisado ainda.';

    return item;
}

export function createUI() {
    const elements = {
        form: getRequiredElement('#game-form'),
        input: getRequiredElement('#guess-input'),
        guessHelp: getRequiredElement('#guess-help'),
        submitButton: getRequiredElement('#submit-guess'),
        restartButton: getRequiredElement('#restart-game'),
        difficultyInputs: [...document.querySelectorAll('input[name="difficulty"]')],
        attempts: getRequiredElement('#attempts-count'),
        bestScore: getRequiredElement('#best-score'),
        activeRange: getRequiredElement('#active-range'),
        visualRange: getRequiredElement('#visual-range'),
        feedbackPanel: getRequiredElement('#feedback-panel'),
        feedbackLabel: getRequiredElement('#feedback-label'),
        feedbackMessage: getRequiredElement('#feedback-message'),
        validationMessage: getRequiredElement('#validation-message'),
        history: getRequiredElement('#guess-history'),
        voiceControl: getRequiredElement('#voice-control'),
        speechStatus: getRequiredElement('#speech-status'),
        speechToggle: getRequiredElement('#speech-toggle'),
    };

    function renderHistory(guesses) {
        const visibleGuesses = guesses.slice(0, 5);
        const historyItems = visibleGuesses.length
            ? visibleGuesses.map(createHistoryItem)
            : [createEmptyHistoryItem()];

        elements.history.replaceChildren(...historyItems);
    }

    function render(round, bestScore, feedback) {
        const rangeText = `${round.min} a ${round.max}`;
        const hasWon = round.status === 'won';

        elements.attempts.textContent = String(round.attempts);
        elements.bestScore.textContent = bestScore === null ? 'Nenhum' : String(bestScore);
        elements.activeRange.textContent = rangeText;
        elements.visualRange.textContent = rangeText;
        elements.guessHelp.textContent = `Digite um número inteiro de ${rangeText}.`;
        elements.input.disabled = hasWon;
        elements.submitButton.disabled = hasWon;
        elements.restartButton.textContent = hasWon ? 'Jogar novamente' : 'Reiniciar rodada';
        elements.feedbackPanel.dataset.tone = feedback.kind;
        elements.feedbackLabel.textContent = feedback.kind === 'success' ? 'Experimento concluído' : 'Pista atual';
        elements.feedbackMessage.textContent = feedback.message;

        elements.difficultyInputs.forEach((input) => {
            input.checked = input.value === round.difficultyId;
        });

        renderHistory(round.guesses);
    }

    function bindHandlers(handlers) {
        elements.form.addEventListener('submit', handlers.onSubmit);
        elements.restartButton.addEventListener('click', handlers.onRestart);
        elements.input.addEventListener('input', clearValidation);

        elements.difficultyInputs.forEach((input) => {
            input.addEventListener('change', handlers.onDifficultyChange);
        });

        elements.speechToggle.addEventListener('change', handlers.onSpeechChange);
    }

    function getGuess() {
        return elements.input.value;
    }

    function clearGuess({ focus = true } = {}) {
        elements.input.value = '';

        if (focus && !elements.input.disabled) {
            elements.input.focus();
        }
    }

    function showValidation(message) {
        elements.input.setAttribute('aria-invalid', 'true');
        elements.validationMessage.textContent = message;
        elements.input.focus();
    }

    function clearValidation() {
        elements.input.removeAttribute('aria-invalid');
        elements.validationMessage.textContent = '';
    }

    function focusRestart() {
        elements.restartButton.focus();
    }

    function renderSpeechControl(isSupported, isEnabled, message = '') {
        elements.speechStatus.textContent = message;
        elements.voiceControl.hidden = !isSupported;
        elements.speechToggle.checked = isSupported && Boolean(isEnabled);
    }

    return {
        bindHandlers,
        clearGuess,
        clearValidation,
        focusRestart,
        getGuess,
        render,
        renderSpeechControl,
        showValidation,
    };
}
