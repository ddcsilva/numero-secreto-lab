import assert from 'node:assert/strict';
import test, { afterEach, beforeEach } from 'node:test';
import { loadBestScores, loadSpeechEnabled, saveSpeechEnabled, updateBestScore } from '../js/storage.js';

const empty = { easy: null, medium: null, hard: null };
const scoresKey = 'numero-secreto:best-scores:v1';

beforeEach(() => {
    const data = new Map();
    globalThis.window = {
        localStorage: {
            getItem: key => data.get(key) ?? null,
            setItem: (key, value) => data.set(key, value),
        },
    };
});

afterEach(() => { delete globalThis.window; });

test('somente um resultado melhor substitui o recorde do nível', () => {
    const initial = loadBestScores();
    assert.deepEqual(initial, empty);
    const first = updateBestScore(initial, 'easy', 4);
    updateBestScore(first, 'easy', 6);
    assert.equal(loadBestScores().easy, 4);
    updateBestScore(first, 'easy', 2);
    assert.deepEqual(loadBestScores(), { ...empty, easy: 2 });
    assert.deepEqual(initial, empty);
});

test('uma segunda aba preserva os recordes gravados pela primeira', () => {
    const stale = loadBestScores();
    updateBestScore(stale, 'easy', 2);
    updateBestScore(stale, 'easy', 3);
    updateBestScore(stale, 'medium', 6);
    assert.deepEqual(loadBestScores(), { easy: 2, medium: 6, hard: null });
});

test('ignora JSON inválido e filtra resultados impossíveis por dificuldade', () => {
    window.localStorage.setItem(scoresKey, '{');
    assert.deepEqual(loadBestScores(), empty);
    window.localStorage.setItem(scoresKey, '{"easy":11,"medium":"3","hard":100,"extra":2}');
    assert.deepEqual(loadBestScores(), { ...empty, hard: 100 });
});

test('a preferência de voz começa desligada e persiste nos dois sentidos', () => {
    assert.equal(loadSpeechEnabled(), false);
    saveSpeechEnabled(true);
    assert.equal(loadSpeechEnabled(), true);
    saveSpeechEnabled(false);
    assert.equal(loadSpeechEnabled(), false);
});

test('sem espaço para gravar, ainda lê recordes e mantém resultados na sessão', () => {
    updateBestScore(empty, 'easy', 5);
    window.localStorage.setItem = () => { throw new Error('quota'); };
    assert.equal(loadBestScores().easy, 5);
    const session = updateBestScore(loadBestScores(), 'easy', 3);
    assert.equal(session.easy, 3);
    assert.equal(updateBestScore(session, 'easy', 4).easy, 3);
});

test('acesso bloqueado ao armazenamento não impede o jogo', () => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
    assert.deepEqual(loadBestScores(), empty);
    assert.equal(updateBestScore(empty, 'hard', 2).hard, 2);
    saveSpeechEnabled(true);
    assert.equal(loadSpeechEnabled(), false);
});
