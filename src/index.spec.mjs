import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { coerce, coerceArray } from './index.mjs';

const ERROR_MESSAGE = 'You failing the hardest';
class FakeClassForTesting { }
class FailingClassForTesting {
    constructor() {
        throw new Error(ERROR_MESSAGE);
    }
}
describe('coerce', () => {
    it('should be a function', () => {
        assert.equal(typeof coerce, 'function');
    });

    it('should return value if it is an instanceof Type', () => {
        const value = new FakeClassForTesting();

        assert.equal(coerce(value, FakeClassForTesting, ''), value);
    });

    it('should cast into the type and return Typed version', () => {
        const value = {};

        assert.ok(coerce(value, FakeClassForTesting, '') instanceof FakeClassForTesting);
    });

    it('should throw a TypeError with the provided message if the cast fails', () => {
        const errorMessage = 'south things have gone';

        assert.throws(() => coerce({}, FailingClassForTesting, errorMessage), {
            name: 'TypeError',
            message: new RegExp(errorMessage)
        });
    });

    it('should add inner message to error message', () => {
        const errorMessage = 'south things have gone';

        assert.throws(
            () => coerce({}, FailingClassForTesting, errorMessage),
            new RegExp(`${errorMessage}.*${ERROR_MESSAGE}`)
        );
    });

    it('should attach the original error as the cause when the cast fails', () => {
        let thrown;
        try {
            coerce({}, FailingClassForTesting, 'nope');
        }
        catch (error) {
            thrown = error;
        }

        assert.ok(thrown.cause instanceof Error);
        assert.equal(thrown.cause.message, ERROR_MESSAGE);
    });
});

describe('coerceArray', () => {
    it('should be a function', () => {
        assert.equal(typeof coerceArray, 'function');
    });

    it('should throw if values is not an array', () => {
        assert.throws(() => coerceArray({}, FakeClassForTesting, 'Yay!'), /Array/);
    });

    it('should coerce every value in the array', () => {
        const values = [
            { hooray: 'yes' },
            { oh: 'no' },
            { OHHH: 'YEAHHH!!' }
        ];

        const result = coerceArray(values, FakeClassForTesting, 'Yay!');

        assert.equal(result.length, values.length);
        result.forEach(item => assert.ok(item instanceof FakeClassForTesting));
    });

    it('should throw if coercion fails', () => {
        const values = [
            { hooray: 'yes' }
        ];

        assert.throws(() => coerceArray(values, FailingClassForTesting, 'Yay!'));
    });
});
