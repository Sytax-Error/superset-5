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
  QueryFormData,
  supersetTheme,
  TimeseriesDataRecord,
  DataRecordFilters,
  SetDataMaskHook,
  TimeGranularity,
} from '@superset-ui/core';

export interface SupersetPluginChartsEditorStylesProps {
  height: number;
  width: number;
  headerFontSize: keyof typeof supersetTheme.typography.sizes;
  boldText: boolean;
}

interface SupersetPluginChartsEditorCustomizeProps {
  headerText: string;
}

export type SupersetPluginChartsEditorQueryFormData = QueryFormData &
  SupersetPluginChartsEditorStylesProps &
  SupersetPluginChartsEditorCustomizeProps;

export type SupersetPluginChartsEditorProps =
  SupersetPluginChartsEditorStylesProps &
    SupersetPluginChartsEditorCustomizeProps & {
      numberFormatter: any;
      data: TimeseriesDataRecord[];
      columns: any;
      show_values: boolean;
      subheader1: string;
      subheader2: string;
      subheader3: string;
      subheaderFontSize: number;
      backgroundColorScheme: any;
      headerColorScheme: any;
      bold: boolean;
      italic: boolean;
      legendOptions: string;
      underLine: boolean;
      chartOption: any;
      fontSize: any;
      colorScheme: any;
      xAxisLabel: string;
      xAxisTitle: any;
      xAxisLabelRotation: any;
      pieChart3D: any;
      donutInnerRadius: any;
      showValue: any;
      formData: any;
      showChartFilter: any;
      currentQuarter: any;
      containerColorScheme: any;
      dropdownColorScheme: any;
      ddTextColor: any;
      ddHeaderFontSize: any;
      ddColumnWidth: any;
      ddMetricsWidth: any;
      chartColorScheme: any;
      ddOptionText: any;
      dropdownBgScheme: any;
      ddOptionFont: any;
      queriesData: any;
      showAnimation: any;
      setDataMask: SetDataMaskHook;
      filters?: DataRecordFilters;
      timeGrain?: TimeGranularity;
    };
