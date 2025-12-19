import { ChartProps, getValueFormatter } from '@superset-ui/core';

export default function transformProps(chartProps: ChartProps) {
  const { width, height, formData, queriesData, datasource } = chartProps;
  const { columnFormats = {}, currencyFormats = {} } = datasource;

  const {
    boldText,
    headerFontSize,
    headerText,
    colorScheme,
    yAxisFormat,
    currencyFormat,
    metric = 'value',
  } = formData;
  const { data = [] } = queriesData[0];

  const numberFormatter = getValueFormatter(
    metric,
    currencyFormats,
    columnFormats,
    yAxisFormat,
    currencyFormat,
  );

  return {
    width,
    height,
    data,
    boldText,
    headerFontSize,
    headerText,
    columns: formData?.cols,
    metrics: formData?.metrics,
    saveMetrics: datasource?.metrics,
    formData,
    colorScheme,
    numberFormatter,
    currentQuarter: formData?.currentQuarter,
    show_values: formData?.showValues,
    dataLabelsVerticalAlign: formData?.dataLabelsVerticalAlign,
    finalYear: formData?.finalYear,
    showChartFilter: formData?.showChartFilter,
    drillDownUpto: formData?.drillDownUpto,
    showDrilldownHeader: formData?.showDrilldownHeader,
    rawFormData: chartProps?.rawFormData,
    combinedColumn:
      formData?.combinedColumn !== 'None'
        ? formData?.combinedColumn
        : undefined,
    showXAxisLabels: formData?.showXAxisLabels,
    showYaxisGrid: formData?.showYaxisGrid,
    showYaxisLabels: formData?.showYaxisLabels,
  };
}
