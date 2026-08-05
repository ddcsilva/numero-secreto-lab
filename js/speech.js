export function createSpeechController() {
    const isSupported = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
    let isEnabled = false;

    function setEnabled(enabled) {
        isEnabled = isSupported && Boolean(enabled);

        if (!isEnabled && isSupported) {
            window.speechSynthesis.cancel();
        }

        return isEnabled;
    }

    function speak(message) {
        if (!isSupported || !isEnabled || !message) {
            return;
        }

        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(message);
        utterance.lang = 'pt-BR';
        utterance.rate = 1;

        window.speechSynthesis.speak(utterance);
    }

    return {
        isSupported,
        setEnabled,
        speak,
    };
}
