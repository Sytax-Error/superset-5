/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */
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

  const firstQuery = queriesData?.[0];

  const columns =
    Array.isArray(formData?.cols) && formData.cols.length > 0
      ? formData.cols
      : 'data' in firstQuery && Array.isArray(firstQuery.data)
        ? Object.keys(firstQuery.data[0] ?? {})
        : [];

  const databaseName = (datasource as any)?.database?.name;
  return {
    width,
    height,
    data,
    boldText,
    headerFontSize,
    headerText,
    columns,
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
    hideDrilldownHeader: formData?.hideDrilldownHeader,
    x_axis_sort_series_ascending: formData?.x_axis_sort_series_ascending,
    x_axis_sort_series: formData?.x_axis_sort_series,
    xAxisLabelRotation: formData?.xAxisLabelRotation,
    xAxisSortAsc: formData?.xAxisSortAsc,
    xAxisSort: formData?.xAxisSort,
    // legendOrientation: formData?.legendOrientation,
    showLegend: formData?.showLegend,
    legendType: formData?.legendType,
    legendMargin: formData?.legendMargin,
    showSingleColor: formData?.showSingleColor,
    orientation: formData?.orientation,
    resetYAxisFormatter: formData?.disableCustomizeColums,
    loaderLabel: databaseName,
  };
}
