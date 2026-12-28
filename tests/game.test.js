import assert from 'node:assert/strict';
import test from 'node:test';
import { createRound, submitGuess } from '../js/game.js';

test('cada dificuldade inclui os dois limites no sorteio', () => {
    for (const [id, max] of [['easy', 10], ['medium', 50], ['hard', 100]]) {
        assert.equal(createRound(id, () => 0).secretNumber, 1);
        assert.equal(createRound(id, () => 1 - Number.EPSILON).secretNumber, max);
    }
});

test('dificuldade ausente ou desconhecida usa o nível médio', () => {
    for (const id of [undefined, 'unknown', 'constructor', '__proto__']) {
        assert.equal(createRound(id).difficultyId, 'medium');
    }
});

test('entradas inválidas preservam a rodada e as tentativas', () => {
    const round = createRound();
    for (const value of ['', '  ', '2.5', '2,5', '5.0', '1e1', '0x10', 'a', '-1', '0', '51']) {
        const { state, feedback } = submitGuess(round, value);
        assert.equal(feedback.kind, 'error', value);
        assert.equal(state, round);
        assert.equal(state.attempts, 0);
    }
});

test('as pistas respeitam os limites de proximidade e indicam a direção correta', () => {
    for (const [id, near, close] of [['easy', 1, 3], ['medium', 3, 8], ['hard', 5, 15]]) {
        const round = createRound(id, () => 0.5);
        for (const [distance, expected] of [
            [near, 'very-close'], [near + 1, 'close'], [close, 'close'], [close + 1, 'far'],
        ]) {
            const below = submitGuess(round, round.secretNumber - distance);
            const above = submitGuess(round, round.secretNumber + distance);
            assert.ok(below.feedback.message.includes(`maior que ${round.secretNumber - distance}.`));
            assert.ok(above.feedback.message.includes(`menor que ${round.secretNumber + distance}.`));
            assert.equal(below.feedback.direction, 'higher');
            assert.equal(above.feedback.direction, 'lower');
            assert.equal(below.feedback.proximity, expected);
            assert.equal(above.feedback.proximity, expected);
        }
    }
});

test('repetição continua inválida mesmo fora dos cinco últimos palpites', () => {
    const original = createRound('easy', () => 0.99);
    let round = original;
    for (let guess = 1; guess <= 6; guess++) {
        round = submitGuess(round, guess).state;
    }
    assert.deepEqual(original.guesses, []);
    assert.deepEqual(round.guesses.map(entry => entry.value), [6, 5, 4, 3, 2, 1]);
    const result = submitGuess(round, ' 01 ');
    assert.equal(result.feedback.kind, 'error');
    assert.equal(result.state, round);
    assert.equal(result.state.attempts, 6);
});

test('o acerto registra a última tentativa e encerra a rodada', () => {
    const initial = createRound('easy', () => 0);
    const first = submitGuess(initial, '1');
    assert.match(first.feedback.message, /1 tentativa\./);
    const next = submitGuess(initial, '10').state;
    const { state, feedback } = submitGuess(next, '1');
    assert.equal(state.status, 'won');
    assert.equal(state.attempts, 2);
    assert.equal(state.guesses[0].proximity, 'exact');
    assert.equal(feedback.kind, 'success');
    assert.match(feedback.message, /2 tentativas/);
    const late = submitGuess(state, '2');
    assert.equal(late.state, state);
    assert.equal(late.feedback.kind, 'error');
});
