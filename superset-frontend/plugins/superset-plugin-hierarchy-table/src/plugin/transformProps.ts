import { ChartProps, getValueFormatter } from '@superset-ui/core';

export default function transformProps(chartProps: ChartProps) {
  const {
    width,
    height,
    formData,
    queriesData,
    datasource: { currencyFormats = {}, columnFormats = {} },
  } = chartProps;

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

  console.log('form data: ', formData?.drillDownEnable);

  return {
    width,
    height,
    data,
    boldText,
    headerFontSize,
    headerText,
    columns: formData?.cols,
    metrics: formData?.metrics,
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
    showPagination: formData?.showPagination,
    colorScaleType: formData?.colorScaleType,
    drillDownEnable: formData?.drillDownEnable,
  };
}
