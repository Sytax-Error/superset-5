import { t, GenericDataType } from '@superset-ui/core';
import { isEmpty } from 'lodash';
import { sharedControls } from '@superset-ui/chart-controls';
import { legendSection } from '../plugin-chart-echarts/src/controls';

const generateComparisonColumns = (colname: string) => [
  `${t('Main')} ${colname}`,
  `# ${colname}`,
  `△ ${colname}`,
  `% ${colname}`,
];

export const defaultXAxis = {
  xAxisLabelRotation: 0,
};
export enum OrientationType {
  Vertical = 'vertical',
  Horizontal = 'horizontal',
}

const generateComparisonColumnTypes = (count: number) =>
  Array(count).fill(GenericDataType.Numeric);

const drillDownControls = {
  customizeColumns: [
    {
      name: 'column_config',
      config: {
        type: 'ColumnConfigControl',
        label: t('Customize Columns'),
        description: t('Further customize how to display each column'),
        width: 400,
        height: 500,
        renderTrigger: true,
        shouldMapStateToProps() {
          return true;
        },
        mapStateToProps(explore: any, _: any, chart: any) {
          const timeComparisonStatus = !isEmpty(
            explore?.controls?.time_compare?.value,
          );

          const { colnames: _colnames, coltypes: _coltypes } =
            chart?.queriesResponse?.[0] ?? {};
          let colnames: string[] = _colnames || [];
          let coltypes: GenericDataType[] = _coltypes || [];

          if (timeComparisonStatus) {
            const updatedColnames: string[] = [];
            const updatedColtypes: GenericDataType[] = [];
            colnames.forEach((colname, index) => {
              if (coltypes[index] === GenericDataType.Numeric) {
                updatedColnames.push(...generateComparisonColumns(colname));
                updatedColtypes.push(...generateComparisonColumnTypes(4));
              } else {
                updatedColnames.push(colname);
                updatedColtypes.push(coltypes[index]);
              }
            });

            colnames = updatedColnames;
            coltypes = updatedColtypes;
          }
          return {
            columnsPropsObject: { colnames, coltypes },
          };
        },
      },
    },
  ],
  drillDownUpTo: [
    {
      name: 'drill_down_upto',
      config: sharedControls.drill_down_upto,
    },
  ],
  combinedColumn: [
    {
      name: 'combined_column',
      config: sharedControls.combined_column,
    },
  ],
  metricsDropdownControlPanelConfig: [
    {
      name: 'showChartFilter',
      config: {
        type: 'CheckboxControl',
        label: t('Show Chart Filter'),
        default: false,
        renderTrigger: true,
        description: t('Show Chart Filter on chart'),
        hidden: true,
      },
    },
  ],
  showValues: [
    {
      name: 'show_values',
      config: {
        type: 'CheckboxControl',
        label: t('Show Values'),
        renderTrigger: true,
        default: false,
        description: t('Show values on bars'),
      },
    },
  ],
  valuesVerticalAlign: [
    {
      name: 'dataLabels_verticalAlign',
      config: {
        type: 'CheckboxControl',
        label: t('Vertical Labels '),
        renderTrigger: true,
        default: false,
        description: t('Change the alignment of data labels'),
      },
    },
  ],
  currentQuarter: [
    {
      name: 'current_quarter',
      config: {
        type: 'CheckboxControl',
        label: t('Current Quarter'),
        renderTrigger: false,
        default: false,
        description: t('Show values on bars'),
        hidden: true,
      },
    },
  ],
  finalYear: [
    {
      name: 'final_year',
      config: {
        type: 'CheckboxControl',
        label: t('Final Year'),
        renderTrigger: true,
        default: false,
        description: t('Show years'),
        hidden: true,
      },
    },
  ],
  drillDownHeader: [
    {
      name: 'show_drilldown_header',
      config: {
        type: 'CheckboxControl',
        label: t('Drilldown Header'),
        renderTrigger: true,
        default: false,
        description: t('To Drilldown Header'),
      },
    },
  ],
};

const drillDownCustomChart = {
  orientation: [
    {
      name: 'orientation',
      config: {
        type: 'RadioButtonControl',
        renderTrigger: true,
        label: t('Bar orientation'),
        default: OrientationType.Vertical,
        options: [
          [OrientationType.Vertical, t('Vertical')],
          [OrientationType.Horizontal, t('Horizontal')],
        ],
        description: t('Orientation of bar chart'),
      },
    },
  ],
  xAxisLabelRotationControl: [
    {
      name: 'xAxisLabelRotation',
      config: {
        type: 'SelectControl',
        freeForm: true, // allow custom input
        clearable: false,
        label: t('Rotate X-axis label'),
        choices: [
          [0, '0°'],
          [45, '45°'],
          [90, '90°'],
        ],
        default: defaultXAxis.xAxisLabelRotation,
        renderTrigger: true,
        description: t('Input field supports custom rotation. e.g. 30 for 30°'),
      },
    },
  ],
  legendSection,
  showSingleColor: [
    {
      name: 'show_single_color',
      config: {
        type: 'CheckboxControl',
        label: t('Show Single Color'),
        renderTrigger: true,
        default: false,
        description: t('Show values on bars'),
      },
    },
  ],
  hidedrillDownHeader: [
    {
      name: 'hide_drilldown_header',
      config: {
        type: 'CheckboxControl',
        label: t('Hide Drilldown Header'),
        renderTrigger: true,
        default: false,
        description: t('To Hide Drilldown Header'),
      },
    },
  ],
  showValues: [
    {
      name: 'show_values',
      config: {
        type: 'CheckboxControl',
        label: t('Show Values'),
        renderTrigger: true,
        default: false,
        description: t('Show values on bars'),
      },
    },
  ],
  valuesVerticalAlign: [
    {
      name: 'dataLabels_verticalAlign',
      config: {
        type: 'CheckboxControl',
        label: t('Vertical Labels '),
        renderTrigger: true,
        default: false,
        description: t('Change the alignment of data labels'),
      },
    },
  ],
  showXAxisLabels: [
    {
      name: 'show_xAxis_labels',
      config: {
        type: 'CheckboxControl',
        label: t('Show X-axis Labels'),
        renderTrigger: true,
        default: true,
        description: t('Whether to display the labels.'),
      },
    },
  ],
  showYAxisLabels: [
    {
      name: 'show_yaxis_labels',
      config: {
        type: 'CheckboxControl',
        label: t('Show Y-axis Labels'),
        renderTrigger: true,
        default: true,
        description: t('Whether to display the labels.'),
      },
    },
  ],
  showXAxisGrid: [
    {
      name: 'show_yaxis_grid',
      config: {
        type: 'CheckboxControl',
        label: t('Show y-axis Grid'),
        renderTrigger: true,
        default: true,
        description: t('Whether to display the labels.'),
      },
    },
  ],
};

const tableControls = {
  colorScaleType: [
    {
      name: 'color_scale_type',
      config: sharedControls.Color_Options,
    },
  ],
  showPagination: [
    {
      name: 'show_pagination',
      config: {
        type: 'CheckboxControl',
        label: t('Show Pagination'),
        renderTrigger: true,
        default: false,
        description: t('Show pagination on table.'),
      },
    },
  ],
  drillDownEnable: [
    {
      name: 'drill_down_enable',
      config: {
        type: 'CheckboxControl',
        label: t('Drilldown Enable'),
        renderTrigger: true,
        default: true,
        description: t('Show pagination on table.'),
      },
    },
  ],
};

export { drillDownControls, tableControls, drillDownCustomChart };
