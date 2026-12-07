import StatisticsScene from '~/scenes/StatisticsScene';

export default function StatisticsPage() {
  const dataUrl = process.env.NODE_ENV === 'production' ? './data.json' : '/data.json';

  return <StatisticsScene dataUrl={dataUrl} />;
}
