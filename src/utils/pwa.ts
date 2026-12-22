export type InstallButtonMode = 'hidden' | 'native' | 'ios-guide' | 'manual-guide';

export interface InstallPlatformInput {
  isInstalled: boolean;
  hasDeferredPrompt: boolean;
  userAgent: string;
}

export function isIOSUserAgent(userAgent: string): boolean {
  return /iphone|ipad|ipod/i.test(userAgent);
}

export function getInstallButtonMode({
  isInstalled,
  hasDeferredPrompt,
  userAgent,
}: InstallPlatformInput): InstallButtonMode {
  if (isInstalled) return 'hidden';
  if (hasDeferredPrompt) return 'native';
  if (isIOSUserAgent(userAgent)) return 'ios-guide';
  return 'manual-guide';
}

export function shouldShowOfflineIndicator(isOnline: boolean): boolean {
  return !isOnline;
}
