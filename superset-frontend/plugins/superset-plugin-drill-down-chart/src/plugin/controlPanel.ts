import { t, validateNonEmpty } from '@superset-ui/core';
import {
  ControlPanelConfig,
  sharedControls,
} from '@superset-ui/chart-controls';
import {
  drillDownControls,
  drillDownCustomChart,
} from '../../../helpingMethoads/customControls';

import {
  createXAxisSortControl,
  xAxisSortAscControl,
  xAxisSortSeriesControl,
  xAxisSortSeriesAscendingControl,
} from '../../../helpingMethoads/xAxisSortControl';

export enum OrientationType {
  Vertical = 'vertical',
  Horizontal = 'horizontal',
}

const config: ControlPanelConfig = {
  controlPanelSections: [
    {
      label: t('Query'),
      expanded: true,
      controlSetRows: [
        [
          {
            name: 'cols',
            config: {
              ...sharedControls.groupby,
              label: t('Columns'),
              description: t('Columns to group by'),
            },
          },
        ],
        [
          {
            name: 'metrics',
            config: {
              ...sharedControls.metrics,
              validators: [validateNonEmpty],
            },
          },
        ],
        [createXAxisSortControl()],
        [xAxisSortAscControl()],
        [xAxisSortSeriesControl],
        [xAxisSortSeriesAscendingControl],
        ['adhoc_filters'],
        [...Object.values(drillDownControls).flat()],
      ],
    },
    {
      label: t('Hello Controls!'),
      expanded: true,
      controlSetRows: [
        drillDownCustomChart.orientation,

        [
          {
            name: 'header_text',
            config: {
              type: 'TextControl',
              default: 'Drill Down Chart',
              renderTrigger: true,
              label: t('Header Text'),
              description: t('The text you want to see in the header'),
            },
          },
        ],
        [
          {
            name: 'bold_text',
            config: {
              type: 'CheckboxControl',
              label: t('Bold Text'),
              renderTrigger: true,
              default: true,
              description: t('A checkbox to make the '),
            },
          },
        ],

        [
          {
            name: 'header_font_size',
            config: {
              type: 'SliderControl',
              label: t('Font size'),
              description: t(
                'Font size for axis labels, detail value and other text elements',
              ),
              renderTrigger: true,
              min: 10,
              max: 40,
              default: 16,
            },
          },
        ],

        ['color_scheme'],
        ['y_axis_format'],
        ...drillDownCustomChart.legendSection,
        drillDownCustomChart.xAxisLabelRotationControl,
        drillDownCustomChart.hidedrillDownHeader,
        drillDownCustomChart.showSingleColor,
        drillDownCustomChart.showXAxisLabels,
        drillDownCustomChart.showYAxisLabels,
        drillDownCustomChart.showXAxisGrid,
      ],
    },
  ],
};

export default config;
