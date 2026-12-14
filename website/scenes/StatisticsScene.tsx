'use client';

import { useEffect, useState } from 'react';

import Footer from '~/components/Footer';
import Header from '~/components/Header';
import Hero from '~/components/Hero';
import DistributionChart from '~/components/statistics/DistributionChart';
import { calculateStatistics, type StatisticsSummary } from '~/lib/statistics';
import { CONTENT_WRAPPER_CLASSES } from '~/lib/style';
import { type RawPaper } from '~/lib/types';
import { tw } from '~/lib/utils';

type PaperLibraryProps = {
  dataUrl: string;
};

export default function StatisticsScene({ dataUrl }: PaperLibraryProps) {
  const [statistics, setStatistics] = useState<StatisticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function loadStatistics() {
      try {
        const response = await fetch(dataUrl, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`Paper data request failed with status ${response.status}`);
        }

        const rawPapers = (await response.json()) as RawPaper[];
        if (!Array.isArray(rawPapers)) {
          throw new Error('Paper data response was not a list');
        }

        setStatistics(calculateStatistics(rawPapers));
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error('Failed to load paper statistics', error);
          setLoadError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadStatistics();
    return () => controller.abort();
  }, [dataUrl]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className={tw('flex-1', CONTENT_WRAPPER_CLASSES)}>
        <Hero
          title="Bibliography Statistics"
          subtitle="A closer look at the publications in the Lichess bibliography papers set."
        />
        <section className="pb-12" aria-labelledby="collection-title">
          {isLoading ? (
            <p className="text-muted border-rule m-0 border-b py-6 text-sm" role="status">
              Loading statistics…
            </p>
          ) : loadError ? (
            <p className="text-muted border-rule m-0 border-b py-6 text-sm" role="alert">
              Statistics could not be loaded. Refresh the page to try again.
            </p>
          ) : statistics ? (
            <>
              <dl className="border-rule m-0 grid grid-cols-2 md:grid-cols-5 md:border-b">
                {[
                  ['Papers', statistics.paperCount],
                  ['Authors', statistics.authorCount],
                  ['Institutions', statistics.institutionCount],
                  ['With code', statistics.papersWithCode],
                  ['With datasets', statistics.papersWithDataset],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className={tw(
                      'border-rule min-w-0 border-r p-4',
                      'max-md:border-b max-md:nth-[2n]:border-r-0 max-md:nth-[2n-1]:border-r',
                      'md:first:pl-0 md:last:border-r-0'
                    )}>
                    <dt className="text-muted text-sm">{label}</dt>
                    <dd className="font-slab m-0 mt-1 text-2xl font-bold tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              {statistics.paperCount === 0 ? (
                <p className="text-muted mt-6 text-sm">There are no papers to summarize yet.</p>
              ) : (
                <section className="pt-3" aria-labelledby="charts-title">
                  <div className="grid grid-cols-1 gap-x-10 gap-y-8 lg:grid-cols-2">
                    <DistributionChart
                      title="Papers by year"
                      description="Publication dates represented in the current catalog."
                      data={statistics.papersByYear}
                      tooltipValueSuffix=" papers"
                    />
                    <DistributionChart
                      title="Publication types"
                      description="How records are classified in the bibliography."
                      data={statistics.publicationTypes}
                      horizontal
                      hideMaximumTick
                    />
                    <DistributionChart
                      title="Most prolific authors"
                      description="Authors appearing most often in the catalog."
                      data={statistics.topAuthors}
                      tooltipValueSuffix=" papers"
                      horizontal
                    />
                    <DistributionChart
                      title="Frequent keywords"
                      description="Most often used keywords for listed papers."
                      data={statistics.topKeywords}
                      tooltipValueSuffix=" papers"
                      horizontal
                    />
                    <DistributionChart
                      title="Leading affiliations"
                      description="Institutions and organizations most often listed."
                      data={statistics.topAffiliations}
                      tooltipValueSuffix=" papers"
                      horizontal
                    />
                  </div>
                </section>
              )}
            </>
          ) : null}
        </section>
      </main>
      <Footer />
    </div>
  );
}
