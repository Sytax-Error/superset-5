import {
  ChartProps,
  TimeseriesDataRecord,
  getValueFormatter,
  extractTimegrain,
  QueryFormData,
} from '@superset-ui/core';

export default function transformProps(chartProps: ChartProps) {
  const {
    width,
    height,
    formData,
    queriesData,
    datasource,
    filterState,
    hooks: { onAddFilter: onChangeFilter, setDataMask = () => {} },
  } = chartProps;
  const {
    headerText,
    currencyFormat,
    metric = 'value',
    yAxisFormat,
  } = formData;
  const timeGrain = extractTimegrain(chartProps?.rawFormData as QueryFormData);

  const data = queriesData[0].data as TimeseriesDataRecord[];
  const { columnFormats = {}, currencyFormats = {} } = datasource;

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
    columns: formData?.cols,
    fontSize: formData?.fontSize,
    headerText,
    numberFormatter,
    backgroundColorScheme: formData?.backgroundColorScheme,
    headerColorScheme: formData?.headerColorScheme,
    bold: formData?.bold,
    italic: formData?.italic,
    legendOptions: formData?.legendOptions,
    underLine: formData?.underLine,
    chartOption: formData?.chartOption,
    colorScheme: formData?.colorScheme,
    xAxisLabel: formData?.xAxisLabel,
    xAxisTitle: formData?.xAxisTitle,
    xAxisLabelRotation: formData?.xAxisLabelRotation,
    pieChart3D: formData?.pieChart3D,
    donutInnerRadius: formData?.donutInnerRadius,
    showValue: formData?.showValue,
    formData,
    showChartFilter: formData?.showChartFilter,
    currentQuarter: formData?.currentQuarter,
    metrics: formData?.metrics,
    containerColorScheme: formData?.containerColorScheme,
    ddTextColor: formData?.ddTextColor,
    dropdownColorScheme: formData?.dropdownColorScheme,
    ddHeaderFontSize: formData?.ddHeaderFontSize,
    ddColumnWidth: formData?.ddColumnWidth,
    ddMetricsWidth: formData?.ddMetricsWidth,
    chartColorScheme: formData?.chartColorScheme,
    dropdownBgScheme: formData?.dropdownBgScheme,
    ddOptionText: formData?.ddOptionText,
    ddOptionFont: formData?.ddOptionFont,
    extraFormData: formData?.extraFormData?.filters,
    queriesData: chartProps?.rawFormData,
    setDataMask,
    onChangeFilter,
    filters: filterState?.filters,
    timeGrain,
  };
}
