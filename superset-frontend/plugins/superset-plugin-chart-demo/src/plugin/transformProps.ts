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
  const { width, height, formData, queriesData } = chartProps;
  const { boldText, headerFontSize, headerText } = formData;
  const data = queriesData[0].data as TimeseriesDataRecord[];

  // console.log('formData via TransformProps.ts', formData);

  const {
    datasource: { currencyFormats = {}, columnFormats = {} },
  } = chartProps;
  const {
    yAxisFormat,
    currencyFormat,
    showValues,
    subheader1 = '',
    subheader3 = '',
    subheader2 = '',
    metric = 'value',
  } = formData;

  const numberFormatter = getValueFormatter(
    metric,
    currencyFormats,
    columnFormats,
    yAxisFormat,
    currencyFormat,
  );
  // console.log("data values 111",formData.cols);
  const formattedSubheader1 = subheader1;
  const formattedSubheader2 = subheader2;

  const formattedSubheader3 = subheader3;

  return {
    width,
    height,
    data,
    // and now your control data, manipulated as needed, and passed through as props!
    boldText,
    headerFontSize,
    headerText,
    numberFormatter,
    columns: formData?.cols,
    show_values: showValues,
    subheader1: formattedSubheader1,
    subheader2: formattedSubheader2,
    subheader3: formattedSubheader3,
  };
}
