import { CircleHalfIcon, GithubLogoIcon, MoonIcon, SunIcon } from '@phosphor-icons/react/ssr';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { CONTENT_WRAPPER_CLASSES, FOCUS_ACTIVE_CLASSES, LINK_HOVER_CLASSES } from '~/lib/style';
import { toggleTheme } from '~/lib/theme';
import { tw } from '~/lib/utils';

import LichessLogo from './LichessLogo';

export default function Header() {
  const pathname = usePathname();

  return (
    <header
      id="top"
      className={tw(
        'border-rule flex h-18 items-center justify-between border-b',
        'max-sm:h-21',
        CONTENT_WRAPPER_CLASSES
      )}>
      <div className="flex items-center gap-8 max-sm:flex-col max-sm:items-start max-sm:gap-3">
        <a
          className={tw(
            'text-ink inline-flex items-center gap-2.5 rounded-sm text-2xl font-medium tracking-tight',
            'max-sm:text-xl',
            LINK_HOVER_CLASSES,
            'focus-visible:outline-offset-4'
          )}
          href="https://lichess.org"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Lichess Bibliography">
          <LichessLogo className="h-8 max-sm:h-6" />
          <span>
            lichess<span className="text-muted">.org</span>
          </span>
        </a>
        <div className="flex items-center gap-8 max-sm:gap-6">
          <Link
            href="/"
            aria-current={pathname === '/' ? 'page' : undefined}
            className={tw('text-lg font-medium max-sm:text-sm', pathname === '/' && 'text-pencil', LINK_HOVER_CLASSES)}>
            Papers
          </Link>
          <Link
            href="/statistics"
            aria-current={pathname === '/statistics' ? 'page' : undefined}
            className={tw(
              'text-lg font-medium max-sm:text-sm',
              pathname === '/statistics' && 'text-pencil',
              LINK_HOVER_CLASSES
            )}>
            Statistics
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Cycle color theme"
          onClick={toggleTheme}
          className={tw(
            'text-muted inline-flex size-10 cursor-pointer items-center justify-center rounded-sm border-0 bg-transparent p-0',
            'hover:text-pencil',
            FOCUS_ACTIVE_CLASSES
          )}>
          <CircleHalfIcon size={20} className="theme-toggle-icon theme-toggle-icon-automatic" aria-hidden="true" />
          <SunIcon size={20} className="theme-toggle-icon theme-toggle-icon-light" aria-hidden="true" />
          <MoonIcon size={20} className="theme-toggle-icon theme-toggle-icon-dark" aria-hidden="true" />
        </button>
        <a
          href="https://github.com/lichess-org/papers"
          target="_blank"
          rel="noopener noreferrer"
          className={tw(
            'text-muted inline-flex h-10 items-center gap-1.5 rounded-sm text-sm',
            'max-sm:text-xs',
            'hover:text-pencil',
            FOCUS_ACTIVE_CLASSES
          )}>
          <GithubLogoIcon size={20} />
          GitHub
        </a>
      </div>
    </header>
  );
}
