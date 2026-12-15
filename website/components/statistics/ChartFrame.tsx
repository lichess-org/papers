'use client';

import { ParentSize } from '@visx/responsive';
import { Axis, buildChartTheme, Grid, Tooltip, XYChart } from '@visx/xychart';
import { type PropsWithChildren } from 'react';

import { type StatisticDatum } from '~/lib/statistics';

type Props = PropsWithChildren<{
  title: string;
  description: string;
  data: StatisticDatum[];
  horizontal?: boolean;
  tooltipValueSuffix?: string;
  hideMaximumTick?: boolean;
}>;

const chartTheme = buildChartTheme({
  backgroundColor: 'var(--paper-raised)',
  colors: ['var(--pencil)'],
  gridColor: 'var(--rule)',
  gridColorDark: 'var(--rule)',
  svgLabelSmall: {
    fill: 'var(--ink)',
    fontFamily: 'var(--font-body)',
    fontSize: 12,
    fontWeight: 400,
  },
  svgLabelBig: {
    fill: 'var(--ink)',
    fontFamily: 'var(--font-body)',
    fontSize: 12,
  },
  tickLength: 0,
});

function axisLabelProps() {
  return {
    fill: 'var(--ink)',
    fontFamily: 'var(--font-body)',
    fontSize: 12,
    fontWeight: 400,
  };
}

function truncateLabel(value: string, maxLength: number) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}

function formatCountTick(value: number | { valueOf(): number } | undefined) {
  return String(Math.round(Number(value)));
}

function getCountTickValues(maximum: number) {
  if (maximum === 0) {
    return [];
  }

  const roughStep = maximum / 4;
  const magnitude = 10 ** Math.floor(Math.log10(roughStep));
  const normalizedStep = roughStep / magnitude;
  const stepFactor = normalizedStep <= 1 ? 1 : normalizedStep <= 2 ? 2 : normalizedStep <= 5 ? 5 : 10;
  const step = Math.max(1, stepFactor * magnitude);
  const tickValues = [0];
  for (let value = step; value <= maximum; value += step) {
    tickValues.push(value);
  }

  const lastTick = tickValues[tickValues.length - 1];
  if (maximum - lastTick >= step / 2) {
    tickValues.push(maximum);
  }

  return tickValues;
}

export default function ChartFrame({
  title,
  description,
  data,
  horizontal = false,
  tooltipValueSuffix = '',
  hideMaximumTick = false,
  children,
}: Props) {
  const height = horizontal ? Math.max(300, data.length * 31 + 48) : 292;
  const chartLabel = `${title}. ${data.map(point => `${point.label}: ${point.value}`).join('; ')}`;
  const maximumValue = data.reduce((result, point) => Math.max(result, point.value), 0);
  const countTickValues = getCountTickValues(maximumValue).filter(value => !hideMaximumTick || value !== maximumValue);

  return (
    <figure className="m-0 min-w-0 pt-6">
      <figcaption className="mb-4">
        <h3 className="font-slab m-0 text-lg font-semibold">{title}</h3>
        <p className="text-muted mb-0 text-sm">{description}</p>
      </figcaption>
      <div className="h-[292px] w-full" style={{ height }} role="img" aria-label={chartLabel}>
        <ParentSize debounceTime={80}>
          {({ width }) => {
            if (width <= 0) {
              return null;
            }

            const labelMargin = Math.min(300, Math.max(160, width * 0.36));
            const maxLabelLength = Math.floor((labelMargin - 32) / 7);

            return (
              <XYChart
                width={width}
                height={height}
                horizontal={horizontal}
                margin={
                  horizontal
                    ? { top: 8, right: 12, bottom: 30, left: labelMargin }
                    : { top: 8, right: 12, bottom: 34, left: 42 }
                }
                theme={chartTheme}
                xScale={
                  horizontal
                    ? { type: 'linear', domain: [0, Math.max(1, maximumValue * 1.05)], zero: true }
                    : { type: 'band', paddingInner: 0.3 }
                }
                yScale={horizontal ? { type: 'band', paddingInner: 0.28 } : { type: 'linear', zero: true, nice: true }}
                accessibilityLabel={chartLabel}>
                {horizontal ? (
                  <>
                    <Grid columns numTicks={4} />
                    <Axis
                      orientation="bottom"
                      tickValues={countTickValues}
                      tickFormat={formatCountTick}
                      tickLabelProps={axisLabelProps}
                      hideAxisLine
                      hideTicks
                    />
                    <Axis
                      orientation="left"
                      tickFormat={value => truncateLabel(String(value), maxLabelLength)}
                      tickLabelProps={() => ({
                        ...axisLabelProps(),
                        dx: '-1em',
                        style: { whiteSpace: 'nowrap' },
                      })}
                      hideAxisLine
                      hideTicks
                    />
                  </>
                ) : (
                  <>
                    <Grid rows numTicks={4} />
                    <Axis
                      orientation="left"
                      tickValues={countTickValues}
                      tickFormat={formatCountTick}
                      tickLabelProps={axisLabelProps}
                      hideAxisLine
                      hideTicks
                    />
                    <Axis orientation="bottom" tickLabelProps={axisLabelProps} hideAxisLine hideTicks />
                  </>
                )}
                {children}
                <Tooltip<StatisticDatum>
                  unstyled
                  applyPositionStyle
                  className="pointer-events-none shadow-lg"
                  showDatumGlyph
                  renderTooltip={({ tooltipData }) => {
                    const datum = tooltipData?.nearestDatum?.datum;
                    return datum ? (
                      <div className="border-rule bg-paper-raised text-ink flex flex-col gap-0.5 border px-2.5 py-1.5 text-xs">
                        <strong>{datum.label}</strong>
                        <span className="text-muted tabular-nums">
                          {datum.value}
                          {tooltipValueSuffix}
                        </span>
                      </div>
                    ) : null;
                  }}
                />
              </XYChart>
            );
          }}
        </ParentSize>
      </div>
    </figure>
  );
}
