/* eslint-disable no-unused-expressions */
/* eslint-disable no-param-reassign */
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
import { t, validateNonEmpty } from '@superset-ui/core';
import {
  ControlPanelConfig,
  sharedControls,
} from '@superset-ui/chart-controls';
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
        drillDownControls.customizeColumns,

        ['adhoc_filters'],
        ['y_axis_format'],

        [
          {
            name: 'chart_option',
            config: sharedControls.chart_option,
          },
        ],
        [
          {
            name: 'showChartFilter',
            config: {
              type: 'CheckboxControl',
              label: t('show metrics dropdown'),
              default: false,
              renderTrigger: true,
              description: t('Show metrics dropdown on chart'),
              mapStateToProps: (state: any, value?: any) => {
                if (value.value) {
                  state.controls?.dropdown_bg_scheme?.hidden !== undefined &&
                    (state.controls.dropdown_bg_scheme.hidden = false);

                  state.controls?.dd_option_text?.hidden !== undefined &&
                    (state.controls.dd_option_text.hidden = false);

                  state.controls?.dd_option_font?.hidden !== undefined &&
                    (state.controls.dd_option_font.hidden = false);

                  state.controls?.dd_column_width?.hidden !== undefined &&
                    (state.controls.dd_column_width.hidden = false);

                  state.controls?.dd_metrics_width?.hidden !== undefined &&
                    (state.controls.dd_metrics_width.hidden = false);
                } else {
                  state.controls?.dropdown_bg_scheme?.hidden !== undefined &&
                    (state.controls.dropdown_bg_scheme.hidden = true);

                  state.controls?.dd_option_text?.hidden !== undefined &&
                    (state.controls.dd_option_text.hidden = true);

                  state.controls?.dd_option_font?.hidden !== undefined &&
                    (state.controls.dd_option_font.hidden = true);

                  state.controls?.dd_column_width?.hidden !== undefined &&
                    (state.controls.dd_column_width.hidden = true);

                  state.controls?.dd_metrics_width?.hidden !== undefined &&
                    (state.controls.dd_metrics_width.hidden = true);
                }

                return state;
              },
            },
          },
        ],

        // [
        //   {
        //     name: 'row_limit',
        //     config: sharedControls.row_limit,
        //   },
        // ],
      ],
    },
    {
      label: t('Chart Cutomization'),
      expanded: true,
      controlSetRows: [
        ['color_scheme'],

        [
          {
            name: 'background_color_scheme',
            config: sharedControls.background_color_scheme,
          },
        ],

        [
          {
            name: 'chart_color_scheme',
            config: sharedControls.chart_color_scheme,
          },
        ],

        [
          {
            name: 'x_axis_title',
            config: {
              type: 'TextControl',
              label: t('X Axis Title'),
              default: '',
              description: t('Custom X axis title'),
            },
          },
        ],
        [
          {
            name: 'xAxis_label',
            config: {
              type: 'CheckboxControl',
              label: t('xAxis title show'),
              renderTrigger: true,
              default: false,
              description: t('Show x-axis label on chart.'),
            },
          },
        ],

        [
          {
            name: 'show_value',
            config: {
              type: 'CheckboxControl',
              label: t('Show Values'),
              renderTrigger: true,
              default: false,
              description: t('Show values on chart.'),
            },
          },
        ],

        [
          {
            name: 'x_axis_label_rotation',
            config: sharedControls.x_axis_label_rotation,
          },
        ],

        [
          {
            name: 'legend_options',
            config: sharedControls.legend_options,
          },
        ],

        [
          {
            name: 'Pie_chart_3d',
            config: {
              type: 'CheckboxControl',
              label: t('3d Pie chart'),
              renderTrigger: true,
              default: false,
              description: t('3D pie chart is enable.'),
              hidden: false,
            },
          },
        ],
        [
          {
            name: 'donut_inner_radius',
            config: {
              type: 'SliderControl',
              label: t('Donut Inner Radius'),
              description: t(
                'Donut Inner Radius. It is disabled if 3D pie chart is enabled.',
              ),
              renderTrigger: true,
              min: 1,
              max: 10,
              default: 5,
              hidden: false,
            },
          },
        ],
      ],
    },
    {
      label: t('Heder Text'),
      expanded: false,
      controlSetRows: [
        [
          {
            name: 'header_text',
            config: {
              type: 'TextControl',
              default: 'Multi Chart',
              renderTrigger: true,
              // ^ this makes it apply instantaneously, without triggering a "run query" button
              label: t('Header Text'),
              description: t('The text you want to see in the header'),
            },
          },
        ],
        [
          {
            name: 'font_size',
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
        [
          {
            name: 'bold',
            config: {
              type: 'CheckboxControl',
              label: t('Bold'),
              renderTrigger: true,
              default: false,
              description: t('Chart header text bold.'),
            },
          },
          {
            name: 'underLine',
            config: {
              type: 'CheckboxControl',
              label: t('UnderLine'),
              renderTrigger: true,
              default: false,
              description: t('Chart header text UnderLine.'),
            },
          },
        ],
        [
          {
            name: 'italic',
            config: {
              type: 'CheckboxControl',
              label: t('Italic'),
              renderTrigger: true,
              default: false,
              description: t('Chart header text Italic.'),
            },
          },
        ],
        [
          {
            name: 'header_color_scheme',
            config: sharedControls.header_color_scheme,
          },
        ],
      ],
    },
    {
      label: t('Container'),
      expanded: false,
      controlSetRows: [
        [
          {
            name: 'container_color_scheme',
            config: sharedControls.container_color_scheme,
          },
        ],
        [
          {
            name: 'dropdown_color_scheme',
            config: sharedControls.dropdown_color_scheme,
          },

          {
            name: 'dd_text_color',
            config: sharedControls.dd_text_color,
          },
        ],
        [
          {
            name: 'dd_header_font_size',
            config: {
              type: 'SliderControl',
              label: t('DD Header Font size'),
              description: t(
                'Font size for axis labels, detail value and other text elements',
              ),
              renderTrigger: true,
              min: 10,
              max: 16,
              default: 12,
            },
          },
        ],
      ],
    },

    {
      label: t('Dropdown Section'),
      expanded: false,
      controlSetRows: [
        [
          {
            name: 'dropdown_bg_scheme',
            config: sharedControls.dropdown_bg_scheme,
          },
          {
            name: 'dd_option_text',
            config: sharedControls.dd_option_text,
          },
        ],
        [
          {
            name: 'dd_option_font',
            config: {
              type: 'SliderControl',
              label: t('DD options font size'),
              description: t(
                'Font size for axis labels, detail value and other text elements',
              ),
              renderTrigger: true,
              min: 12,
              max: 16,
              default: 12,
              hidden: true,
            },
          },
        ],

        [
          {
            name: 'dd_column_width',
            config: {
              type: 'SliderControl',
              label: t('DD column width'),
              description: t('To manage the coloumn doropdown width.'),
              renderTrigger: true,
              min: 20,
              max: 50,
              default: 20,
              hidden: true,
            },
          },
        ],
        [
          {
            name: 'dd_metrics_width',
            config: {
              type: 'SliderControl',
              label: t('DD metrics width'),
              description: t('To manage the metrics doropdown width.'),
              renderTrigger: true,
              min: 20,
              max: 50,
              default: 20,
              hidden: true,
            },
          },
        ],
      ],
    },
  ],
  controlOverrides: {
    y_axis_format: {
      label: t('Number format'),
    },
  },
};

export default config;
