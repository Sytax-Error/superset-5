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

  // console.log('formData via TransformProps.ts', chartProps);
  const { data = [] } = queriesData[0];

  return {
    width,
    height,
    data, // 🔥 prevent heavy payload
    // and now your control data, manipulated as needed, and passed through as props!
    boldText,
    headerFontSize,
    headerText,
    rawFormData: chartProps?.rawFormData,
    formData,
    columns: formData?.cols,
    metrics: formData?.metrics,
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
