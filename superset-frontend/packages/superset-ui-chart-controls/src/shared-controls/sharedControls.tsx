/* eslint-disable no-unused-expressions */
/* eslint-disable no-param-reassign */
/* eslint-disable camelcase */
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

/**
 * This file exports all controls available for use in chart plugins internal to Superset.
 * It is not recommended to use the controls here for any third-party plugins.
 *
 * While the React components located in `controls/components` represent different
 * types of controls (CheckboxControl, SelectControl, TextControl, ...), the controls here
 * represent instances of control types, that can be reused across visualization types.
 *
 * When controls are reused across viz types, their values are carried over as a user
 * changes the chart types.
 *
 * While the keys defined in the control itself get passed to the controlType as props,
 * here's a list of the keys that are common to all controls, and as a result define the
 * control interface.
 */
import { isEmpty } from 'lodash';
import {
  t,
  getCategoricalSchemeRegistry,
  getSequentialSchemeRegistry,
  SequentialScheme,
  legacyValidateInteger,
  ComparisonType,
  ensureIsArray,
  isDefined,
  NO_TIME_RANGE,
  validateMaxValue,
  validateNonEmpty,
} from '@superset-ui/core';

import {
  formatSelectOptions,
  displayTimeRelatedControls,
  getColorControlsProps,
  D3_FORMAT_OPTIONS,
  D3_FORMAT_DOCS,
  D3_TIME_FORMAT_OPTIONS,
  D3_TIME_FORMAT_DOCS,
  DEFAULT_TIME_FORMAT,
  DEFAULT_NUMBER_FORMAT,
} from '../utils';
import { DEFAULT_MAX_ROW, TIME_FILTER_LABELS } from '../constants';
import {
  SharedControlConfig,
  Dataset,
  ControlState,
  ControlPanelState,
} from '../types';

import {
  dndAdhocFilterControl,
  dndAdhocMetricControl,
  dndAdhocMetricsControl,
  dndGranularitySqlaControl,
  dndSortByControl,
  dndSecondaryMetricControl,
  dndSizeControl,
  dndXControl,
  dndYControl,
  dndColumnsControl,
  dndEntityControl,
  dndGroupByControl,
  dndSeriesControl,
  dndAdhocMetricControl2,
  dndXAxisControl,
} from './dndControls';

const categoricalSchemeRegistry = getCategoricalSchemeRegistry();
const sequentialSchemeRegistry = getSequentialSchemeRegistry();

export const PRIMARY_COLOR = { r: 0, g: 122, b: 135, a: 1 };
export const WHITE_COLOR = { r: 255, g: 255, b: 255, a: 100 };
export const BLACK_COLOR = { r: 0, g: 0, b: 0, a: 100 };
const ROTATION_OPTIONS = ['none', 45, 90, 120];
const ROW_LIMIT_OPTIONS = [10, 50, 100, 250, 500, 1000, 5000, 10000, 50000];
const SERIES_LIMITS = [5, 10, 25, 50, 100, 500];
const COLOR_TYPE = ['Color Gradient', 'Simple Colors'];
const LAGEND_OPTION = ['none', 'top', 'bottom'];
const TEXT_ALIGNMENT = ['Left', 'Right', 'Center'];
const MAP_OPTIONS = ['India', 'North East Region'];
const CHART_OPTIONS = [
  'ColumnChart',
  'AreaChart',
  'LineChart',
  'ScatterChart',
  'PieChart',
  'DonutChart',
];

const appContainer = document.getElementById('app');
const { user } = JSON.parse(
  appContainer?.getAttribute('data-bootstrap') || '{}',
);

type SelectDefaultOption = {
  label: string;
  value: string;
};

const datasourceControl: SharedControlConfig<'DatasourceControl'> = {
  type: 'DatasourceControl',
  label: t('Datasource'),
  default: null,
  description: null,
  mapStateToProps: ({ datasource, form_data }) => ({
    datasource,
    form_data,
    user,
  }),
};

const viz_type: SharedControlConfig<'VizTypeControl'> = {
  type: 'VizTypeControl',
  label: t('Visualization Type'),
  default: 'table',
  description: t('The type of visualization to display'),
};

const color_picker: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('Fixed Color'),
  description: t('Use this to define a static color for all circles'),
  default: PRIMARY_COLOR,
  renderTrigger: true,
};

const linear_color_scheme: SharedControlConfig<'ColorSchemeControl'> = {
  type: 'ColorSchemeControl',
  label: t('Linear Color Scheme'),
  choices: () =>
    (sequentialSchemeRegistry.values() as SequentialScheme[]).map(value => [
      value.id,
      value.label,
    ]),
  default: sequentialSchemeRegistry.getDefaultKey(),
  clearable: false,
  description: '',
  renderTrigger: true,
  schemes: () => sequentialSchemeRegistry.getMap(),
  isLinear: true,
  mapStateToProps: state => getColorControlsProps(state),
};

const granularity: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: TIME_FILTER_LABELS.granularity,
  default: 'one day',
  choices: [
    [null, t('all')],
    ['PT5S', t('5 seconds')],
    ['PT30S', t('30 seconds')],
    ['PT1M', t('1 minute')],
    ['PT5M', t('5 minutes')],
    ['PT30M', t('30 minutes')],
    ['PT1H', t('1 hour')],
    ['PT6H', t('6 hour')],
    ['P1D', t('1 day')],
    ['P7D', t('7 days')],
    ['P1W', t('week')],
    ['week_starting_sunday', t('week starting Sunday')],
    ['week_ending_saturday', t('week ending Saturday')],
    ['P1M', t('month')],
    ['P3M', t('quarter')],
    ['P1Y', t('year')],
  ],
  description: t(
    'The time granularity for the visualization. Note that you ' +
      'can type and use simple natural language as in `10 seconds`, ' +
      '`1 day` or `56 weeks`',
  ),
};

const time_grain_sqla: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  label: TIME_FILTER_LABELS.time_grain_sqla,
  placeholder: t('None'),
  initialValue: (control: ControlState, state: ControlPanelState) => {
    if (!isDefined(state)) {
      // If a chart is in a Dashboard, the ControlPanelState is empty.
      return control.value;
    }
    // If a chart is a new one that isn't saved, metadata is null. In this
    // case we want to default P1D. If the chart has been saved, we want
    // to use whichever value was chosen, either nothing or valid a time grain.
    return state?.metadata || 'time_grain_sqla' in (state?.form_data ?? {})
      ? state?.form_data?.time_grain_sqla
      : 'P1D';
  },
  description: t(
    'Select a time grain for the visualization. The ' +
      'grain is the time interval represented by a ' +
      'single point on the chart.',
  ),
  mapStateToProps: ({ datasource }) => ({
    choices: (datasource as Dataset)?.time_grain_sqla || [],
  }),
  visibility: displayTimeRelatedControls,
};

const time_range: SharedControlConfig<'DateFilterControl'> = {
  type: 'DateFilterControl',
  freeForm: true,
  label: TIME_FILTER_LABELS.time_range,
  default: NO_TIME_RANGE, // this value is an empty filter constant so shouldn't translate it.
  description: t(
    'This control filters the whole chart based on the selected time range. All relative times, e.g. "Last month", ' +
      '"Last 7 days", "now", etc. are evaluated on the server using the server\'s ' +
      'local time (sans timezone). All tooltips and placeholder times are expressed ' +
      'in UTC (sans timezone). The timestamps are then evaluated by the database ' +
      "using the engine's local timezone. Note one can explicitly set the timezone " +
      'per the ISO 8601 format if specifying either the start and/or end time.',
  ),
};

const row_limit: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Row limit'),
  clearable: false,
  mapStateToProps: state => ({ maxValue: state?.common?.conf?.SQL_MAX_ROW }),
  validators: [
    legacyValidateInteger,
    (v, state) => validateMaxValue(v, state?.maxValue || DEFAULT_MAX_ROW),
  ],
  default: 10000,
  choices: formatSelectOptions(ROW_LIMIT_OPTIONS),
  description: t(
    'Limits the number of the rows that are computed in the query that is the source of the data used for this chart.',
  ),
};

const order_desc: SharedControlConfig<'CheckboxControl'> = {
  type: 'CheckboxControl',
  label: t('Sort Descending'),
  default: true,
  description: t(
    'If enabled, this control sorts the results/values descending, otherwise it sorts the results ascending.',
  ),
  visibility: ({ controls }) =>
    Boolean(
      controls?.timeseries_limit_metric.value &&
        !isEmpty(controls?.timeseries_limit_metric.value),
    ),
};

const limit: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Series limit'),
  placeholder: t('None'),
  validators: [legacyValidateInteger],
  choices: formatSelectOptions(SERIES_LIMITS),
  clearable: true,
  description: t(
    'Limits the number of series that get displayed. A joined subquery (or an extra phase ' +
      'where subqueries are not supported) is applied to limit the number of series that get ' +
      'fetched and rendered. This feature is useful when grouping by high cardinality ' +
      'column(s) though does increase the query complexity and cost.',
  ),
};

const series_limit: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Series limit'),
  placeholder: t('None'),
  validators: [legacyValidateInteger],
  choices: formatSelectOptions(SERIES_LIMITS),
  description: t(
    'Limits the number of series that get displayed. A joined subquery (or an extra phase ' +
      'where subqueries are not supported) is applied to limit the number of series that get ' +
      'fetched and rendered. This feature is useful when grouping by high cardinality ' +
      'column(s) though does increase the query complexity and cost.',
  ),
};

const y_axis_format: SharedControlConfig<'SelectControl', SelectDefaultOption> =
  {
    type: 'SelectControl',
    freeForm: true,
    label: t('Y Axis Format'),
    renderTrigger: true,
    default: DEFAULT_NUMBER_FORMAT,
    choices: D3_FORMAT_OPTIONS,
    description: D3_FORMAT_DOCS,
    tokenSeparators: ['\n', '\t', ';'],
    filterOption: ({ data: option }, search) =>
      option.label.includes(search) || option.value.includes(search),
    mapStateToProps: state => {
      const isPercentage =
        state.controls?.comparison_type?.value === ComparisonType.Percentage;
      return {
        choices: isPercentage
          ? D3_FORMAT_OPTIONS.filter(option => option[0].includes('%'))
          : D3_FORMAT_OPTIONS,
      };
    },
  };

const currency_format: SharedControlConfig<'CurrencyControl'> = {
  type: 'CurrencyControl',
  label: t('Currency format'),
  renderTrigger: true,
};

const x_axis_time_format: SharedControlConfig<
  'SelectControl',
  SelectDefaultOption
> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Time format'),
  renderTrigger: true,
  default: DEFAULT_TIME_FORMAT,
  choices: D3_TIME_FORMAT_OPTIONS,
  description: D3_TIME_FORMAT_DOCS,
  filterOption: ({ data: option }, search) =>
    option.label.includes(search) || option.value.includes(search),
};

const color_scheme: SharedControlConfig<'ColorSchemeControl'> = {
  type: 'ColorSchemeControl',
  label: t('Color Scheme'),
  default: categoricalSchemeRegistry.getDefaultKey(),
  renderTrigger: true,
  choices: () => categoricalSchemeRegistry.keys().map(s => [s, s]),
  description: t('The color scheme for rendering chart'),
  schemes: () => categoricalSchemeRegistry.getMap(),
  mapStateToProps: state => getColorControlsProps(state),
};

const time_shift_color: SharedControlConfig<'CheckboxControl'> = {
  type: 'CheckboxControl',
  label: t('Match time shift color with original series'),
  default: true,
  renderTrigger: true,
  description: t(
    'When unchecked, colors from the selected color scheme will be used for time shifted series',
  ),
  visibility: ({ controls }) =>
    Boolean(
      controls?.time_compare?.value && !isEmpty(controls?.time_compare?.value),
    ),
};

const truncate_metric: SharedControlConfig<'CheckboxControl'> = {
  type: 'CheckboxControl',
  label: t('Truncate Metric'),
  default: true,
  description: t('Whether to truncate metrics'),
};

const show_empty_columns: SharedControlConfig<'CheckboxControl'> = {
  type: 'CheckboxControl',
  label: t('Show empty columns'),
  default: true,
  description: t('Show empty columns'),
  hidden: false,
};

const temporal_columns_lookup: SharedControlConfig<'HiddenControl'> = {
  type: 'HiddenControl',
  initialValue: (control: ControlState, state: ControlPanelState | null) =>
    Object.fromEntries(
      ensureIsArray<Record<string, any>>(state?.datasource?.columns)
        .filter(option => option.is_dttm)
        .map(option => [option.column_name ?? option.name, option.is_dttm]),
    ),
};

const sort_by_metric: SharedControlConfig<'CheckboxControl'> = {
  type: 'CheckboxControl',
  label: t('Sort by metric'),
  description: t(
    'Whether to sort results by the selected metric in descending order.',
  ),
};

// custom code
const YEAR_RANGE_OPTIONS = [
  ['last_5_years', 'Latest 5 Years'],
  ['last_10_years', 'Latest 10 Years'],
  ['all_years', 'All Years'],
];

const year_range_selector: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  label: t('Year Range'),
  freeForm: true,
  clearable: true,
  default: 'all_years',
  choices: YEAR_RANGE_OPTIONS,
  description: t('Select how many recent years to show.'),
  hidden: true,
  // renderTrigger: true,
  mapStateToProps: (state: any) => {
    const latestYear = parseInt('0000', 10); // Fallback if missing
    const selectedRange =
      state.controls?.year_range_selector?.value || 'last_5_years';
    let numYearsToShow = 5;
    if (selectedRange === 'last_10_years') {
      numYearsToShow = 10;
    } else if (selectedRange === 'all_years') {
      numYearsToShow = latestYear - 2000 + 1; // all years from 2000 to latestYear
    }
    const yearOptions = Array.from({ length: numYearsToShow }, (_, i) => {
      const year = latestYear - i;
      return { label: `${year}`, value: `${year}` };
    });
    if (state.controls?.final_year) {
      // eslint-disable-next-line no-param-reassign
      state.controls.final_year.choices = yearOptions;
    }
    return state;
  },
};

const show_finyear: SharedControlConfig<'CheckboxControl'> = {
  type: 'CheckboxControl',
  freeForm: true,
  label: t('Show Finyear'),
  clearable: false,
  default: false,
  description: t('A checkbox to make indicator visibale'),
  hidden: true,
  // renderTrigger: true,
};

const drill_down_upto: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Drill Down Up To'),
  clearable: false,
  default: 'Default value',
  description: t('Defined the last drill down value.'),
  hidden: true,
};

const handleStateControls = (state: any, value: any) => {
  const valueLength = value.value?.length;
  const valueArray: any = value.value;
  const isDonutInclude = valueArray?.includes('DonutChart');
  const isPieInclude = valueArray?.includes('PieChart');
  const bothInclude = ['DonutChart', 'PieChart'].every(chart =>
    valueArray?.includes(chart),
  );

  if (valueLength === 1) {
    const VALUE = value.value[0];

    if (VALUE === 'PieChart' || VALUE === 'DonutChart') {
      state.controls?.legend_options?.hidden !== undefined &&
        (state.controls.legend_options.hidden = true);

      state.controls?.x_axis_label_rotation?.hidden !== undefined &&
        (state.controls.x_axis_label_rotation.hidden = true);

      state.controls?.xAxis_label?.hidden !== undefined &&
        (state.controls.xAxis_label.hidden = true);

      state.controls?.background_color_scheme?.hidden !== undefined &&
        (state.controls.background_color_scheme.hidden = true);

      if (VALUE === 'DonutChart') {
        state.controls?.Pie_chart_3d?.hidden !== undefined &&
          (state.controls.Pie_chart_3d.hidden = true);

        state.controls?.donut_inner_radius?.hidden !== undefined &&
          (state.controls.donut_inner_radius.hidden = false);
      } else {
        state.controls?.Pie_chart_3d?.hidden !== undefined &&
          (state.controls.Pie_chart_3d.hidden = false);

        state.controls?.donut_inner_radius?.hidden !== undefined &&
          (state.controls.donut_inner_radius.hidden = true);
      }
    } else {
      state.controls?.legend_options?.hidden !== undefined &&
        (state.controls.legend_options.hidden = false);

      state.controls?.x_axis_label_rotation?.hidden !== undefined &&
        (state.controls.x_axis_label_rotation.hidden = false);

      state.controls?.xAxis_label?.hidden !== undefined &&
        (state.controls.xAxis_label.hidden = false);

      state.controls?.background_color_scheme?.hidden !== undefined &&
        (state.controls.background_color_scheme.hidden = false);

      state.controls?.Pie_chart_3d?.hidden !== undefined &&
        (state.controls.Pie_chart_3d.hidden = true);

      state.controls?.donut_inner_radius?.hidden !== undefined &&
        (state.controls.donut_inner_radius.hidden = true);
    }
  } else if (valueLength === 2) {
    if (bothInclude) {
      state.controls?.legend_options?.hidden !== undefined &&
        (state.controls.legend_options.hidden = true);

      state.controls?.x_axis_label_rotation?.hidden !== undefined &&
        (state.controls.x_axis_label_rotation.hidden = true);

      state.controls?.xAxis_label?.hidden !== undefined &&
        (state.controls.xAxis_label.hidden = true);

      state.controls?.background_color_scheme?.hidden !== undefined &&
        (state.controls.background_color_scheme.hidden = true);

      state.controls?.Pie_chart_3d?.hidden !== undefined &&
        (state.controls.Pie_chart_3d.hidden = false);

      state.controls?.donut_inner_radius?.hidden !== undefined &&
        (state.controls.donut_inner_radius.hidden = false);
    } else {
      if (isDonutInclude) {
        state.controls?.Pie_chart_3d?.hidden !== undefined &&
          (state.controls.Pie_chart_3d.hidden = true);

        state.controls?.donut_inner_radius?.hidden !== undefined &&
          (state.controls.donut_inner_radius.hidden = false);
      } else if (isPieInclude) {
        state.controls?.Pie_chart_3d?.hidden !== undefined &&
          (state.controls.Pie_chart_3d.hidden = false);

        state.controls?.donut_inner_radius?.hidden !== undefined &&
          (state.controls.donut_inner_radius.hidden = true);
      } else {
        state.controls?.Pie_chart_3d?.hidden !== undefined &&
          (state.controls.Pie_chart_3d.hidden = true);

        state.controls?.donut_inner_radius?.hidden !== undefined &&
          (state.controls.donut_inner_radius.hidden = true);
      }

      state.controls?.legend_options?.hidden !== undefined &&
        (state.controls.legend_options.hidden = false);

      state.controls?.x_axis_label_rotation?.hidden !== undefined &&
        (state.controls.x_axis_label_rotation.hidden = false);

      state.controls?.xAxis_label?.hidden !== undefined &&
        (state.controls.xAxis_label.hidden = false);

      state.controls?.background_color_scheme?.hidden !== undefined &&
        (state.controls.background_color_scheme.hidden = false);
    }
  } else {
    if (isDonutInclude && isPieInclude) {
      state.controls?.Pie_chart_3d?.hidden !== undefined &&
        (state.controls.Pie_chart_3d.hidden = false);

      state.controls?.donut_inner_radius?.hidden !== undefined &&
        (state.controls.donut_inner_radius.hidden = false);
    } else if (isDonutInclude) {
      state.controls?.Pie_chart_3d?.hidden !== undefined &&
        (state.controls.Pie_chart_3d.hidden = true);

      state.controls?.donut_inner_radius?.hidden !== undefined &&
        (state.controls.donut_inner_radius.hidden = false);
    } else if (isPieInclude) {
      state.controls?.Pie_chart_3d?.hidden !== undefined &&
        (state.controls.Pie_chart_3d.hidden = false);

      state.controls?.donut_inner_radius?.hidden !== undefined &&
        (state.controls.donut_inner_radius.hidden = true);
    } else {
      state.controls?.Pie_chart_3d?.hidden !== undefined &&
        (state.controls.Pie_chart_3d.hidden = true);

      state.controls?.donut_inner_radius?.hidden !== undefined &&
        (state.controls.donut_inner_radius.hidden = true);
    }

    state.controls?.legend_options?.hidden !== undefined &&
      (state.controls.legend_options.hidden = false);

    state.controls?.x_axis_label_rotation?.hidden !== undefined &&
      (state.controls.x_axis_label_rotation.hidden = false);

    state.controls?.xAxis_label?.hidden !== undefined &&
      (state.controls.xAxis_label.hidden = false);

    state.controls?.background_color_scheme?.hidden !== undefined &&
      (state.controls.background_color_scheme.hidden = false);
  }
};

const background_color_scheme: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('Background Color'),
  description: t('Use this to define a Chart background color.'),
  default: WHITE_COLOR,
  renderTrigger: true,
  hidden: false,
};
const chart_color_scheme: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('chart Color'),
  description: t('Use this to define a Chart  color.'),
  default: WHITE_COLOR,
  renderTrigger: true,
  hidden: false,
};

const combined_column: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Combined Column'),
  clearable: false,
  default: 'None',
  description: t('Combiled the column value with all the level.'),
  hidden: true,
  mapStateToProps: (state: any, value: any) => {
    if (state.controls.combined_column !== undefined) {
      const hasQuarter = value?.value?.includes('quart');
      if (hasQuarter) {
        state.controls.current_quarter.hidden = false;
      } else {
        state.controls.current_quarter.hidden = true;
        state.controls.current_quarter.default = false;
      }
    }
    if (state.controls.final_year !== undefined) {
      const yearValue = value?.value?.includes('year');

      if (yearValue) {
        state.controls.final_year.hidden = false;
      } else {
        state.controls.final_year.default = false;
        state.controls.final_year.hidden = true;
      }
    }
    return state;
  },
};

const Color_Options: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Scale type'),
  clearable: false,
  default: 'Color Gradient',
  choices: formatSelectOptions(COLOR_TYPE),
  description: t('Identify the map'),
  hidden: false,
};

const Map_Options: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Map to be shown'),
  clearable: false,
  default: 'India',
  choices: formatSelectOptions(MAP_OPTIONS),
  description: t('Identify the map'),
};
const chart_option: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  label: t('Chart Options'),
  default: ['AreaChart'],
  description: t('Available chart list.'),
  freeForm: true,
  clearable: true,
  multi: true,
  disable: true,
  choices: formatSelectOptions(CHART_OPTIONS),
  mapStateToProps: (state: any, value: any) => {
    handleStateControls(state, value);
    return state;
  },
  validators: [validateNonEmpty],
};

const headerControls: SharedControlConfig<'TextControl'> = {
  type: 'TextControl',
  label: t('Header Text'),
  description: t('Header text per chart'),
  renderTrigger: true,
  freeForm: true,
  mapStateToProps: (state: any, chartSelection: any) => {
    // Ensure chartSelection is always an array
    const charts = Array.isArray(chartSelection) ? chartSelection : [];

    const dynamicControls = charts.reduce(
      (acc, chart) => {
        acc[chart] = {
          type: 'TextControl',
          label: `${chart} Header`,
          default: chart === 'AreaChart' ? 'Multi Chart' : chart,
          renderTrigger: true,
        };
        return acc;
      },
      {} as Record<string, any>,
    );

    return { dynamicControls };
  },
};

const x_axis_label_rotation: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('X-axis Label Angle'),
  clearable: false,
  default: 'none',
  choices: formatSelectOptions(ROTATION_OPTIONS),
  description: t('Axis label angle.'),
  hidden: false,
};

const legend_options: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Lagend Options'),
  clearable: false,
  default: 'none',
  choices: formatSelectOptions(LAGEND_OPTION),
  description: t('Available chart lagend options.'),
  hidden: false,
};

const header_color_scheme: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('Header Text Color'),
  description: t('Use this to define a Chart Header color.'),
  default: BLACK_COLOR,
  renderTrigger: true,
};

const container_color_scheme: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('Bckground Color'),
  description: t('Use this to change the background color of container.'),
  default: WHITE_COLOR,
  renderTrigger: true,
};
const dropdown_color_scheme: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('DD Background'),
  description: t('Use this to change the doropdown background color.'),
  default: WHITE_COLOR,
  renderTrigger: true,
};
const dropdown_bg_scheme: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('Dropdown Color'),
  description: t('Use this to change the doropdown background color.'),
  default: WHITE_COLOR,
  renderTrigger: true,
  hidden: true,
};
const dd_text_color: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('DD Text color'),
  description: t('Use this to define a DropDonw Text color.'),
  default: BLACK_COLOR,
  renderTrigger: true,
};
const dd_option_text: SharedControlConfig<'ColorPickerControl'> = {
  type: 'ColorPickerControl',
  label: t('Options Text'),
  description: t('Use this to define a DropDonw options Text color.'),
  default: BLACK_COLOR,
  renderTrigger: true,
  hidden: true,
};

const text_alignment: SharedControlConfig<'SelectControl'> = {
  type: 'SelectControl',
  freeForm: true,
  label: t('Text Alignment Options'),
  clearable: false,
  renderTrigger: true,
  default: 'Left',
  choices: formatSelectOptions(TEXT_ALIGNMENT),
  description: t('Text Alignment options.'),
  hidden: false,
};

export default {
  metrics: dndAdhocMetricsControl,
  metric: dndAdhocMetricControl,
  datasource: datasourceControl,
  viz_type,
  color_picker,
  metric_2: dndAdhocMetricControl2,
  linear_color_scheme,
  secondary_metric: dndSecondaryMetricControl,
  groupby: dndGroupByControl,
  columns: dndColumnsControl,
  granularity,
  granularity_sqla: dndGranularitySqlaControl,
  time_grain_sqla,
  time_range,
  row_limit,
  limit,
  timeseries_limit_metric: dndSortByControl,
  orderby: dndSortByControl,
  order_desc,
  series: dndSeriesControl,
  entity: dndEntityControl,
  x: dndXControl,
  y: dndYControl,
  size: dndSizeControl,
  y_axis_format,
  x_axis_time_format,
  adhoc_filters: dndAdhocFilterControl,
  color_scheme,
  time_shift_color,
  series_columns: dndColumnsControl,
  series_limit,
  series_limit_metric: dndSortByControl,
  legacy_order_by: dndSortByControl,
  truncate_metric,
  x_axis: dndXAxisControl,
  // custom code
  show_empty_columns,
  temporal_columns_lookup,
  currency_format,
  sort_by_metric,
  year_range_selector,
  show_finyear,
  drill_down_upto,
  combined_column,
  Color_Options,
  Map_Options,
  chart_option,
  background_color_scheme,
  chart_color_scheme,
  x_axis_label_rotation,
  legend_options,
  header_color_scheme,
  container_color_scheme,
  dropdown_color_scheme,
  dropdown_bg_scheme,
  dd_option_text,
  dd_text_color,
  text_alignment,
  headerControls,
};
