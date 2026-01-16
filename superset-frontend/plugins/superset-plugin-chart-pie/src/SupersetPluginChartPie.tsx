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
import { CategoricalColorNamespace, styled, t } from '@superset-ui/core';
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
  getFnColor,
  quarterAndYear,
  removeUnderscor,
} from 'plugins/helpingMethoads/methods';
import { EChartsOption, PieSeriesOption } from 'echarts/types/dist/shared';
import Echart from '../../plugin-chart-echarts/src/components/Echart';
import LOADING_GIF from '../../../src/assets/images/loading.gif';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import {
  SupersetPluginChartPieProps,
  SupersetPluginChartPieStylesProps,
} from './types';
import {
  processItems,
  getLatestQuarter,
  getManageQuarters,
  getCalculatedMetrics,
  transformApiData,
  handleDuplicate,
} from '../../helpingMethoads/drillDownMethoads';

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
const WaringContainer = styled.div`
  justify-content: center;
  display: flex;
  align-items: center;
  position:;
  width: auto;
  height: inherit;
`;
const WaringTextValues = styled.text`
  font-size: 15px;
  font-weight: 600;
`;

const WaringText = styled.text`
  font-size: 12px;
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
  overflow-x: auto; /* IMPORTANT: must be auto, not hidden */
  overflow-y: hidden;
  white-space: nowrap;
  align-content: center;
  scroll-behavior: smooth;

  /*  Hide scrollbar (Chrome, Edge, Safari) */
  &::-webkit-scrollbar {
    display: none;
  }

  /*  Hide scrollbar (Firefox) */
  scrollbar-width: none;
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
interface BackButtonProps {
  font?: number;
  isActive?: boolean;
}

const BackButton = styled.div<BackButtonProps>`
  font-size:${(props: BackButtonProps) => props.font}px;
  margin-right: 4px;
  background-color: ${(props: BackButtonProps) => (props.isActive ? '#004594' : '#eceef2')};
  color: ${(props: BackButtonProps) => (props.isActive ? '#fff' : '#002E66')};
  cursor: ${(props: BackButtonProps) => (props.isActive ? 'pointer' : 'default')};
  padding-right: 10px;
  border-radius: 5px;
  padding:4px 10px;
  border: 1px solid #bebebe;
  z-index: 1;
  transition: background-color 0.3s ease;
  &:hover {
    color: #ffffff; /* Light color on hover */
    opacity: 0.7; /* Adjust opacity on hover */

`;

const RightIcon = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  overflow: visible; /* 🔥 important */
  min-width: 0;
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
    showHeader,
    drillDownUpto,
    getLabelValue,
    formData,
  } = props;

  const { sliceId, labelColors } = formData;
  const colorFn = CategoricalColorNamespace.getScale(colorScheme as string);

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

  const handleManageQuarters = useCallback(
    (updatedMatchedItems: any[]) =>
      getManageQuarters(
        updatedMatchedItems,
        columns,
        currentQuarter,
        combinedColumn,
      ),
    [columns.length, currentQuarter, combinedColumn, getLatestQuarter],
  );

  const handleMetrics = useCallback(
    (childData: any) =>
      getCalculatedMetrics(
        newFormData,
        rawFormData,
        showChartFilter,
        childData,
        columns,
        combinedColumn,
      ),
    [rawFormData, newFormData, showChartFilter, columns, combinedColumn],
  );

  const processItemList = useCallback(
    (selectedItems: any, data: any[]) => processItems(selectedItems, data),
    [],
  );

  const manageQuarters = useCallback(
    (arr: any[]) => handleManageQuarters(arr),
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
      const isDuplicate = handleDuplicate(combinedColumn, newFormData);

      if (!isDuplicate) {
        newFormData.cols = [...newFormData.cols, combinedColumn];
      }
    }

    handleApiCalling(newFormData, selectedItems, columnValue);
  }, [currentQuarter, showChartFilter]);

  const columnsValue = columns;

  const buildUpdatedFormData = useCallback(
    (cols: any[]) => {
      let updated = { ...newFormData, cols };

      if (combinedColumn) {
        const isDuplicate = handleDuplicate(combinedColumn, newFormData);

        if (!isDuplicate) {
          updated = { ...updated, cols: [...updated.cols, combinedColumn] };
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
      const isDuplicate = handleDuplicate(quarterColumn, newFormData);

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
    (convertedData: any[], columnValue) => {
      const stateColorMap: Record<string, string> = {};

      convertedData?.forEach((datum: any, index: number) => {
        const { fnColorValue } = getFnColor(
          columnValue,
          datum,
          sliceId,
          colorFn,
        );

        const labelKeys = Object.keys(datum).filter(key => {
          const value = datum[key];
          return typeof value === 'string' && value.trim() !== '';
        });
        const combinedColumn = labelKeys.map(key => datum[key]).join(' ');

        if (combinedColumn !== undefined && combinedColumn !== null) {
          stateColorMap[combinedColumn.toString()] =
            fnColorValue || colorScale.colors[index % colorScale.colors.length];
        }
      });

      return stateColorMap; // not an array
    },
    [labelColors, colorScale],
  );

  const colorMapedWithStates = useMemo(
    () => handleColorMapedState(convertedData, columnValue),
    [convertedData, labelColors, columnValue],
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
  const selectedDataset = useMemo(() => {
    if (!defaultBarDataset?.length) return [];

    // No filter → show first metric only
    if (!showChartFilter || selectedMetric === 'All Indicators') {
      return [defaultBarDataset[0]];
    }

    const matched = defaultBarDataset.find(
      (ds: any) => ds.label === selectedMetric,
    );

    return matched ? [matched] : [];
  }, [defaultBarDataset, selectedMetric, showChartFilter]);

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
      datasets: selectedDataset,
    };
  }, [
    convertedData,
    rawFormData,
    combinedColumn,
    defaultBarDataset,
    selectedDataset,
  ]);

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

    const series: PieSeriesOption[] = filteredDataForChart.datasets.map(
      (dataset: any) => {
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
            fontWeight: 500,
            color: '#000000',
            formatter: (params: any) =>
              String(getLabelValue(params, numberFormatter)),
          },
          emphasis: { label: { show: !!showLabels, fontWeight: 'bold' } },
          data: pieData,
        };
      },
    );

    return {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) =>
          String(getLabelValue(params, numberFormatter)),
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
  const legendRef = useRef<HTMLDivElement | null>(null);

  const SCROLL_STEP = 120; // px (≈ one legend item)

  const scrollLegend = (direction: -1 | 1) => {
    if (!legendRef.current) return;

    legendRef.current.scrollBy({
      left: direction * SCROLL_STEP,
      behavior: 'smooth',
    });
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
  const isValueSelected = selectedItems[0];
  const renderHeader = () => (
    <Header>
      <LeftContainer style={{ display: 'flex', flexDirection: 'row' }}>
        {showHeader && (
          <>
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
          </>
        )}
      </LeftContainer>
      <RightIcon>
        {selectedItems.length !== 0 ? (
          <BackButton
            isActive={isValueSelected}
            font={fontSize}
            onClick={handleBack}
          >
            Back
          </BackButton>
        ) : null}
      </RightIcon>
    </Header>
  );

  return (
    <Styles ref={customDivRef} height={height} width={width}>
      <div>
        {renderHeader()}
        {showChartFilter &&
          showHeader &&
          convertedData.length > 0 &&
          defaultBarDataset && (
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
            height: showChartFilter ? height - 80 : height - 60,
          }}
        >
          {!isLoading ? (
            <>
              {showLegend && !isLoading && (
                <LegendDiv>
                  <ValueScroll
                    className="legend-scroll"
                    ref={legendRef}
                    style={{
                      overflowX: 'auto',
                      overflowY: 'hidden',
                      scrollBehavior: 'smooth',
                    }}
                  >
                    <LegendItemmain>
                      {chartData.labels.map((label: any, index: any) => (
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
                              margin: '0 5px',
                              cursor: 'pointer',
                              color: visibleSegments[index] ? '#000' : 'gray',
                              fontSize,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {label}
                          </span>
                        </LegendItem>
                      ))}
                    </LegendItemmain>
                  </ValueScroll>
                  <ButtonDiv
                    style={{ fontSize }}
                    onClick={() => scrollLegend(-1)}
                  >
                    &lt;
                  </ButtonDiv>
                  <ButtonDiv
                    style={{ fontSize }}
                    onClick={() => scrollLegend(1)}
                  >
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
              {convertedData?.length > 0 ? (
                <Echart
                  refs={localRefs}
                  height={showChartFilter ? height - 120 : height - 80}
                  width={width}
                  echartOptions={chartOptions}
                  selectedValues={selectedItems} // or your selected values
                  eventHandlers={eventHandlers}
                />
              ) : (
                <WaringContainer>
                  <WaringText>There is no data for selected.</WaringText>
                </WaringContainer>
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
