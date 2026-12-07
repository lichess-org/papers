'use client';

import { useEffect } from 'react';

import Footer from '~/components/Footer';
import Header from '~/components/Header';
import ResearchOverviewGraphic from '~/components/ResearchOverviewGraphic';
import { CONTENT_WRAPPER_CLASSES } from '~/lib/style';
import { applyTheme } from '~/lib/theme';
import { tw } from '~/lib/utils';

type PaperLibraryProps = {
  dataUrl: string;
};

export default function StatisticsScene({ dataUrl }: PaperLibraryProps) {
  useEffect(() => {
    const root = document.documentElement;
    const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');

    function syncSystemTheme(event: MediaQueryList | MediaQueryListEvent = colorScheme) {
      if ((root.dataset.themeMode ?? 'automatic') !== 'automatic') {
        return;
      }

      applyTheme('automatic', event.matches);
    }

    syncSystemTheme();
    colorScheme.addEventListener('change', syncSystemTheme);
    return () => colorScheme.removeEventListener('change', syncSystemTheme);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className={tw('flex-1', CONTENT_WRAPPER_CLASSES)}>
        <section
          className={tw(
            'border-rule relative isolate flex min-h-60 items-center justify-start gap-8 overflow-hidden border-b py-6',
            'max-lg:min-h-[230px]',
            'max-sm:min-h-0 max-sm:flex-col max-sm:items-start'
          )}
          aria-labelledby="page-title">
          <div className="min-w-0 flex-1 max-sm:w-full">
            <h1
              id="page-title"
              className={tw(
                'font-slab m-0 text-[clamp(40px,5vw,65px)] leading-[1.04] font-semibold tracking-tight text-balance',
                'max-sm:text-[clamp(38px,11vw,52px)]'
              )}>
              Lichess Bibliography
            </h1>
            <p className="text-muted mt-4 mb-0 leading-[1.6] max-sm:mt-3 max-sm:text-sm">
              Publications that study Lichess, use Lichess data, or otherwise use or mention Lichess in a meaningful
              way.
            </p>
          </div>
          <ResearchOverviewGraphic className="w-[30%] max-w-[340px] min-w-[250px] max-lg:min-w-[220px] max-sm:hidden max-sm:w-[52%]" />
        </section>
        <section id="papers" className="scroll-mt-6 pt-2.5 pb-12" aria-labelledby="papers-title" />
      </main>
      <Footer />
    </div>
  );
}
