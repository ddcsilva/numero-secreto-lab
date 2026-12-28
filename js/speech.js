export function createSpeechController(onError = () => {}) {
    const synthesis = window.speechSynthesis;
    const isSupported = typeof synthesis?.speak === 'function'
        && typeof synthesis.cancel === 'function'
        && typeof window.SpeechSynthesisUtterance === 'function';
    let isEnabled = false;
    let current = null;

    function cancel() {
        if (current) {
            current = null;
            synthesis.cancel();
        }
    }

    function setEnabled(enabled) {
        isEnabled = isSupported && Boolean(enabled);
        if (!isEnabled) {
            cancel();
        }
        return isEnabled;
    }

    function reportError() {
        current = null;
        isEnabled = false;
        onError();
    }

    function speak(message) {
        if (!isEnabled || !message) {
            return;
        }

        try {
            cancel();
            const utterance = new window.SpeechSynthesisUtterance(message);
            utterance.lang = 'pt-BR';
            utterance.onend = () => {
                if (current === utterance) {
                    current = null;
                }
            };
            utterance.onerror = () => {
                // O cancelamento de uma pista anterior também pode disparar um erro.
                if (current === utterance) {
                    reportError();
                }
            };
            current = utterance;
            synthesis.speak(utterance);
        } catch {
            reportError();
        }
    }

    return { isSupported, setEnabled, speak };
}
