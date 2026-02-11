/* eslint-disable import/no-extraneous-dependencies */
// eslint-disable-next-line no-restricted-syntax
import React, { memo, ReactNode } from 'react';
import {
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const BAR_MAX_WIDTH = 20;

interface MemoizedBarChartProps {
  data: any[]; // or a proper data type if you have one
  margin?: { top?: number; right?: number; bottom?: number; left?: number };
  axisLabel: string;
  isLabelVertical: boolean;
  barThickness?: number;
  onBarClick?: (data: any) => void;
  metricBars?: ReactNode;
  CustomTooltip: React.ComponentType<any>;
  xAxisRotation: number;
  fontSize: number;
  axisCategoryColumn: string;
  numberFormatter: (value: number) => string;
  showXAxisLabels: boolean;
  showYaxisLabels: boolean;
  showYaxisGrid: boolean;
  combinedColumn?: any;
  barComponent?: (col: any, index: number) => ReactNode;
}

const MemoizedBarChart = ({
  data,
  margin,
  axisLabel,
  isLabelVertical,
  barThickness,
  onBarClick,
  metricBars,
  CustomTooltip,
  xAxisRotation,
  fontSize,
  axisCategoryColumn,
  numberFormatter,
  showXAxisLabels,
  showYaxisLabels,
  showYaxisGrid,
  combinedColumn,
  barComponent,
}: MemoizedBarChartProps) => (
  <ResponsiveContainer>
    <BarChart
      layout={axisLabel.toLowerCase() as 'horizontal' | 'vertical'}
      data={data}
      onClick={onBarClick}
      maxBarSize={BAR_MAX_WIDTH}
      barSize={barThickness}
      barCategoryGap={0}
      margin={margin}
    >
      {/* manage grid */}
      <CartesianGrid
        strokeDasharray="3 3"
        vertical={showYaxisGrid && isLabelVertical}
        horizontal={showYaxisGrid && !isLabelVertical}
      />

      <XAxis
        tick={showXAxisLabels && { fill: '#333', fontSize }}
        angle={-xAxisRotation}
        interval={
          xAxisRotation === 90 || xAxisRotation === 45 ? 0 : 'preserveStartEnd'
        } // show all labels
        textAnchor={xAxisRotation === 0 ? 'middle' : 'end'} // proper alignment
        tickMargin={12}
        minTickGap={0} // no extra gap
        allowDataOverflow // first/last bar fully visible
        padding={{ left: 0, right: 0 }}
        type={!isLabelVertical ? 'category' : 'number'}
        dataKey={!isLabelVertical ? axisCategoryColumn : undefined}
        domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.2)]}
        allowDecimals={false}
        tickFormatter={(value: number) =>
          isLabelVertical ? numberFormatter(value) : String(value)
        }
        tickCount={5}
        orientation={axisLabel === 'vertical' ? 'top' : 'bottom'}
      />
      <YAxis
        type={isLabelVertical ? 'category' : 'number'}
        dataKey={isLabelVertical ? axisCategoryColumn : undefined}
        width={
          axisLabel === 'horizontal'
            ? showYaxisLabels
              ? 20
              : 0
            : showYaxisLabels
              ? 100
              : 0
        }
        tickFormatter={(value: number) =>
          isLabelVertical ? String(value) : numberFormatter(value)
        }
        tick={showYaxisLabels && { fill: '#333', fontSize }}
        domain={[0, 'dataMax']}
        allowDecimals={false}
        tickCount={5}
      />
      <Tooltip content={<CustomTooltip />} cursor={false} />

      {metricBars}
      {combinedColumn && barComponent && barComponent(combinedColumn, 0)}
    </BarChart>
  </ResponsiveContainer>
);

export default memo(MemoizedBarChart);
