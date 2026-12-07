import { ArrowUpRightIcon } from '@phosphor-icons/react/ssr';

import LichessLogo from '~/components/LichessLogo';
import { CONTENT_WRAPPER_CLASSES, FOCUS_ACTIVE_CLASSES } from '~/lib/style';
import { tw } from '~/lib/utils';

export default function Footer() {
  return (
    <footer
      className={tw(
        'border-rule text-muted grid min-h-16 grid-cols-3 items-center justify-between gap-x-5 gap-y-2 border-t',
        'max-sm:grid-cols-1 max-sm:py-4 max-sm:text-center max-sm:text-[10px]',
        CONTENT_WRAPPER_CLASSES
      )}>
      <a
        href="#top"
        className={tw(
          'text-ink font-slab rounded-sm text-left text-sm font-bold max-sm:text-center',
          FOCUS_ACTIVE_CLASSES
        )}>
        Lichess Bibliography
      </a>
      <LichessLogo className="mx-auto size-7 opacity-40 max-sm:order-3 max-sm:mt-2" />
      <a
        href="https://github.com/lichess-org/papers/blob/main/CONTRIBUTING.md"
        target="_blank"
        rel="noopener noreferrer"
        className={tw(
          'group inline-flex items-center justify-end gap-0.5 rounded-sm text-xs',
          'hover:text-pencil',
          FOCUS_ACTIVE_CLASSES
        )}>
        If we missed your work, feel free to open an issue or submit a PR.
        <ArrowUpRightIcon size={13} className="text-muted/80 group-hover:text-pencil/80 shrink-0 max-sm:hidden" />
      </a>
    </footer>
  );
}
