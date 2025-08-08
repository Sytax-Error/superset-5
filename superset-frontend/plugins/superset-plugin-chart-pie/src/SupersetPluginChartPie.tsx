/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-restricted-syntax */
import React, { useRef, useEffect, useState } from 'react';
import { styled, CategoricalColorNamespace, t } from '@superset-ui/core';
import ChartDataLabels from 'chartjs-plugin-datalabels';
// import * as echarts from 'echarts/core';
// import {
//   TitleComponent,
//   TooltipComponent,
//   LegendComponent,
// } from 'echarts/components';
// import { PieChart } from 'echarts/charts';
// import { Pie } from 'react-chartjs-2';
// import { LabelLayout } from 'echarts/features';
// import { CanvasRenderer } from 'echarts/renderers';
import { useToasts } from 'src/components/MessageToasts/withToasts';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  registerables,
} from 'chart.js';
import MetricsDropdown from 'plugins/helpingMethoads/metricsDropdownNew';
import {
  convertStringFormate,
  quarterAndYear,
  removeUnderscor,
} from 'plugins/helpingMethoads/methods';
import { EChartsOption } from 'echarts/types/dist/shared';
// import { Refs } from '@superset-ui/plugin-chart-echarts/src/types';
import Echart from '../../plugin-chart-echarts/src/components/Echart';
import LOADING_GIF from '../../../src/assets/images/loading.gif';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import {
  EchartsPieLabelType,
  SupersetPluginChartPieProps,
  SupersetPluginChartPieStylesProps,
} from './types';

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartDataLabels,
  ...registerables,
);

export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 40;
// const HALF = 0.5;
const MARGIN_MULTIPLIER = 3;

const LoaderContainer = styled.div`
  ${({ theme }: any) => `
  padding: ${theme.gridUnit * 8}px
    ${theme.gridUnit * 6}px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  `}
`;

const StyledLoader = styled.div`
  ${({ theme }: any) => `
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: ${LOADER_WIDTH}px;
    margin: 0 auto;
    img {
      width: ${SPINNER_WIDTH}px;
    }
    div {
      width: 100%;
      margin-top: ${theme.gridUnit * MARGIN_MULTIPLIER}px;
      text-align: center;
      font-weight: ${theme.typography.weights.normal};
      font-size: ${theme.typography.sizes.l}px;
      color: ${theme.colors.grayscale.light1};
    }

    @media (max-width: 400px) {
      max-width: 100%;
      img {
        width: 30px;
      }
    }
  `}
`;

const Styles = styled.div<SupersetPluginChartPieStylesProps>`
  // padding: ${({ theme }: any) => theme.gridUnit * 4}px;
  // border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height};
  width: ${({ width }: any) => width};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 5px;
  margin-top: 3px;
`;

const LeftContainer = styled.div`
  border-radius: 4px;
  flex-wrap: wrap; // Ensure items wrap if the container is too small
`;
const LegendDiv = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-end;
  overflow: hidden;
  position: relative;
  // padding-top:5px;
  // background-color:red;
`;
const LegendItemmain = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
`;
const LegendItem = styled.div`
  display: flex;
  align-items: center;
  white-space: nowrap;
  position: relative;
  cursor: pointer;
  &:hover {
    // background-color: #f0f0f0; /* Light color on hover */
    opacity: 0.7; /* Adjust opacity on hover */
  }
`;
const LegendColor = styled.div`
  display: flex;
  align-items: center;
  border-width: 1px;
  border-radius: 3px;
  white-space: nowrap;
  position: relative;
  cursor: pointer;
  width: 26px;
  height: 15px;
  background-color: #d3d3d3;
`;
const ValueScroll = styled.div`
  display: flex;
  overflow-x: hidden;
  white-space: nowrap;
  align-content: center;
`;
const ValueText = styled.text`
  color: #000;
  font-weight: 800;
  align-self: center;
`;
const ValueText1 = styled.span`
  color: #000;
  font-weight: 500;
  align-self: center;
`;
const YearText = styled.text`
  font-size: 14px;
  font-weight: bold;
`;

const RightIcon = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-right: 10px;
`;
const RightIconDiv = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  margin-bottom: 3px;
`;
const ButtonDiv = styled.button`
  border-radius: 50px;
  display: flex;
  border-width: 0.5px;
  margin-left: 5px;
  background-color: #fff;
  color: #004594;
  border-width: 0.5px;
  border-color: #004594;
  transition: opacity 0.3s; /* Smooth transition for the opacity */
  &:hover {
    background-color: rgb(136, 181, 231); /* Light color on hover */
    opacity: 0.7; /* Adjust opacity on hover */
  }
`;
const BackButton = styled.span`
  color: 'blue';
  padding-right: 10px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 12px;
  // background-color:red;
  background-color: #004594;
  color: #ffffff;
  padding: 5px;
  margin-right: 5px;
  margin-bottom: 5px;
  transition: background-color 0.3s ease;
  &:hover {
    color: #ffffff; /* Light color on hover */
    opacity: 0.7; /* Adjust opacity on hover */
  }
`;

export default function SupersetPluginChartPie(
  props: SupersetPluginChartPieProps,
) {
  const {
    height,
    width,
    columns,
    colorScheme,
    numberFormatter,
    show_values,
    showLabels,
    currentQuarter,
    finalYear,
    showChartFilter,
    showDrilldownHeader,
    outerRadius,
    donut,
    innerRadius,
    labelType,
    labelLine,
    minShowLabelAngle,
    labelsOutside,
    roseType,
    showLegend,
    rawFormData,
    combinedColumn,
  } = props;

  const { addWarningToast } = useToasts();
  // const refs: Refs = {};

  const [dataValue, setDataValue] = useState<any>([]);
  const [columnValue, setColumnValue] = useState([columns[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);
  const [dynamicKeys, setDynamicKeys] = useState<any>();
  const [defaultBarDataset, setDefaultBarDataset] = useState<any>();
  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const [selectedMetric, setSelectedMetric] = useState('All Indicators');
  const [visibleSegments, setVisibleSegments] = useState<boolean[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  let newFormData = { ...rawFormData, cols: [columns[0]] };

  const quarterValue = columns.filter((item: any) =>
    quarterAndYear.includes(item),
  );

  const processItems = (selectedItems: any, dataValue: any) =>
    dataValue
      .filter((item: any) =>
        selectedItems.every(({ key, value }: any) => item[key] === value),
      )
      .map((item: any) => {
        const newItem = { ...item };
        selectedItems.forEach(({ key }: any) => {
          delete newItem[key]; // remove the keys that are already drilled into
        });
        return newItem;
      });

  const getLatestQuarter = (data: any[], quarterKey: string) => {
    // Sort quarters by year descending, quarter descending
    const sorted = [...data].sort((a, b) => {
      const getYear = (str: string) => str?.split(' ')[1] || '';
      const getQuarter = (str: string) =>
        str?.split('Q')[1]?.split('(')[0] || '';

      const yearA = getYear(a[quarterKey]);
      const yearB = getYear(b[quarterKey]);
      const quarterA = getQuarter(a[quarterKey]);
      const quarterB = getQuarter(b[quarterKey]);

      if (yearA && yearB) {
        if (yearA === yearB) {
          return quarterB.localeCompare(quarterA);
        }
        return yearB.localeCompare(yearA);
      }
      return 0;
    });

    // Return the quarter string of the first (latest) item
    return sorted.length > 0 ? sorted[0][quarterKey] : null;
  };
  const handleMetrics = (childData: any) => {
    const isMetricMatched = rawFormData?.metrics.filter((item: any) => {
      if (showChartFilter) {
        if (item.label !== undefined) {
          if (item.label === childData) {
            return item;
          }
        } else if (item === childData) {
          return item;
        }
      }
    });

    if (showChartFilter) {
      if (childData !== 'All Indicators') {
        newFormData.metrics = isMetricMatched;
      } else {
        newFormData = { ...rawFormData, cols: [columns[0]] };
      }
    }

    if (combinedColumn) {
      const quarterColumn = combinedColumn;
      const isDuplicate = newFormData.cols.some(
        (col: any) =>
          (typeof col === 'string' && col === quarterColumn) ||
          (typeof col === 'object' &&
            col?.column_name === quarterColumn?.column_name) ||
          (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
      );

      if (!isDuplicate) {
        newFormData.cols = [...newFormData.cols, quarterColumn];
      }
    }

    return newFormData;
  };

  const handleManageQuarters = (updatedMatchedItems: any) => {
    let a = updatedMatchedItems;
    const colsLength = columns.length;
    if (colsLength > 1 && currentQuarter && combinedColumn) {
      const quarterKey = combinedColumn;

      const isQuarterAvailable = a.every(
        (item: any) => quarterKey in item && item[quarterKey],
      );

      if (isQuarterAvailable) {
        const quarterToFilter =
          currentQuarter === true
            ? getLatestQuarter(a, quarterKey)
            : currentQuarter;

        const sortedData = [...a].sort((a, b) => {
          const getYear = (str: string) => str?.split(' ')[1] || '';
          const getQuarter = (str: string) =>
            str?.split('Q')[1]?.split('(')[0] || '';

          const yearA = getYear(a[quarterKey]);
          const yearB = getYear(b[quarterKey]);
          const quarterA = getQuarter(a[quarterKey]);
          const quarterB = getQuarter(b[quarterKey]);

          if (yearA && yearB) {
            if (yearA === yearB) {
              return quarterB.localeCompare(quarterA);
            }
            return yearB.localeCompare(yearA);
          }
          return 0;
        });

        if (quarterToFilter) {
          a = sortedData.filter(item => item[quarterKey] === quarterToFilter);
        } else {
          a = sortedData;
        }
      }
    }
    return a;
  };
  const handleApiCalling = (
    newFormData: any,
    selectedItems: any,
    columnValue: any,
  ) => {
    if (newFormData?.cols !== undefined) {
      if (selectedMetric !== 'All Indicators') {
        handleMetrics(selectedMetric);
      }
      setIsLoading(true);
      getChartDataRequest({
        formData: newFormData,
      })
        .then(({ json }: any) => {
          const datavalue = json?.result[0]?.data;

          const newData = datavalue?.map((item: any) => {
            const newObj = { ...item };
            for (const key in newObj) {
              if (Object.hasOwnProperty.call(newObj, key)) {
                const value = newObj[key];
                if (value !== null) {
                  if (typeof value === 'object' && value?.c) {
                    newObj[key] = value?.c[0];
                  }
                }
                if (value === null) {
                  newObj[key] = null;
                }
              }
            }
            return newObj;
          });

          if (selectedItems.length > 0) {
            const updated = processItems(selectedItems, newData);

            const col = columnValue[columnValue.length - 1];


            // updated.sort((a: any, b: any) => a[col]?.localeCompare(b[col]));
            updated.sort((a: any, b: any) =>
              String(a[col] || '')?.localeCompare(String(b[col] || '')),
            );
            const a = handleManageQuarters(updated);

            setDataValue(a);
            setConvertedData(a);
            setVisibleSegments(new Array(a.length).fill(true));
          } else {
            newData.sort((a: any, b: any) =>
              String(a[columns[0]] || '')?.localeCompare(
                String(b[columns[0]] || ''),
              ),
            );

            const abc = handleManageQuarters(newData);
            setDataValue(abc);
            setConvertedData(abc);
            setVisibleSegments(new Array(abc.length).fill(true));
          }
        })
        .catch((error: string) => {
          addWarningToast(error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  useEffect(() => {
    if (combinedColumn) {
      const quarterColumn = combinedColumn;
      const isDuplicate = newFormData.cols.some(
        (col: any) =>
          (typeof col === 'string' && col === quarterColumn) ||
          (typeof col === 'object' &&
            col?.column_name === quarterColumn?.column_name) ||
          (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
      );

      if (!isDuplicate) {
        newFormData.cols = [...newFormData.cols, quarterColumn];
      }
    }

    handleApiCalling(newFormData, selectedItems, columnValue);
  }, [currentQuarter, showChartFilter]);

  const columnsValue = columns;

  const elementClicked = (key: any, value: any) => {
    const atLevel = columnsValue?.indexOf(key);
    const newArr = columnsValue.slice(0, atLevel + 2);
    setColumnValue(newArr);
    newFormData.cols = newArr;

    if (combinedColumn) {
      const quarterColumn = combinedColumn;
      const isDuplicate = newFormData.cols.some(
        (col: any) =>
          (typeof col === 'string' && col === quarterColumn) ||
          (typeof col === 'object' &&
            col?.column_name === quarterColumn?.column_name) ||
          (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
      );

      if (!isDuplicate) {
        newFormData.cols = [...newFormData.cols, quarterColumn];
      }
    }

    if (atLevel < columnsValue.length - 1) {
      const newItem: any = { value, key };
      const a = [...selectedItems, newItem];
      handleApiCalling(newFormData, a, newArr);
      setSelectedItems(a);
    }
  };

  const handleBack = () => {
    if (selectedItems.length > 1) {
      const previousSelectedIndex = selectedItems.length - 1;
      const newArr = columnsValue.slice(0, previousSelectedIndex + 1);
      setColumnValue(newArr);
      newFormData.cols = newArr;

      if (combinedColumn) {
        const quarterColumn = combinedColumn;
        const isDuplicate = newFormData.cols.some(
          (col: any) =>
            (typeof col === 'string' && col === quarterColumn) ||
            (typeof col === 'object' &&
              col?.column_name === quarterColumn?.column_name) ||
            (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
        );

        if (!isDuplicate) {
          newFormData.cols = [...newFormData.cols, quarterColumn];
        }
      }

      selectedItems.pop(previousSelectedIndex);
      setSelectedItems(selectedItems);
      handleApiCalling(newFormData, selectedItems, newArr);
    } else if (selectedItems.length === 1) {
      setSelectedItems([]);
      const newArr = columnsValue.slice(0, 1);
      setColumnValue(newArr);
      newFormData = {
        ...rawFormData,
        cols: [columns[0]],
      };

      if (combinedColumn) {
        const quarterColumn = combinedColumn;

        const isDuplicate = newFormData.cols.some(
          (col: any) =>
            (typeof col === 'string' && col === quarterColumn) ||
            (typeof col === 'object' &&
              col?.column_name === quarterColumn?.column_name) ||
            (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
        );

        if (!isDuplicate) {
          newFormData.cols = [...newFormData.cols, quarterColumn];
        }
      }

      handleApiCalling(newFormData, [], newArr);
    }
  };

  const getSelectedMatricValue = (childData: any) => {
    setSelectedMetric(childData);
  };

  useEffect(() => {
    newFormData = { ...rawFormData, cols: [columns[0]] };

    if (combinedColumn) {
      const quarterColumn = combinedColumn;
      const isDuplicate = newFormData.cols.some(
        (col: any) =>
          (typeof col === 'string' && col === quarterColumn) ||
          (typeof col === 'object' &&
            col?.column_name === quarterColumn?.column_name) ||
          (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
      );

      if (!isDuplicate) {
        newFormData.cols = [...newFormData.cols, quarterColumn];
      }
    }

    setSelectedItems([]);
    setColumnValue([columns[0]]);
    handleApiCalling(newFormData, [], [columns[0]]);
  }, [selectedMetric]);

  useEffect(() => {
    if (!dataValue?.length || !rawFormData) return;

    const { metrics = [] } = rawFormData;

    // Extract metric labels from rawFormData.metrics
    const metricLabels = metrics
      .map((metric: any) => {
        if (typeof metric === 'string') return metric;
        if (typeof metric === 'object' && metric.label) return metric.label;
        return null;
      })
      .filter(Boolean); // remove null/undefined

    // Get all keys from first row of data
    const allKeys = Object.keys(dataValue[0]);

    // Filter keys that are in metric labels
    const dynamicKeys = allKeys.filter(
      key =>
        typeof dataValue[0][key] === 'number' && metricLabels.includes(key),
    );

    setDynamicKeys(dynamicKeys);
  }, [dataValue, rawFormData]);

  const handleColorMapedState = (convertedData: any[]) => {
    const stateColorMap: Record<string, string> = {};
    convertedData?.forEach((entry: any, index: number) => {
      const labelKey = Object.keys(entry).find(
        key =>
          (typeof entry[key] === 'string' && entry[key].trim() !== '') ||
          typeof entry[key] === 'number',
      );
      const labelValue = labelKey ? entry[labelKey] : '';

      if (labelValue !== undefined && labelValue !== null) {
        stateColorMap[labelValue.toString()] =
          colorScale.colors[index % colorScale.colors.length];
      }
    });

    return stateColorMap; // not an array
  };

  const colorMapedWithStates = handleColorMapedState(convertedData);

  useEffect(() => {
    if (dynamicKeys) {
      let a = dynamicKeys;

      if (
        Array.isArray(dynamicKeys) &&
        quarterValue?.length &&
        columns.length > 1
      ) {
        const filteredKeys = dynamicKeys.filter(key => key !== quarterValue[0]);
        a = [...filteredKeys, quarterValue[0]];
      }
      const dynamicDatasetsForBar1 = a?.map((key: any) => ({
        label: key,
        data: convertedData?.map((item: any) => {
          const a = Object.keys(item);

          let b;
          a?.map(item1 => {
            if (item1 === key) {
              b = item[key];
            }
          });
          return b;
        }),
        borderWidth: 0,
        backgroundColor: convertedData?.map((item: any) => {
          const labelKey = Object.keys(item).find(
            key =>
              (typeof item[key] === 'string' && item[key]?.trim() !== '') ||
              typeof item[key] === 'number',
          );
          const labelValue = item[labelKey ?? ''];
          return colorMapedWithStates[labelValue?.toString()] || '#ccc'; // fallback color
        }),
      }));
      setDefaultBarDataset(dynamicDatasetsForBar1);
    }
  }, [dynamicKeys, convertedData, show_values, dataValue]);

  function getResponsiveFontSize(
    width: number,
    height: number,
    baseFontSize = 12,
  ): number {
    const minDimension = Math.min(width, height);

    // You can tune this scaling factor as per your UI
    const scaleFactor = minDimension / 300; // 300 is an arbitrary baseline

    // Clamp the font size to avoid it going too small or too large
    const fontSize = Math.max(
      8,
      Math.min(baseFontSize * scaleFactor, baseFontSize),
    );

    return fontSize;
  }
  const fontSize = getResponsiveFontSize(width, height);

  const handleChartOptions = (chartData: any): EChartsOption => {
    if (
      !chartData ||
      !Array.isArray(chartData.labels) ||
      !Array.isArray(chartData.datasets) ||
      chartData.datasets.length === 0
    ) {
      return {};
    }

    const series = chartData.datasets.map((dataset: any) => {
      const pieData = chartData.labels.map((label: string, i: number) => ({
        name: label,
        value: dataset.data[i] ?? 0,
        itemStyle: {
          color: dataset.backgroundColor?.[i] || undefined, // Add this line
        },
      }));

      return {
        name: dataset.label,
        type: 'pie',
        radius: [`${donut ? innerRadius : 0}%`, `${outerRadius}%`],
        animation: false,
        roseType: roseType || undefined,
        avoidLabelOverlap: true,
        center: ['50%', '50%'],
        minShowLabelAngle: minShowLabelAngle ?? 0,
        labelLine:
          labelsOutside && labelLine ? { show: true } : { show: false },
        label: {
          show: !!showLabels,
          position: labelsOutside ? 'outer' : 'inner',
          alignTo: labelsOutside ? 'none' : undefined,
          bleedMargin: labelsOutside ? 5 : undefined,
          fontSize,
          fontWeight: '500',
          color: '#000000',
          formatter: (params: any) => {
            const { name, value } = params;

            const formatted = numberFormatter(value);
            switch (labelType) {
              case EchartsPieLabelType.Key:
                return name;
              case EchartsPieLabelType.Value:
                return formatted;
              case EchartsPieLabelType.KeyValue:
              default:
                return `${name}: ${formatted}`;
            }
          },
        },
        emphasis: {
          label: {
            show: showLabels?true:false,
            fontWeight: 'bold',
          },
        },
        data: pieData,
      };
    });

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const { name, value } = params;
          const formattedValue = numberFormatter(value);
          switch (labelType) {
            case 'key':
              return name;
            case 'value':
              return formattedValue;
            case 'key_value':
            default:
              return `${name}: ${formattedValue} `;
          }
        },
      },
      legend: {
        show: false,
      },
      series,
    };
  };
  const eventHandlers = {
    click: (params: any) => {
      const label = params.data.name;
      const { value } = params;

      if (!label || value == null || value === 0) return;

      dataValue?.forEach((item: any) => {
        columns?.forEach((col: string) => {
          if (item[col] === label) {
            elementClicked(col, label);
          }
        });
      });
    },
  };

  const years = dataValue?.map((item: any) => {
    const regex = /\d{4}-\d{2}/;
    const match = item?.quarter_year?.match(regex);
    return match ? match[0] : null;
  });
  const uniqueYears = [...new Set(years?.filter((year: any) => year !== null))];

  const selectedItemLastIndex = selectedItems.length;
  const removeUnderscorText = removeUnderscor(
    columnValue[selectedItemLastIndex],
  );
  const lastColumnstringFomation = convertStringFormate(removeUnderscorText);

  const chartData = {
    labels: convertedData?.map((item: any) => {
      // 1. Primary label: from cols[0] (if available)
      const primaryKey = rawFormData?.cols?.[0];
      const primaryLabel =
        primaryKey && item[primaryKey] !== undefined ? item[primaryKey] : '';

      // 2. Fallback: first string or number key
      const fallbackKey = Object.keys(item).find(
        key =>
          (typeof item[key] === 'string' && item[key].trim() !== '') ||
          typeof item[key] === 'number',
      );
      const fallbackLabel = fallbackKey ? item[fallbackKey] : '';

      // 3. Optional combination label (e.g. FinYear, district)
      const combinedValue =
        combinedColumn && item[combinedColumn] ? item[combinedColumn] : '';

      // 4. Return combined label if both are non-empty and different
      if (
        combinedValue &&
        fallbackLabel &&
        combinedValue.toString().toLowerCase() !==
          fallbackLabel.toString().toLowerCase()
      ) {
        return `${fallbackLabel} ${combinedValue}`;
      }

      // 5. Fallback logic
      return primaryLabel || fallbackLabel || '';
    }),
    datasets: defaultBarDataset,
  };

  const filteredDataForChart = {
    labels:
      chartData.labels?.filter(
        (_: any, index: any) => visibleSegments[index],
      ) || [],
    datasets:
      chartData.datasets?.map((dataset: any) => ({
        ...dataset,
        data:
          dataset.data?.filter(
            (_: any, index: any) => visibleSegments[index],
          ) || [],
        backgroundColor:
          dataset.backgroundColor?.filter(
            (_: any, index: any) => visibleSegments[index],
          ) || [],
      })) || [],
  };

  const scrollLeft = () => {
    const container = document.querySelector('.legend-scroll');
    container?.scrollBy({ left: -100, behavior: 'smooth' });
  };

  const scrollRight = () => {
    const container = document.querySelector('.legend-scroll');
    container?.scrollBy({ left: 100, behavior: 'smooth' });
  };

  const handleLegendToggle = (index: any) => {
    setVisibleSegments(prevState => {
      const newState = [...prevState];
      newState[index] = !newState[index];
      return newState;
    });
  };

  const showAllLegends = () => {
    setVisibleSegments(Array(chartData?.labels?.length).fill(true));
  };

  const hideAllLegends = () => {
    setVisibleSegments(Array(chartData?.labels?.length).fill(false));
  };
  const customDivRef = useRef<HTMLDivElement>(null);

  // Avoid mutating shared `refs` directly
  const localRefs = {
    divRef: customDivRef,
  };
  

  return (
    <Styles
    ref={customDivRef}

      // ref={divRef}
      // boldText={props.boldText}
      height={height}
      width={width}
    >

      {defaultBarDataset && dataValue.length > 0 && !isLoading ? (
        <div >  
          <Header >
            <LeftContainer style={{ width: '80%' }}>
              {columnValue.length > 1 && (
                <BackButton style={{ fontSize }} onClick={() => handleBack()}>
                  {'< Back'}
                </BackButton>
              )}
              {finalYear === true ? (
                <YearText>
                  {uniqueYears?.map((year, index) => (
                    <span style={{ marginRight: 4 }} key={index}>
                      {year}
                    </span>
                  ))}
                </YearText>
              ) : null}

              {showDrilldownHeader ? (
                <>
                  {selectedItems?.length > 0 ? (
                    <ValueScroll className="legend-scroll">
                      {selectedItems?.map((item: any, i: any) => {
                        const underscorRemove = removeUnderscor(item.key);
                        const fomatedText =
                          convertStringFormate(underscorRemove);
                        return (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              marginRight: 10,
                            }}
                            key={i}
                          >
                            <ValueText
                              key={i}
                              style={{ fontSize: fontSize, marginRight: 5 }}
                            >
                              {fomatedText}:
                            </ValueText>
                            <ValueText1 style={{ fontSize: fontSize }}>
                              {item.value}
                            </ValueText1>
                            <ValueText1
                              style={{
                                fontSize: fontSize,
                                margin:
                                  selectedItems.length - 1 !== i ? '0 10px' : 0,
                              }}
                            >
                              {selectedItems.length - 1 !== i ? ' > ' : null}
                            </ValueText1>
                          </div>
                        );
                      })}
                      <ValueText1 style={{ margin: '0 10px', fontSize: fontSize }}>
                        {'>'}
                      </ValueText1>
                      <ValueText1
                        style={{ fontWeight: 'bold', fontSize: fontSize }}
                      >
                        {lastColumnstringFomation}
                      </ValueText1>
                      {/* </SelectedValueText> */}
                      {/* </ValueDiv> */}
                    </ValueScroll>
                  ) : (
                    <ValueText style={{ fontWeight: 'bold', fontSize: fontSize }}>
                      {lastColumnstringFomation}
                    </ValueText>
                  )}
                </>
              ) : (
                <ValueText style={{ fontWeight: 'bold', fontSize: fontSize }}>
                  {lastColumnstringFomation}
                </ValueText>
              )}
            </LeftContainer>
            <RightIcon>
              {columnValue?.length > 1 && (
                <RightIconDiv>
                  <ButtonDiv style={{ fontSize: fontSize }} onClick={scrollLeft}>
                    &lt;
                  </ButtonDiv>
                  <ButtonDiv style={{ fontSize: fontSize }} onClick={scrollRight}>
                    &gt;
                  </ButtonDiv>
                </RightIconDiv>
              )}
            </RightIcon>
          </Header>

          {showChartFilter && convertedData.length > 0 && defaultBarDataset && (
            <MetricsDropdown
              formData={rawFormData}
              showChartFilter={showChartFilter}
              getSelectedMatricValue={getSelectedMatricValue}
              selectedMetricValue={selectedMetric}
            />
          )}

          {showLegend && !isLoading && (
            <LegendDiv>
              <ValueScroll className="legend-scroll">
                <LegendItemmain>
                  {chartData?.labels?.map((label: any, index: any) => (
                    <LegendItem
                      key={index}
                      onClick={() => handleLegendToggle(index)}
                    >
                      <LegendColor
                        style={{
                          backgroundColor: visibleSegments[index]
                            ? colorMapedWithStates[label]
                            : '#D3D3D3',
                        }}
                      />
                      <span
                        style={{
                          marginRight: 5,
                          marginLeft: 5,
                          cursor: 'pointer',
                          color: visibleSegments[index] ? '#000' : 'gray',
                          fontSize: fontSize,
                        }}
                      >
                        {label}
                      </span>
                    </LegendItem>
                  ))}
                </LegendItemmain>
              </ValueScroll>
              <ButtonDiv style={{ fontSize: fontSize }} onClick={scrollLeft}>
                &lt;
              </ButtonDiv>
              <ButtonDiv style={{ fontSize: fontSize }} onClick={scrollRight}>
                &gt;
              </ButtonDiv>
              <ButtonDiv
                style={{ fontSize: fontSize }}
                onClick={showAllLegends}
              >
                All
              </ButtonDiv>
              <ButtonDiv
                style={{ marginRight: 10, fontSize: fontSize }}
                onClick={hideAllLegends}
              >
                Ivn
              </ButtonDiv>
            </LegendDiv>
          )}

          <Echart
            refs={localRefs}
            height={height - 50}
            width={width}
            echartOptions={handleChartOptions(filteredDataForChart)}
            selectedValues={selectedItems} // or your selected values
            eventHandlers={eventHandlers}
          />
        </div>
      ) : (
        <LoaderContainer>
          <StyledLoader>
            <img alt={ALT_LOADING} src={LOADING_GIF} />
            <div>{REFRESHING}</div>
          </StyledLoader>
        </LoaderContainer>
      )}
    </Styles>
  );
}
