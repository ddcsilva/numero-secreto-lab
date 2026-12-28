import assert from 'node:assert/strict';
import test, { afterEach, beforeEach } from 'node:test';
import { createSpeechController } from '../js/speech.js';

beforeEach(() => {
    globalThis.window = {
        speechSynthesis: { speak: test.mock.fn(), cancel: test.mock.fn() },
        SpeechSynthesisUtterance: class {
            constructor(text) { this.text = text; }
        },
    };
});

afterEach(() => { delete globalThis.window; });

test('sem API completa, não permite ativar a leitura', () => {
    delete window.speechSynthesis.speak;
    const voice = createSpeechController();
    assert.equal(voice.isSupported, false);
    assert.equal(voice.setEnabled(true), false);
    voice.speak('Teste');
});

test('fala em português e ignora erros atrasados de mensagens canceladas', () => {
    const onError = test.mock.fn();
    const voice = createSpeechController(onError);
    const { speak, cancel } = window.speechSynthesis;
    voice.speak('Desligada');
    voice.setEnabled(true);
    voice.speak('');
    voice.speak('Maior');
    voice.speak('Menor');
    assert.equal(speak.mock.callCount(), 2);
    const [first] = speak.mock.calls[0].arguments;
    assert.equal(first.lang, 'pt-BR');
    assert.equal(first.text, 'Maior');
    first.onerror();
    voice.setEnabled(false);
    assert.equal(cancel.mock.callCount(), 2);
    assert.equal(onError.mock.callCount(), 0);
});

test('falha do sintetizador avisa a interface e permite nova ativação', () => {
    const onError = test.mock.fn();
    const voice = createSpeechController(onError);
    voice.setEnabled(true);
    voice.speak('Olá');
    window.speechSynthesis.speak.mock.calls[0].arguments[0].onerror();
    voice.speak('Desligada');
    assert.equal(window.speechSynthesis.speak.mock.callCount(), 1);
    assert.equal(onError.mock.callCount(), 1);
    voice.setEnabled(true);
    window.speechSynthesis.speak = () => { throw new Error('unavailable'); };
    voice.speak('Teste');
    assert.equal(onError.mock.callCount(), 2);
});
