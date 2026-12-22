import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Menu, Moon, Sun, X } from 'lucide-react';
import {
  NAV_MENUS,
  type NavCategoryId,
  type NavToolPreset,
} from '../utils/navPresets';
import type { ThemeMode } from '../utils/theme';
import { PWAInstallButton } from './PWAInstallButton';

interface NavbarProps {
  activePreset: NavToolPreset;
  onSelectPreset: (preset: NavToolPreset) => void;
  onLogoClick: () => void;
  showBreadcrumb: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Navbar({
  activePreset,
  onSelectPreset,
  onLogoClick,
  showBreadcrumb,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [openCategory, setOpenCategory] = useState<NavCategoryId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpandedCategory, setMobileExpandedCategory] = useState<NavCategoryId | null>(
    activePreset.category
  );
  const navRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const openedViaRef = useRef<'hover' | 'click' | null>(null);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenCategory(null);
        openedViaRef.current = null;
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpenCategory(null);
        openedViaRef.current = null;
        setMobileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  function cancelScheduledClose() {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }

  function scheduleClose() {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenCategory(null);
      openedViaRef.current = null;
    }, 150);
  }

  function handleSelectItem(preset: NavToolPreset) {
    cancelScheduledClose();
    onSelectPreset(preset);
    setOpenCategory(null);
    openedViaRef.current = null;
    setMobileMenuOpen(false);
  }

  return (
    <>
      <header className="sticky top-0 z-40 h-16 bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#1E293B] transition-colors duration-200 print:hidden">
        <div
          ref={navRef}
          className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3"
        >
          {/* Left: Brand + Navigation Categories */}
          <div className="flex items-center gap-4 xl:gap-7 h-full min-w-0">
            <button
              type="button"
              onClick={() => {
                setOpenCategory(null);
                openedViaRef.current = null;
                onLogoClick();
              }}
              className="flex items-center gap-2.5 text-[#0F172A] dark:text-[#F8FAFC] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg py-1"
            >
              <span
                className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center shrink-0"
                aria-hidden="true"
              >
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M4 7V4H7M13 4H16V7M16 13V16H13M7 16H4V13"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <rect x="7" y="7" width="6" height="6" rx="1" fill="white" />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight">PixelFlows</span>
            </button>

            {/* Desktop Category Dropdown Triggers & Direct Tool Links */}
            <nav aria-label="PixelFlows tools" className="hidden lg:flex items-center h-full gap-0.5 xl:gap-1">
              {NAV_MENUS.map((category) => {
                const isOpen = openCategory === category.id;
                const isActiveCategory = activePreset.category === category.id;
                const isTwoCol = category.layout === 'two-column';

                if (category.directPreset) {
                  const targetPreset = category.directPreset;
                  return (
                    <div key={category.id} className="relative h-full flex items-center">
                      <button
                        type="button"
                        data-testid={`nav-link-${category.id}`}
                        onClick={() => handleSelectItem(targetPreset)}
                        className={`h-9 px-2.5 xl:px-3 inline-flex items-center text-sm font-semibold whitespace-nowrap shrink-0 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                          isActiveCategory
                            ? 'text-[#2563EB] dark:text-[#60A5FA] bg-[#EFF6FF]/70 dark:bg-[#1E3A8A]/25'
                            : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60'
                        }`}
                      >
                        {category.label}
                      </button>
                      {isActiveCategory && (
                        <span
                          className="absolute bottom-0 left-2.5 right-2.5 h-[2.5px] bg-[#2563EB] dark:bg-[#3B82F6] rounded-t-full"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  );
                }

                return (
                  <div
                    key={category.id}
                    className="relative h-full flex items-center"
                    onMouseEnter={() => {
                      cancelScheduledClose();
                      if (openCategory !== category.id) {
                        openedViaRef.current = 'hover';
                      }
                      setOpenCategory(category.id);
                    }}
                    onMouseLeave={scheduleClose}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        cancelScheduledClose();
                        if (openCategory === category.id && openedViaRef.current === 'click') {
                          setOpenCategory(null);
                          openedViaRef.current = null;
                        } else {
                          openedViaRef.current = 'click';
                          setOpenCategory(category.id);
                        }
                      }}
                      aria-expanded={isOpen}
                      aria-haspopup="menu"
                      className={`h-9 px-2.5 xl:px-3 inline-flex items-center gap-1 text-sm font-semibold whitespace-nowrap shrink-0 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                        isOpen
                          ? 'bg-[#F1F5F9] dark:bg-[#1E293B] text-[#0F172A] dark:text-[#F8FAFC]'
                          : isActiveCategory
                          ? 'text-[#2563EB] dark:text-[#60A5FA] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60'
                          : 'text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]/60'
                      }`}
                    >
                      <span>{category.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isOpen
                            ? 'rotate-180 text-[#0F172A] dark:text-[#F8FAFC]'
                            : 'text-[#64748B] dark:text-[#94A3B8]'
                        }`}
                      />
                    </button>
                    {isActiveCategory && !isOpen && (
                      <span
                        className="absolute bottom-0 left-2.5 right-2.5 h-[2.5px] bg-[#2563EB] dark:bg-[#3B82F6] rounded-t-full"
                        aria-hidden="true"
                      />
                    )}

                    {/* Attached Dropdown Panel */}
                    {isOpen && (
                      <div
                        role="menu"
                        aria-label={`${category.label} tools`}
                        data-testid={`nav-dropdown-${category.id}`}
                        className={`absolute top-[calc(100%-1px)] bg-white dark:bg-[#111827] border border-[#E2E8F0] dark:border-[#243247] shadow-xl dark:shadow-black/50 z-50 overflow-hidden ${
                          isTwoCol
                            ? 'w-[440px] max-w-[calc(100vw-32px)] right-0 lg:left-0 lg:right-auto rounded-b-xl rounded-tl-xl lg:rounded-tl-none lg:rounded-tr-xl'
                            : 'w-[224px] left-0 rounded-b-xl rounded-tr-xl'
                        }`}
                      >
                        <div
                          className={
                            isTwoCol
                              ? 'grid grid-cols-2 divide-x divide-[#F1F5F9] dark:divide-[#1E293B] py-2'
                              : 'py-2'
                          }
                        >
                          {category.columns.map((column, colIdx) => (
                            <div key={colIdx} className="px-2">
                              {column.heading && (
                                <div className="px-3 pt-1.5 pb-2 text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC] tracking-tight border-b border-[#F1F5F9] dark:border-[#1E293B] mb-1">
                                  {column.heading}
                                </div>
                              )}
                              <div className="flex flex-col gap-0.5">
                                {column.items.map((item) => {
                                  const isCurrent = activePreset.id === item.id;
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      role="menuitem"
                                      onClick={() => handleSelectItem(item)}
                                      className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                                        isCurrent
                                          ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA] font-semibold'
                                          : 'text-[#334155] dark:text-[#CBD5E1] font-medium hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-[#F8FAFC]'
                                      }`}
                                    >
                                      {item.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Right: Browser Privacy Badge, Install App, Theme Toggle & Mobile Drawer Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden 2xl:inline-flex items-center px-3 py-1 rounded-full bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] border border-transparent dark:border-[#166534]/50 text-xs font-semibold whitespace-nowrap shrink-0">
              100% Browser-Based • Private
            </div>

            <PWAInstallButton variant="header" />

            <button
              type="button"
              data-testid="theme-toggle"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="w-9 h-9 rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#FDE68A] hover:text-[#0F172A] dark:hover:text-white hover:border-[#CBD5E1] dark:hover:border-[#475569] flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg border border-[#E2E8F0] dark:border-[#243247] bg-[#F8FAFC] dark:bg-[#1E293B] text-[#475569] dark:text-[#CBD5E1] hover:text-[#0F172A] dark:hover:text-white transition-colors shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Tablet & Mobile Collapsible Category Menu */}
        {mobileMenuOpen && (
          <nav
            aria-label="Mobile navigation tools"
            className="lg:hidden bg-white dark:bg-[#0F172A] border-b border-[#E2E8F0] dark:border-[#1E293B] px-4 py-3 shadow-lg max-h-[calc(100vh-64px)] overflow-y-auto"
          >
            <div className="divide-y divide-[#F1F5F9] dark:divide-[#1E293B]">
              {NAV_MENUS.map((category) => {
                if (category.directPreset) {
                  const targetPreset = category.directPreset;
                  const isCurrent = activePreset.id === targetPreset.id;
                  return (
                    <div key={category.id} className="py-1.5">
                      <button
                        type="button"
                        onClick={() => handleSelectItem(targetPreset)}
                        className={`w-full py-2 px-2 flex items-center justify-between text-sm font-bold rounded-lg transition-colors ${
                          isCurrent
                            ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                            : 'text-[#0F172A] dark:text-[#F8FAFC] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]'
                        }`}
                      >
                        <span>{targetPreset.label}</span>
                        <ChevronRight className="w-4 h-4 text-[#64748B] dark:text-[#94A3B8]" />
                      </button>
                    </div>
                  );
                }

                const expanded = mobileExpandedCategory === category.id;
                return (
                  <div key={category.id} className="py-1.5">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={() =>
                        setMobileExpandedCategory(expanded ? null : category.id)
                      }
                      className="w-full py-2 px-2 flex items-center justify-between text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC] rounded-lg hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B]"
                    >
                      <span>{category.label}</span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] dark:text-[#94A3B8] transition-transform duration-150 ${
                          expanded ? 'rotate-180 text-[#2563EB] dark:text-[#60A5FA]' : ''
                        }`}
                      />
                    </button>
                    {expanded && (
                      <div className="mt-1 pl-2 space-y-2 pb-1">
                        {category.columns.map((col, idx) => (
                          <div key={idx}>
                            {col.heading && (
                              <p className="px-2 py-1 text-[11px] font-bold text-[#64748B] dark:text-[#94A3B8]">
                                {col.heading}
                              </p>
                            )}
                            <div className="grid grid-cols-2 gap-1">
                              {col.items.map((item) => {
                                const isCurrent = activePreset.id === item.id;
                                return (
                                  <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleSelectItem(item)}
                                    className={`px-2.5 py-2 rounded-lg text-xs font-semibold text-left truncate transition-colors ${
                                      isCurrent
                                        ? 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[#2563EB] dark:text-[#60A5FA]'
                                        : 'text-[#475569] dark:text-[#CBD5E1] hover:bg-[#F8FAFC] dark:hover:bg-[#1E293B] hover:text-[#0F172A] dark:hover:text-white'
                                    }`}
                                  >
                                    {item.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-3 pt-3 border-t border-[#E2E8F0] dark:border-[#1E293B] flex flex-col gap-2.5">
              <PWAInstallButton variant="mobile-menu" />
              <span className="inline-flex items-center self-start px-3 py-1 rounded-full bg-[#DCFCE7] dark:bg-[#052E16] text-[#166534] dark:text-[#86EFAC] text-xs font-semibold">
                100% Browser-Based • Private
              </span>
            </div>
          </nav>
        )}
      </header>

      {/* Subtle Breadcrumb Bar matching reference screenshot when a sub-tool is active */}
      {showBreadcrumb && activePreset.id !== 'image-resizer' && (
        <div
          aria-label="Breadcrumb"
          data-testid="tool-breadcrumb"
          className="bg-[#F8FAFC] dark:bg-[#0B1120] border-b border-[#E2E8F0]/70 dark:border-[#1E293B] print:hidden"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-1.5 text-xs text-[#64748B] dark:text-[#94A3B8]">
            <button
              type="button"
              onClick={onLogoClick}
              className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors font-medium"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8] dark:text-[#475569]" aria-hidden="true" />
            <span className="font-semibold text-[#0F172A] dark:text-[#F1F5F9]">{activePreset.label}</span>
          </div>
        </div>
      )}
    </>
  );
}
