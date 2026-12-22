import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getInstallButtonMode,
  isIOSUserAgent,
  shouldShowOfflineIndicator,
} from './pwa';

test('getInstallButtonMode hides button when running in standalone installed mode', () => {
  assert.equal(
    getInstallButtonMode({
      isInstalled: true,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 Chrome/130.0',
    }),
    'hidden'
  );
});

test('getInstallButtonMode prefers native prompt when available', () => {
  assert.equal(
    getInstallButtonMode({
      isInstalled: false,
      hasDeferredPrompt: true,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
    }),
    'native'
  );
});

test('getInstallButtonMode selects ios-guide on iOS Safari without prompt', () => {
  assert.equal(isIOSUserAgent('Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X)'), true);
  assert.equal(
    getInstallButtonMode({
      isInstalled: false,
      hasDeferredPrompt: false,
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)',
    }),
    'ios-guide'
  );
});

test('getInstallButtonMode falls back to manual-guide on desktop browsers without prompt', () => {
  assert.equal(
    getInstallButtonMode({
      isInstalled: false,
      hasDeferredPrompt: false,
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/131.0',
    }),
    'manual-guide'
  );
});

test('shouldShowOfflineIndicator mirrors offline state accurately', () => {
  assert.equal(shouldShowOfflineIndicator(true), false);
  assert.equal(shouldShowOfflineIndicator(false), true);
});
