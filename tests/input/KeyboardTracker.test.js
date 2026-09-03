import assert from 'node:assert/strict';
import test from 'node:test';

import { KeyboardTracker } from '../../src/library/input/KeyboardTracker.js';

function createKeyEvent(type, code, { repeat = false } = {}) {
    const event = new Event(type, { cancelable: true });
    Object.defineProperties(event, {
        code: { value: code },
        repeat: { value: repeat }
    });
    return event;
}

test('tracks held, pressed, and released key states independently', () => {
    const target = new EventTarget();
    const keyboard = new KeyboardTracker({ target });

    target.dispatchEvent(createKeyEvent('keydown', 'ArrowUp'));
    assert.equal(keyboard.isDown('ArrowUp'), true);
    assert.equal(keyboard.wasPressed('ArrowUp'), true);
    assert.equal(keyboard.wasReleased('ArrowUp'), false);

    target.dispatchEvent(createKeyEvent('keyup', 'ArrowUp'));
    assert.equal(keyboard.isDown('ArrowUp'), false);
    assert.equal(keyboard.wasPressed('ArrowUp'), true);
    assert.equal(keyboard.wasReleased('ArrowUp'), true);

    keyboard.endFrame();
    assert.equal(keyboard.wasPressed('ArrowUp'), false);
    assert.equal(keyboard.wasReleased('ArrowUp'), false);
    keyboard.dispose();
});

test('ignores key-repeat edges and optionally prevents browser defaults', () => {
    const target = new EventTarget();
    const keyboard = new KeyboardTracker({
        target,
        preventDefaultCodes: ['Space']
    });

    const firstPress = createKeyEvent('keydown', 'Space');
    target.dispatchEvent(firstPress);
    keyboard.endFrame();

    const repeatedPress = createKeyEvent('keydown', 'Space', { repeat: true });
    target.dispatchEvent(repeatedPress);
    assert.equal(firstPress.defaultPrevented, true);
    assert.equal(repeatedPress.defaultPrevented, true);
    assert.equal(keyboard.wasPressed('Space'), false);
    keyboard.dispose();
});

test('reset and disposal clear state and detach listeners', () => {
    const target = new EventTarget();
    const keyboard = new KeyboardTracker({ target });

    target.dispatchEvent(createKeyEvent('keydown', 'KeyA'));
    keyboard.reset();
    assert.equal(keyboard.isDown('KeyA'), false);

    keyboard.dispose();
    target.dispatchEvent(createKeyEvent('keydown', 'KeyD'));
    assert.equal(keyboard.isDown('KeyD'), false);
    assert.equal(keyboard.isDisposed, true);
});
