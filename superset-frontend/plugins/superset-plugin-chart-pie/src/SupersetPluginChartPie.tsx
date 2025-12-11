/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable consistent-return */
/* eslint-disable array-callback-return */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-restricted-syntax */
import React, {
  useRef,
  useEffect,
  useState,
  useMemo,
  useCallback,
} from 'react';
import { styled, CategoricalColorNamespace, t } from '@superset-ui/core';
import ChartDataLabels from 'chartjs-plugin-datalabels';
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
    drillDownUpto,
  } = props;

  const { addWarningToast } = useToasts();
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

    return sorted.length ? sorted[0][quarterKey] : null;
  };

  const handleMetrics = useCallback(
    (childData: any) => {
      let updatedFormData = { ...newFormData };

      const isMetricMatched = rawFormData?.metrics.filter((item: any) => {
        if (showChartFilter) {
          return item?.label ? item.label === childData : item === childData;
        }
        return false;
      });

      if (showChartFilter) {
        if (childData !== 'All Indicators') {
          updatedFormData.metrics = isMetricMatched;
        } else {
          updatedFormData = { ...rawFormData, cols: [columns[0]] };
        }
      }

      if (combinedColumn) {
        const quarterColumn = combinedColumn;

        const isDuplicate = updatedFormData.cols.some((col: any) =>
          typeof col === 'string'
            ? col === quarterColumn
            : col?.column_name === quarterColumn?.column_name,
        );

        if (!isDuplicate) {
          updatedFormData.cols = [...updatedFormData.cols, quarterColumn];
        }
      }

      return updatedFormData;
    },
    [rawFormData, newFormData, showChartFilter, columns, combinedColumn],
  );

  const handleManageQuarters = useCallback(
    (updatedMatchedItems: any[]) => {
      let result = updatedMatchedItems;
      const colsLength = columns.length;

      if (colsLength > 1 && currentQuarter && combinedColumn) {
        const quarterKey = combinedColumn;

        const isQuarterAvailable = result.every(
          item => quarterKey in item && item[quarterKey],
        );

        if (isQuarterAvailable) {
          const quarterToFilter =
            currentQuarter === true
              ? getLatestQuarter(result, quarterKey)
              : currentQuarter;

          const sortedData = [...result].sort((a, b) => {
            const getYear = (str: string) => str?.split(' ')[1] || '';
            const getQuarter = (str: string) =>
              str?.split('Q')[1]?.split('(')[0] || '';

            const yearA = getYear(a[quarterKey]);
            const yearB = getYear(b[quarterKey]);
            const quarterA = getQuarter(a[quarterKey]);
            const quarterB = getQuarter(b[quarterKey]);

            if (yearA && yearB) {
              if (yearA === yearB) return quarterB.localeCompare(quarterA);
              return yearB.localeCompare(yearA);
            }
            return 0;
          });

          result = quarterToFilter
            ? sortedData.filter(item => item[quarterKey] === quarterToFilter)
            : sortedData;
        }
      }

      return result;
    },
    [columns.length, currentQuarter, combinedColumn, getLatestQuarter],
  );

  const processItemList = useCallback(
    (selectedItems: any, data: any[]) => processItems(selectedItems, data),
    [],
  );

  const manageQuarters = useCallback(
    (arr: any[]) => handleManageQuarters(arr),
    [],
  );

  const transformApiData = useCallback(
    (datavalue: any[]) =>
      datavalue.map((item: any) => {
        const newObj = { ...item };

        for (const key in newObj) {
          if (!Object.prototype.hasOwnProperty.call(newObj, key)) continue;

          const value = newObj[key];

          if (value !== null && typeof value === 'object' && value?.c) {
            newObj[key] = value.c[0];
          } else if (value === null) {
            newObj[key] = null;
          }
        }

        return newObj;
      }),
    [],
  );

  const handleApiCalling = useCallback(
    (newFormData: any, selectedItems: any, columnValue: any) => {
      if (newFormData?.cols === undefined) return;

      if (selectedMetric !== 'All Indicators') {
        handleMetrics(selectedMetric);
      }

      setIsLoading(true);

      getChartDataRequest({ formData: newFormData })
        .then(({ json }: any) => {
          const datavalue = json?.result[0]?.data ?? [];

          const newData = transformApiData(datavalue);

          let finalData = [];

          if (selectedItems.length > 0) {
            const updated = processItemList(selectedItems, newData);

            const col = columnValue[columnValue.length - 1];

            updated.sort((a: any, b: any) =>
              String(a[col] || '').localeCompare(String(b[col] || '')),
            );

            finalData = manageQuarters(updated);
          } else {
            const sorted = [...newData].sort((a: any, b: any) =>
              String(a[columns[0]] || '').localeCompare(
                String(b[columns[0]] || ''),
              ),
            );

            finalData = manageQuarters(sorted);
          }

          setDataValue(finalData);
          setConvertedData(finalData);
          setVisibleSegments(new Array(finalData.length).fill(true));
        })
        .catch((error: string) => {
          addWarningToast(error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    },
    [
      selectedMetric,
      transformApiData,
      processItemList,
      manageQuarters,
      columns,
    ],
  );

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

  const buildUpdatedFormData = useCallback(
    (cols: any[]) => {
      let updated = { ...newFormData, cols };

      if (combinedColumn) {
        const quarterColumn = combinedColumn;

        const isDuplicate = updated.cols.some(
          (col: any) =>
            (typeof col === 'string' && col === quarterColumn) ||
            (typeof col === 'object' &&
              col?.column_name === quarterColumn?.column_name),
        );

        if (!isDuplicate) {
          updated = { ...updated, cols: [...updated.cols, quarterColumn] };
        }
      }

      return updated;
    },
    [newFormData, combinedColumn],
  );

  const elementClicked = useCallback(
    (key: any, value: any) => {
      const atLevel = columnsValue.indexOf(key);
      const newArr = columnsValue.slice(0, atLevel + 2);

      // Update UI column state
      setColumnValue(newArr);

      // Build safe formData (no mutation!)
      const updatedForm = buildUpdatedFormData(newArr);

      // Only proceed if not at the final drilldown level
      if (atLevel < columnsValue.length - 1) {
        const newItem = { value, key };

        const updatedSelectedItems = [...selectedItems, newItem];

        // Update selection state
        setSelectedItems(updatedSelectedItems);

        // API call
        handleApiCalling(updatedForm, updatedSelectedItems, newArr);
      }
    },
    [columnsValue, selectedItems, handleApiCalling, buildUpdatedFormData],
  );

  const handleBack = useCallback(() => {
    const len = selectedItems.length;

    // Case 1: More than one selected item → step back one level
    if (len > 1) {
      const newArr = columnsValue.slice(0, len); // keep one less level
      setColumnValue(newArr);
      const updatedForm = buildUpdatedFormData(newArr);
      // Remove last selected drill option (IMMUTABLE)
      const updatedSelected = selectedItems.slice(0, len - 1);
      setSelectedItems(updatedSelected);
      handleApiCalling(updatedForm, updatedSelected, newArr);
      return;
    }

    // Case 2: Exactly one selected item → reset to base level
    if (len === 1) {
      setSelectedItems([]);
      const newArr = columnsValue.slice(0, 1);
      setColumnValue(newArr);
      // Reset formData (IMMUTABLE)
      let baseForm = {
        ...rawFormData,
        cols: [columns[0]],
      };
      baseForm = buildUpdatedFormData(baseForm.cols);
      handleApiCalling(baseForm, [], newArr);
    }
  }, [
    selectedItems,
    columnsValue,
    rawFormData,
    columns,
    buildUpdatedFormData,
    handleApiCalling,
  ]);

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

  const handleColorMapedState = useCallback(
    (convertedData: any[]) => {
      const stateColorMap: Record<string, string> = {};
      convertedData?.forEach((entry: any, index: number) => {
        const labelKeys = Object.keys(entry).filter(key => {
          const value = entry[key];
          return typeof value === 'string' && value.trim() !== '';
        });
        const combinedColumn = labelKeys.map(key => entry[key]).join(' ');

        if (combinedColumn !== undefined && combinedColumn !== null) {
          stateColorMap[combinedColumn.toString()] =
            colorScale.colors[index % colorScale.colors.length];
        }
      });

      return stateColorMap; // not an array
    },
    [colorScale],
  );

  const colorMapedWithStates = useMemo(
    () => handleColorMapedState(convertedData),
    [convertedData],
  );

  useEffect(() => {
    if (dynamicKeys) {
      let a = dynamicKeys;

      if (
        Array.isArray(dynamicKeys) &&
        quarterValue?.length &&
        columns.length > 1 &&
        combinedColumn
      ) {
        const filteredKeys = dynamicKeys.filter(key => key !== quarterValue[0]);
        a = [...filteredKeys, combinedColumn];
      }
      const dynamicDatasetsForBar1 = a?.map((key: any) => ({
        label: key,
        data: convertedData?.map((item: any) => {
          const matched = Object.keys(item).find(k => k === key);
          return item[matched ?? ''] ?? 0;
        }),
        borderWidth: 0,
        backgroundColor: convertedData?.map((item: any) => {
          const labelKeys = Object.keys(item).filter(key => {
            const value = item[key];
            return typeof value === 'string' && value.trim() !== '';
          });
          const combinedColumn = labelKeys.map(key => item[key]).join(' ');

          return colorMapedWithStates[combinedColumn?.toString()] || '#ccc'; // fallback color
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
    const scaleFactor = minDimension / 300; // 300 is an arbitrary baseline
    const fontSize = Math.max(
      8,
      Math.min(baseFontSize * scaleFactor, baseFontSize),
    );

    return fontSize;
  }
  const fontSize = getResponsiveFontSize(width, height);

  const columnLastIndex = columnValue.length - 1;
  const lastStatFound = columnValue[columnLastIndex]?.toLowerCase();

  let isBarClickable: any = false;
  if (drillDownUpto === 'Default value') {
    if (columns[columns.length - 1] === lastStatFound) {
      isBarClickable = true;
    }
  } else if (drillDownUpto === lastStatFound) {
    isBarClickable = true;
  }

  const eventHandlers = useMemo(
    () => ({
      click: (params: any) => {
        const label = params.data.name;
        const { value } = params;

        if (!label || value == null || value === 0) return;

        dataValue?.forEach((item: any) => {
          columns?.forEach((col: string) => {
            const combinedLabel = combinedColumn
              ? `${item[col]} ${item[combinedColumn]}`
              : item[col];

            if (combinedLabel === label && !isBarClickable) {
              elementClicked(col, item[col]);
            }
          });
        });
      },
    }),
    [dataValue, columns, combinedColumn, isBarClickable, elementClicked],
  );

  const years = useMemo(() => {
    if (!dataValue) return [];

    return dataValue.map((item: any) => {
      const regex = /\d{4}-\d{2}/;
      const match = item?.quarter_year?.match(regex);
      return match ? match[0] : null;
    });
  }, [dataValue]);

  const uniqueYears = [...new Set(years?.filter((year: any) => year !== null))];

  const handleString = (string: string) => {
    const underscorRemove = removeUnderscor(string);
    return convertStringFormate(underscorRemove);
  };

  const selectedItemLastIndex = selectedItems.length;

  const lastColumnstringFomation = handleString(
    columnValue[selectedItemLastIndex],
  );

  const chartData = useMemo(() => {
    if (!convertedData) return { labels: [], datasets: [] };

    return {
      labels: convertedData.map((item: any) => {
        const primaryKey = rawFormData?.cols?.[0];
        const primaryLabel =
          primaryKey && item[primaryKey] !== undefined ? item[primaryKey] : '';

        const fallbackKey = Object.keys(item).find(
          key =>
            (typeof item[key] === 'string' && item[key].trim() !== '') ||
            typeof item[key] === 'number',
        );
        const fallbackLabel = fallbackKey ? item[fallbackKey] : '';

        const combinedValue =
          combinedColumn && item[combinedColumn] ? item[combinedColumn] : '';

        if (
          combinedValue &&
          fallbackLabel &&
          combinedValue.toString().toLowerCase() !==
            fallbackLabel.toString().toLowerCase()
        ) {
          return `${fallbackLabel} ${combinedValue}`;
        }

        return primaryLabel || fallbackLabel || '';
      }),
      datasets: defaultBarDataset,
    };
  }, [convertedData, rawFormData, combinedColumn, defaultBarDataset]);

  const filteredDataForChart = useMemo(() => {
    if (!chartData) return { labels: [], datasets: [] };

    return {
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
  }, [chartData, visibleSegments]);

  const chartOptions: EChartsOption = useMemo(() => {
    if (!filteredDataForChart || filteredDataForChart.datasets.length === 0)
      return {};

    const series = filteredDataForChart.datasets.map((dataset: any) => {
      const pieData = filteredDataForChart.labels.map(
        (label: string, i: number) => ({
          name: label,
          value: dataset.data[i] ?? 0,
          itemStyle: { color: dataset.backgroundColor?.[i] },
        }),
      );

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
        emphasis: { label: { show: !!showLabels, fontWeight: 'bold' } },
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
              return `${name}: ${formattedValue}`;
          }
        },
      },
      legend: { show: false },
      series,
    };
  }, [
    filteredDataForChart,
    donut,
    innerRadius,
    outerRadius,
    roseType,
    labelsOutside,
    labelLine,
    showLabels,
    fontSize,
    labelType,
  ]);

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
    <Styles ref={customDivRef} height={height} width={width}>
      <div>
        <Header>
          <LeftContainer style={{ display: 'flex', flexDirection: 'row' }}>
            {columnValue.length > 1 && (
              <BackButton style={{ fontSize }} onClick={() => handleBack()}>
                Back to
                <BackButton
                  style={{
                    fontWeight: 'bold',
                    fontSize,
                  }}
                >
                  {handleString(columnValue[columnValue.length - 2])}
                </BackButton>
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
                      const fomatedText = handleString(item.key);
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
                            style={{ fontSize, marginRight: 5 }}
                          >
                            {fomatedText}:
                          </ValueText>
                          <ValueText1 style={{ fontSize }}>
                            {item.value}
                          </ValueText1>
                          <ValueText1
                            style={{
                              fontSize,
                              margin:
                                selectedItems.length - 1 !== i ? '0 10px' : 0,
                            }}
                          >
                            {selectedItems.length - 1 !== i ? ' > ' : null}
                          </ValueText1>
                        </div>
                      );
                    })}
                    <ValueText1 style={{ margin: '0 10px', fontSize }}>
                      {'>'}
                    </ValueText1>
                    <ValueText1
                      style={{
                        fontWeight: 'bold',
                        fontSize,
                        textDecoration: 'underline',
                      }}
                    >
                      {lastColumnstringFomation}
                    </ValueText1>
                  </ValueScroll>
                ) : (
                  <ValueText
                    style={{
                      fontWeight: 'bold',
                      fontSize,
                    }}
                  >
                    {lastColumnstringFomation}
                  </ValueText>
                )}
              </>
            ) : (
              <ValueScroll className="legend-scroll">
                <ValueText style={{ fontWeight: 'bold', fontSize }}>
                  {lastColumnstringFomation}
                </ValueText>
              </ValueScroll>
            )}
          </LeftContainer>
        </Header>

        {showChartFilter && convertedData.length > 0 && defaultBarDataset && (
          <div style={{ maxWidth: '30%' }}>
            <MetricsDropdown
              formData={rawFormData}
              showChartFilter={showChartFilter}
              getSelectedMatricValue={getSelectedMatricValue}
              selectedMetricValue={selectedMetric}
            />
          </div>
        )}
        <div
          style={{
            width,
            height: height - 60,
          }}
        >
          {!isLoading ? (
            <>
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
                              fontSize,
                            }}
                          >
                            {label}
                          </span>
                        </LegendItem>
                      ))}
                    </LegendItemmain>
                  </ValueScroll>
                  <ButtonDiv style={{ fontSize }} onClick={scrollLeft}>
                    &lt;
                  </ButtonDiv>
                  <ButtonDiv style={{ fontSize }} onClick={scrollRight}>
                    &gt;
                  </ButtonDiv>
                  <ButtonDiv style={{ fontSize }} onClick={showAllLegends}>
                    All
                  </ButtonDiv>
                  <ButtonDiv
                    style={{ marginRight: 10, fontSize }}
                    onClick={hideAllLegends}
                  >
                    Ivn
                  </ButtonDiv>
                </LegendDiv>
              )}
              {convertedData.length !== 0 && (
                <Echart
                  refs={localRefs}
                  height={height - 80}
                  width={width}
                  echartOptions={chartOptions}
                  selectedValues={selectedItems} // or your selected values
                  eventHandlers={eventHandlers}
                />
              )}
            </>
          ) : (
            <LoaderContainer>
              <StyledLoader>
                <img alt={ALT_LOADING} src={LOADING_GIF} />
                <div>{REFRESHING}</div>
              </StyledLoader>
            </LoaderContainer>
          )}
        </div>
      </div>
    </Styles>
  );
}
