import test from 'node:test';
import assert from 'node:assert/strict';
import { getNextTheme, resolveInitialTheme } from './theme';

test('resolveInitialTheme defaults to dark when unset or unknown', () => {
  assert.equal(resolveInitialTheme(null), 'dark');
  assert.equal(resolveInitialTheme(undefined), 'dark');
  assert.equal(resolveInitialTheme(''), 'dark');
  assert.equal(resolveInitialTheme('system'), 'dark');
  assert.equal(resolveInitialTheme('dark'), 'dark');
});

test('resolveInitialTheme respects explicitly saved light mode', () => {
  assert.equal(resolveInitialTheme('light'), 'light');
});

test('getNextTheme alternates cleanly between dark and light', () => {
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getNextTheme('light'), 'dark');
});
