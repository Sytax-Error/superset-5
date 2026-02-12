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

  const numberFormatter = getValueFormatter(
    metric,
    currencyFormats,
    columnFormats,
    yAxisFormat,
    currencyFormat,
  );

  const { data = [] } = queriesData[0];
  const { datasource } = chartProps;

  const databaseName = (datasource as any)?.database?.name;

  return {
    width,
    height,
    data,
    boldText,
    headerFontSize,
    headerText,
    rawFormData: chartProps?.rawFormData,
    formData,
    columns: formData?.cols,
    metrics: formData?.metrics,
    colorScheme,
    numberFormatter,
    show_values: formData?.showValues,
    dataLabelsVerticalAlign: formData?.dataLabelsVerticalAlign,
    finalYear: formData?.finalYear,
    drillDownUpto: formData?.drillDownUpto,
    showDrilldownHeader: formData?.showDrilldownHeader,
    showPagination: formData?.showPagination,
    colorScaleType: formData?.colorScaleType,
    loaderLabel: databaseName,
  };
}
