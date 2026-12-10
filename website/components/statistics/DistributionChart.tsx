'use client';

import { BarSeries } from '@visx/xychart';
import { useId } from 'react';

import { type StatisticDatum } from '~/lib/statistics';

import ChartFrame from './ChartFrame';

type Props = {
  title: string;
  description: string;
  data: StatisticDatum[];
  horizontal?: boolean;
  tooltipValueSuffix?: string;
  hideMaximumTick?: boolean;
};

export default function DistributionChart({
  title,
  description,
  data,
  horizontal = false,
  tooltipValueSuffix,
  hideMaximumTick,
}: Props) {
  const gradientId = `distribution-bar-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  if (!data.length) {
    return null;
  }

  const seriesData = horizontal ? [...data].sort((first, second) => first.value - second.value) : data;

  return (
    <ChartFrame
      title={title}
      description={description}
      data={data}
      horizontal={horizontal}
      tooltipValueSuffix={tooltipValueSuffix}
      hideMaximumTick={hideMaximumTick}>
      <defs>
        <linearGradient id={gradientId} x1="0%" y1={horizontal ? '0%' : '100%'} x2={horizontal ? '100%' : '0%'} y2="0%">
          <stop offset="0%" stopColor="var(--pencil)" stopOpacity={0.75} />
          <stop offset="100%" stopColor="var(--pencil)" stopOpacity={1} />
        </linearGradient>
      </defs>
      <BarSeries
        dataKey={title}
        data={seriesData}
        xAccessor={datum => (horizontal ? datum.value : datum.label)}
        yAccessor={datum => (horizontal ? datum.label : datum.value)}
        barPadding={0.22}
        colorAccessor={() => `url(#${gradientId})`}
      />
    </ChartFrame>
  );
}
