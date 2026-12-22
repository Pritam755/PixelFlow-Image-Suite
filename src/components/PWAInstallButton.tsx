import { useEffect, useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'mobile-menu';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { mode, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  if (mode === 'hidden') {
    return null;
  }

  async function handleClick() {
    if (mode === 'native') {
      await install();
      return;
    }
    setShowGuide(true);
  }

  const buttonClasses =
    variant === 'mobile-menu'
      ? 'w-full px-3.5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors'
      : 'hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 h-9 rounded-lg border border-[#CBD5E1] dark:border-[#334155] bg-[#F8FAFC] dark:bg-[#1E293B] hover:border-[#2563EB] dark:hover:border-[#60A5FA] hover:bg-[#EFF6FF] dark:hover:bg-[#1E3A8A]/40 text-[#0F172A] dark:text-[#F1F5F9] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        data-testid={variant === 'mobile-menu' ? 'pwa-install-mobile' : 'pwa-install-button'}
        aria-label="Install PixelFlows as an app"
        className={buttonClasses}
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Install App</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] shadow-2xl overflow-hidden text-left">
            <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-[#1E293B] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <h2
                  id="pwa-guide-title"
                  className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]"
                >
                  {mode === 'ios-guide' ? 'Install on iPhone or iPad' : 'Install PixelFlows App'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install instructions"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0F172A] dark:hover:text-white hover:bg-[#F1F5F9] dark:hover:bg-[#1E293B]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">
              {mode === 'ios-guide' ? (
                <ol className="space-y-3 list-decimal list-inside">
                  <li>
                    Tap the{' '}
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                      <Share className="w-3.5 h-3.5 inline" aria-hidden="true" /> Share
                    </span>{' '}
                    button in Safari’s toolbar.
                  </li>
                  <li>
                    Scroll down and tap{' '}
                    <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                      Add to Home Screen
                    </strong>
                    .
                  </li>
                  <li>
                    Tap <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Add</strong> to launch
                    PixelFlows like a native app with offline access.
                  </li>
                </ol>
              ) : (
                <div className="space-y-3">
                  <p>
                    Install PixelFlows directly onto your desktop or home screen for instant
                    launching and offline editing:
                  </p>
                  <ul className="space-y-2.5 text-sm">
                    <li>
                      <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                        Chrome / Edge (Desktop):
                      </strong>{' '}
                      Click the install icon in the right side of the address bar, or open the{' '}
                      <MoreVertical className="w-3.5 h-3.5 inline -mt-0.5" aria-hidden="true" />{' '}
                      menu and choose <strong className="text-[#0F172A] dark:text-[#F8FAFC]">Install PixelFlows</strong>.
                    </li>
                    <li>
                      <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                        Safari (macOS):
                      </strong>{' '}
                      Click <strong className="text-[#0F172A] dark:text-[#F8FAFC]">File → Add to Dock</strong>.
                    </li>
                    <li>
                      <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                        Android / iOS:
                      </strong>{' '}
                      Open your browser menu and select{' '}
                      <strong className="text-[#0F172A] dark:text-[#F8FAFC]">
                        Add to Home Screen
                      </strong>
                      .
                    </li>
                  </ul>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-[#F8FAFC] dark:bg-[#0B1120] border-t border-[#E2E8F0] dark:border-[#1E293B] flex justify-end">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="px-4 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
