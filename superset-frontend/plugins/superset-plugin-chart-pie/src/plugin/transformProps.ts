import { ChartProps, getValueFormatter } from '@superset-ui/core';

export default function transformProps(chartProps: ChartProps) {
  const {
    width,
    height,
    formData,
    queriesData,
    datasource,
    rawFormData,

    // datasource: { currencyFormats = {}, columnFormats = {} },
  } = chartProps;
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
    metric = 'value',
  } = formData;
  const { data = [] } = queriesData[0];
  // const percentFormatter = getNumberFormatter(NumberFormats.PERCENT_2_POINT);
  const minShowLabelAngle = (showLabelsThreshold || 0) * 3.6;
  // const refs: Refs = {};

  const numberFormatter = getValueFormatter(
    metric,
    currencyFormats,
    columnFormats,
    yAxisFormat,
    currencyFormat,
  );

  // console.log('ssss',formData?.currentQuarter,formData?.withoutQuarter)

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
    showLabels: showLabels,
    dataLabelsVerticalAlign: formData?.dataLabelsVerticalAlign,
    finalYear: formData?.finalYear,
    showChartFilter: formData?.showChartFilter,
    drillDownUpto: formData?.drillDownUpto,
    showDrilldownHeader: formData?.showDrilldownHeader,
    rawFormData,
    combinedColumn:
      formData?.combinedColumn !== 'None'
        ? formData?.combinedColumn
        : undefined,
  };
}
