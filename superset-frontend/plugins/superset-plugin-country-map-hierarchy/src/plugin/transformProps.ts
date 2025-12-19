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
    colorScheme,
    linearColorScheme,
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

  // console.log('formData via TransformProps.ts', formData);

  return {
    width,
    height,
    data,
    // and now your control data, manipulated as needed, and passed through as props!
    columns: formData?.cols,
    metrics: formData?.metrics,
    formData,
    colorScheme,
    linearColorScheme,
    numberFormatter,
    currentQuarter: formData?.currentQuarter,
    showChartFilter: formData?.showChartFilter,
    mapOptions: formData?.mapOptions,
    showValue: formData?.showValues,
    rawFormData: chartProps?.rawFormData,
  };
}
