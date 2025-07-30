import { t, validateNonEmpty } from '@superset-ui/core';
import {
  ControlPanelConfig,
  sharedControls,
} from '@superset-ui/chart-controls';
// import { metricsDropdownControlPanelConfig } from '../../../helpingMethoads/customControlPanel';
import { drillDownControls } from '../../../helpingMethoads/customControls';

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
              // it's possible to add validators to controls if
              // certain selections/types need to be enforced
              validators: [validateNonEmpty],
            },
          },
        ],
        ['adhoc_filters'],
        [
          {
            name: 'row_limit',
            config: sharedControls.row_limit,
          },
        ],
        // metricsDropdownControlPanelConfig,
        [
          {
            name: 'show_values',
            config: {
              type: 'CheckboxControl',
              label: t('Show values'),
              renderTrigger: true,
              default: false,
              description: t('Show values on bars'),
            },
          },
        ],
        [
          {
            name: 'current_quarter',
            config: {
              type: 'CheckboxControl',
              label: t('Current Quarter'),
              renderTrigger: true,
              default: false,
              description: t('Show values on bars'),
            },
          },
        ],
        [
          {
            name: 'dataLabels_verticalAlign',
            config: {
              type: 'CheckboxControl',
              label: t('Data labels vertical align'),
              renderTrigger: true,
              default: false,
              description: t('Change the alignment of data labels'),
            },
          },
        ],
        [
          {
            name: 'final_year',
            config: {
              type: 'CheckboxControl',
              label: t('final year'),
              renderTrigger: true,
              default: false,
              description: t('Show years'),
            },
          },
        ],

        [
          {
            name: 'show_drilldown_header',
            config: {
              type: 'CheckboxControl',
              label: t('drill down header'),
              renderTrigger: true,
              default: false,
              description: t('To Drill Down Header'),
            },
          },
        ],
      ],
    },
    {
      label: t('Hello Controls!'),
      expanded: true,
      controlSetRows: [
        [
          {
            name: 'header_text',
            config: {
              type: 'TextControl',
              default: 'Country Map Hierarchy',
              renderTrigger: true,
              // ^ this makes it apply instantaneously, without triggering a "run query" button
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
              type: 'SelectControl',
              label: t('Font Size'),
              default: 'xl',
              choices: [
                // [value, label]
                ['xxs', 'xx-small'],
                ['xs', 'x-small'],
                ['s', 'small'],
                ['m', 'medium'],
                ['l', 'large'],
                ['xl', 'x-large'],
                ['xxl', 'xx-large'],
              ],
              renderTrigger: true,
              description: t('The size of your header font'),
            },
          },
        ],
        drillDownControls.customizeColumns,
        ['color_scheme'],
        ['linear_color_scheme'],
        ['y_axis_format'],
        [
          {
            name: 'Map_Options',
            config: sharedControls.Map_Options,
          },
        ],
      ],
    },
  ],
};

export default config;
