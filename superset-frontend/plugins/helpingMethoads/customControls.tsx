import { t, GenericDataType } from '@superset-ui/core';
import { DEFAULT_CONFIG_FORM_LAYOUT } from 'src/explore/components/controls/ColumnConfigControl/constants';
import { sharedControls } from '@superset-ui/chart-controls';
import { legendSection } from '../plugin-chart-echarts/src/controls';

export const defaultXAxis = {
  xAxisLabelRotation: 0,
};
export enum OrientationType {
  Vertical = 'vertical',
  Horizontal = 'horizontal',
}

const drillDownControls = {
  customizeColumns: [
    {
      name: 'column_config',
      config: {
        type: 'ColumnConfigControl',
        label: t('Customize Metrics'),
        description: t('Further customize each Metrics'),
        width: 400,
        height: 500,
        renderTrigger: true,
        // Override the default layout here so the change only applies to this control
        configFormLayout: {
          ...DEFAULT_CONFIG_FORM_LAYOUT,
          [GenericDataType.Numeric]: [
            {
              tab: t('Metrics Number formatting'),
              children: [['d3NumberFormat']],
            },
          ],
        },
        shouldMapStateToProps() {
          return true;
        },
        mapStateToProps(explore: any, _: any, chart: any) {
          const { colnames: _colnames, coltypes: _coltypes } =
            chart?.queriesResponse?.[0] ?? {};
          const colnames: string[] = _colnames || [];
          const coltypes: GenericDataType[] = _coltypes || [];
          const { colnames: filteredColnames, coltypes: filteredColtypes } =
            colnames.reduce(
              (
                acc: { colnames: string[]; coltypes: GenericDataType[] },
                name: string,
                idx: number,
              ) => {
                if (coltypes[idx] === GenericDataType.Numeric) {
                  acc.colnames.push(name);
                  acc.coltypes.push(coltypes[idx]);
                }
                return acc;
              },
              { colnames: [] as string[], coltypes: [] as GenericDataType[] },
            );

          return {
            columnsPropsObject: {
              colnames: filteredColnames,
              coltypes: filteredColtypes,
            },
          };
          // mapStateToProps(explore: any, _: any, chart: any) {
          //   const { colnames: _colnames, coltypes: _coltypes } =
          //     chart?.queriesResponse?.[0] ?? {};
          //   const colnames: string[] = _colnames || [];
          //   const coltypes: GenericDataType[] = _coltypes || [];
          //   console.log('>>>>>>', colnames, coltypes);
          //   return {
          //     columnsPropsObject: { colnames, coltypes },
          //   };
          // },
        },
      },
    },
  ],

  HidecustomnumberFormatter: [
    {
      name: 'disable_customize_colums',
      config: {
        type: 'CheckboxControl',
        label: t('Disable Customize Colums'),
        renderTrigger: true,
        default: true,
        description: t('A checkbox to make the '),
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
