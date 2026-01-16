import { ChartProps, getValueFormatter } from '@superset-ui/core';
import type { CallbackDataParams } from 'echarts/types/src/util/types';
import { parseParams } from '../../../plugin-chart-echarts/src/Pie/transformProps';
import { EchartsPieLabelType } from '../types';

export const convertInteger = (value: string | number) => {
  if (typeof value !== 'number') return parseInt(value, 10) || 0;
  return value;
};
export default function transformProps(chartProps: ChartProps) {
  const { width, height, formData, queriesData, datasource, rawFormData } =
    chartProps;
  const { columnFormats = {}, currencyFormats = {} } = datasource;

  const {
    boldText,
    headerFontSize,
    headerText,
    colorScheme,
    yAxisFormat,
    labelType,
    outerRadius,
    showLabels,
    labelTemplate,
    donut,
    innerRadius,
    showLabelsThreshold,
    labelsOutside,
    currencyFormat,
    showValues,
    showLegend,
    legendOrientation,
    legendMargin,
    roseType,
    column_config: columnConfig = {},
    labelLine,
    numberFormat,
    metric = 'value',
  } = formData;
  const { data = [] } = queriesData[0];
  const minShowLabelAngle = (showLabelsThreshold || 0) * 3.6;

  const numberFormatter = getValueFormatter(
    metric,
    currencyFormats,
    columnFormats,
    numberFormat,
    currencyFormat,
    yAxisFormat,
  );

  const getLabelValue = (params: CallbackDataParams) => {
    const [name, formattedValue, formattedPercent] = parseParams({
      params,
      numberFormatter,
    }); // const percentFormatter = getNumberFormatter(NumberFormats.PERCENT_2_POINT);
    switch (labelType) {
      case EchartsPieLabelType.Key:
        return name;
      case EchartsPieLabelType.Value:
        return formattedValue;
      case EchartsPieLabelType.Percent:
        return formattedPercent;
      case EchartsPieLabelType.KeyValue:
        return `${name}: ${formattedValue}`;
      case EchartsPieLabelType.KeyValuePercent:
        return `${name}: ${formattedValue} (${formattedPercent})`;
      case EchartsPieLabelType.KeyPercent:
        return `${name}: ${formattedPercent}`;
      case EchartsPieLabelType.ValuePercent:
        return `${formattedValue} (${formattedPercent})`;
      default:
        return name;
    }
  };

  return {
    width,
    height,
    columnConfig,
    data,
    boldText,
    headerFontSize,
    headerText,
    columns: formData?.cols,
    metrics: formData?.metrics,
    saveMetrics: datasource?.metrics,
    formData,
    colorScheme,
    outerRadius,
    // refs,
    donut,
    showLegend,
    legendOrientation,
    legendMargin,
    innerRadius,
    minShowLabelAngle,
    numberFormatter,
    labelType,
    labelLine,
    roseType,
    labelsOutside,
    labelTemplate,
    currentQuarter: formData?.currentQuarter,
    withoutQuarter: formData?.withoutQuarter,
    show_values: showValues,
    showLabels,
    dataLabelsVerticalAlign: formData?.dataLabelsVerticalAlign,
    finalYear: formData?.finalYear,
    showChartFilter: formData?.showChartFilter,
    drillDownUpto: formData?.drillDownUpto,
    showHeader: formData?.showHeader,
    showDrilldownHeader: formData?.showDrilldownHeader,
    rawFormData,
    combinedColumn:
      formData?.combinedColumn !== 'None'
        ? formData?.combinedColumn
        : undefined,
    getLabelValue,
  };
}
