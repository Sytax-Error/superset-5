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
import {
  ChartProps,
  TimeseriesDataRecord,
  getValueFormatter,
} from '@superset-ui/core';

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
    colorPicker,
    showValues,
    showValuesformate,
    showYaxislabels,
    showYaxisgrid,
  } = formData;
  let errorMSG;

  if (formData?.cols?.length > 1) {
    errorMSG = 'Please select single value for "COLUMNS" ';
    queriesData[0].data = [];
  }
  if (formData?.metrics?.length > 1) {
    errorMSG = 'Please select single value for "METRICS" ';
    queriesData[0].data = [];
  }
  const data = queriesData[0].data as TimeseriesDataRecord[];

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
    numberFormatter,
    errorMSG,
    columns: formData?.cols,
    metrics: formData?.metrics,
    custommetrics: datasource?.metrics,
    formData,
    showFinyear: formData?.showFinyear,
    showTotalValue: formData?.showTotalValue,
    colorScheme,
    showIndicator: formData?.showIndicator,
    showMixedChart: formData?.showMixedChart,
    showChart: formData?.showChart,
    colorPicker,
    show_values: showValues,
    show_valuesformate: showValuesformate,
    show_labels: formData?.showLabels,
    show_yaxislabels: showYaxislabels,
    show_yaxisgrid: showYaxisgrid,
    showOrignalValue: formData?.showOrignalValue,
    dataLabelsVerticalAlign: formData?.dataLabelsVerticalAlign,
    yearRangeSelector: formData?.yearRangeSelector,
    selectCatagory: formData?.selectCatagory,
  };
}
