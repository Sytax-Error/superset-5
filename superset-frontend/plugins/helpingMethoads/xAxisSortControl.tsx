import {
  QueryFormColumn,
  QueryFormMetric,
  ensureIsArray,
  getColumnLabel,
  getMetricLabel,
  t,
} from '@superset-ui/core';

import { isSortable } from '../../packages/superset-ui-chart-controls/src/utils/isSortable';
import {
  ControlPanelState,
  ControlState,
  ControlStateMapping,
  isDataset,
} from '../../packages/superset-ui-chart-controls/src/types';
import {
  DEFAULT_XAXIS_SORT_SERIES_DATA,
  SORT_SERIES_CHOICES,
} from '../../packages/superset-ui-chart-controls/src/constants';

export const xAxisSortVisibility = ({
  controls,
}: {
  controls: ControlStateMapping;
}) => {
  const metricsLength = ensureIsArray(controls?.metrics?.value).length;
  const colsLength = ensureIsArray(controls?.cols?.value).length;

  return isSortable(controls) && metricsLength === 1 && colsLength > 0;
};

export const createXAxisSortControl = () => ({
  name: 'xAxisSort',
  config: {
    type: 'SelectControl',
    label: t('X-Axis Sort By'),
    description: t('Sort bars by column or metric'),
    clearable: true,
    multiple: false,
    hidden: false,
    visibility: xAxisSortVisibility, // ✅ ADD THIS

    shouldMapStateToProps: () => true,

    mapStateToProps: (state: ControlPanelState, controlState: ControlState) => {
      const { controls, datasource } = state;
      const dataset = isDataset(datasource) ? datasource : undefined;

      /** ✅ USE COLS (GROUPBY) */
      const cols = ensureIsArray(
        controls?.cols?.value as QueryFormColumn[],
      ).filter(Boolean);

      /** ✅ METRICS */
      const metrics = ensureIsArray(
        controls?.metrics?.value as QueryFormMetric[],
      );

      const columnOptions = cols.map(col => {
        const value = getColumnLabel(col);
        return {
          value,
          label: dataset?.verbose_map?.[value] || value,
        };
      });

      const metricOptions = metrics.map(metric => {
        const value = getMetricLabel(metric);
        return {
          value,
          label: dataset?.verbose_map?.[value] || value,
        };
      });

      const options = [...columnOptions, ...metricOptions];

      const shouldReset =
        !controlState.value ||
        !options.some(opt => opt.value === controlState.value);

      return {
        options,
        shouldReset,
      };
    },
  },
});

export const xAxisSortAscControl = () => ({
  name: 'x_axis_sort_asc',
  config: {
    type: 'CheckboxControl',
    label: t('X-Axis Sort Ascending'),
    default: true,
    description: t('Whether to sort ascending or descending on the base Axis.'),
    visibility: ({ controls }: { controls: ControlStateMapping }) =>
      Boolean(controls?.xAxisSort?.value),
    // visibility: xAxisSortVisibility, // ✅ ADD THIS

    // visibility: ({ controls }: any) => {
    //   const hasSortKey = Boolean(controls?.xAxisSort?.value);
    //   const hasCols = (controls?.cols?.value || []).length > 0;
    //   return hasSortKey && hasCols;
    // },
    hidden: false,
  },
});
export const xAxisMultiSortVisibility = ({
  controls,
}: {
  controls: ControlStateMapping;
}) => {
  const metricsLength = ensureIsArray(controls?.metrics?.value).length;
  const colsLength = ensureIsArray(controls?.cols?.value).length;

  return isSortable(controls) && metricsLength > 1 && colsLength > 0;
};
export const xAxisSortSeriesControl = {
  name: 'x_axis_sort_series',
  config: {
    type: 'SelectControl',
    freeForm: false,
    hidden: false,
    label: (state: ControlPanelState) =>
      state.form_data?.orientation === 'horizontal'
        ? t('Y-Axis Sort By')
        : t('X-Axis Sort By'),
    description: t('Decides which measure to sort the base axis by.'),
    renderTrigger: true,
    visibility: xAxisMultiSortVisibility,

    shouldMapStateToProps: () => true,
    mapStateToProps: (state: ControlPanelState, controlState: ControlState) => {
      /** Map SORT_SERIES_CHOICES for dropdown options */
      const options = SORT_SERIES_CHOICES.map(([type, label]) => ({
        value: type,
        label,
      }));

      /** Reset if current value is invalid */
      const shouldReset =
        !controlState.value ||
        !options.some(opt => opt.value === controlState.value);

      return {
        options,
        shouldReset,
        value: shouldReset
          ? DEFAULT_XAXIS_SORT_SERIES_DATA.sort_series_type
          : controlState.value,
      };
    },

    /** Default value */
    default: DEFAULT_XAXIS_SORT_SERIES_DATA.sort_series_type,
  },
};

export const xAxisSortSeriesAscendingControl = {
  name: 'x_axis_sort_series_ascending',
  config: {
    type: 'CheckboxControl',
    label: (state: ControlPanelState) =>
      state.form_data?.orientation === 'horizontal'
        ? t('Y-Axis Sort Ascending')
        : t('X-Axis Sort Ascending'),
    default: DEFAULT_XAXIS_SORT_SERIES_DATA.sort_series_ascending,
    description: t('Whether to sort ascending or descending on the base Axis.'),
    renderTrigger: true,
    visibility: ({ controls }: { controls: ControlStateMapping }) =>
      controls?.x_axis_sort_series?.value !== undefined &&
      xAxisMultiSortVisibility({ controls }),
    xAxisSortVisibility,
    hidden: false,
  },
};
