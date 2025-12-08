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
              validators: [validateNonEmpty],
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
        [
          {
            name: 'select_catagory',
            config: {
              type: 'SelectControl',
              label: t('Select Catagory'),
              default: 'General',
              choices: [
                ['General', 'General'],
                ['SC', 'SC'],
                ['ST', 'ST'],
              ],
              renderTrigger: true,
              hidden: true,
              description: t('options for the catagory selection.'),
            },
          },
        ],
        [
          {
            name: 'show_total_value',
            config: {
              type: 'CheckboxControl',
              label: t('Show Bignumber'),
              renderTrigger: true,
              default: true,
              description: t(
                'With this checkbox hide and show the Bignumber value.',
              ),
            },
          },
        ],
        [
          {
            name: 'show_orignal_value',
            config: {
              type: 'CheckboxControl',
              label: t('Show Orignal Value'),
              renderTrigger: true,
              default: false,
              description: t(
                'With this checkbox hide and show the original value.',
              ),
            },
          },
        ],
        [
          {
            name: 'year_range_selector',
            config: sharedControls.year_range_selector,
          },
        ],
        [
          {
            name: 'show_finyear',
            config: sharedControls.show_finyear,
          },
        ],
      ],
    },
    {
      label: t('charts Controls!'),
      expanded: true,
      controlSetRows: [
        [
          {
            name: 'header_text',
            config: {
              type: 'TextControl',
              default: '',
              renderTrigger: true,
              // ^ this makes it apply instantaneously, without triggering a "run query" button
              label: t('SubHeader Text'),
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
              default: 'm',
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
        ['y_axis_format'],
        ['color_scheme'],
        ['color_picker', null],
        [
          {
            name: 'Show_Chart',
            config: {
              type: 'CheckboxControl',
              label: t('Show Chart'),
              renderTrigger: true,
              default: true,
              description: t('A checkbox to make a chart visible. '),
            },
          },
        ],
        [
          {
            name: 'Show_Mixed_Chart',
            config: {
              type: 'CheckboxControl',
              label: t('Show Bar Chart'),
              renderTrigger: true,
              default: false,
              description: t('A checkbox to make a Mixed chart visible. '),
              mapStateToProps: (state: any, value: any) => {
                if (state.controls.color_scheme !== undefined) {
                  state.controls.color_scheme.hidden = !value?.value;
                }
                return state;
              },
            },
          },
        ],
        [
          {
            name: 'show_values',
            config: {
              type: 'CheckboxControl',
              label: t('Show values'),
              renderTrigger: true,
              default: false,
              description: t('Show values on big number chart'),
              mapStateToProps: (state: any, value: any) => {
                if (state.controls.show_values !== undefined) {
                  state.controls.dataLabels_verticalAlign.hidden =
                    !value?.value;
                }
                return state;
              },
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
              hidden: true,
            },
          },
        ],
        [
          {
            name: 'show_labels',
            config: {
              type: 'CheckboxControl',
              label: t('Show X-axis Labels'),
              renderTrigger: true,
              default: false,
              description: t('Whether to display the labels.'),
            },
          },
        ],
        [
          {
            name: 'show_yaxislabels',
            config: {
              type: 'CheckboxControl',
              label: t('Show y-axis Labels'),
              renderTrigger: true,
              default: false,
              description: t('Whether to display the labels.'),
            },
          },
        ],
        [
          {
            name: 'show_yaxisgrid',
            config: {
              type: 'CheckboxControl',
              label: t('Show y-axis Grid'),
              renderTrigger: true,
              default: false,
              description: t('Whether to display the labels.'),
            },
          },
        ],
      ],
    },
  ],
};

export default config;
