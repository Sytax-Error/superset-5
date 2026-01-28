/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable jsx-a11y/no-static-element-interactions */
// eslint-disable-next-line no-restricted-syntax
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  styled,
  CategoricalColorNamespace,
  t,
  getNumberFormatter,
  getMetricLabel,
} from '@superset-ui/core';

import MetricsDropdown from 'plugins/helpingMethoads/metricsDropdownNew';
import LOADING_GIF from 'src/assets/images/loading.gif';
import { useToasts } from 'src/components/MessageToasts/withToasts';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { SupersetPluginDrillDownChartProps } from './types';
import {
  removeUnderscor,
  convertStringFormate,
  getFnColor,
} from '../../helpingMethoads/methods';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import {
  processItems,
  getLatestQuarter,
  getManageQuarters,
  getCalculatedMetrics,
  transformApiData,
  handleDuplicate,
} from '../../helpingMethoads/drillDownMethoads';
import MemoizedBarChart from './components/MemoizedBarChart';

export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 40;
const BAR_BORDER_COLOR = '#7a7a7aff';
const BAR_MIN_WIDTH = 15;
const BAR_MAX_WIDTH = 20;
const BAR_GAP = 10;
const SCROLL_STEP = 120; // pixels (1 legend item approx)
const baseFontSize = 12;

interface LegendColorProps {
  color?: string;
  visibleMetrics?: boolean;
}

interface LegendTextProps {
  fontSize?: number;
  visibleMetrics?: boolean;
}

interface ValueScrollProps {
  scroll?: boolean;
}

interface BackButtonProps {
  font?: number;
  isActive?: boolean;
}

interface LegendDivProps {
  scroll?: boolean;
  legendMargin?: boolean;
}

interface ChartAreaProps {
  width: number;
  height: number; // avoid 'any' for arithmetic
  isLabelVertical?: boolean;
}

const LoaderContainer = styled.div`
  ${({ theme }: any) => `
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: ${theme.gridUnit * 6}px;
    box-sizing: border-box;
  `}
`;

const StyledLoader = styled.div`
  ${({ theme }: any) => `
     display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: ${theme.gridUnit * 3}px;
    width: ${LOADER_WIDTH}px;
    max-width: 100%;


    text-align: center;
    img {
      width: ${SPINNER_WIDTH}px;
      height: auto;
    }
    div {
      font-weight: ${theme.typography.weights.normal};
      font-size: ${theme.typography.sizes.l}px;
      color: ${theme.colors.grayscale.light1};
      line-height: 1.4;
    }
  `}
`;

const Styles = styled.div<{ height: number; width: number }>`
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
  position: absolute;
  top: 0px;
`;

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: 'center';
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  margin-left: 10px;
  height: auto;
`;

const LeftContainer = styled.div<{ showBorder: string }>`
  border: ${({ showBorder }: any) => (showBorder ? 'solid 1px' : 'none')};
  border-radius: 4px;
  padding: 0px 5px;
`;

const ValueDiv = styled.div`
  align-items: center;
  margin-top: 6px;
`;

const SelectedValueText = styled.text`
  align-items: center;
  display: flex;
  font-size: 13px;
  color: #000;
`;

const ValueText = styled.text`
  color: #000;
  font-weight: 500;
  font-size: 12px;
  align-self: center;
`;
const ValueText1 = styled.text`
  color: #000;
  font-weight: 500;
  font-size: 12px;
  align-self: center;
`;
type FontSizeKey = 'xxs' | 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl';

const fontSizeMapping: Record<FontSizeKey, number> = {
  xxs: 8,
  xs: 12,
  s: 14,
  m: 16,
  l: 20,
  xl: 26,
  xxl: 62,
};

interface HeaderTextProps {
  boldText?: boolean;
  headerFontSize?: FontSizeKey;
}

const HeaderText = styled.text<HeaderTextProps>`
  font-size: ${({ headerFontSize }: HeaderTextProps) =>
    headerFontSize ? `${fontSizeMapping[headerFontSize]}px` : '14px'};
  font-weight: ${({ boldText }: HeaderTextProps) =>
    boldText ? 'bold' : 'normal'};
`;

const YearText = styled.text`
  font-size: 14px;
  font-weight: bold;
`;

const RightIcon = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  overflow: visible; /* 🔥 important */
  min-width: 0;
`;

const OuterHeaderDiv = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const InnerHeaderDiv = styled.div`
  display: flex;
  justify-content: center;
  flex-direction: column;
`;
const Line = styled.div`
  border: solid 1px;
  opacity: 0.5;
`;

const WaringContainer = styled.div`
  justify-content: center;
  display: flex;
  align-items: center;
  position: relative;
  width: auto;
  height: inherit;
`;

const WaringText = styled.text`
  font-size: 12px;
`;

const TooltipContainer = styled.div`
  background-color: white;
  border: 1px solid #ccc;
  padding: 10px 12px;
  min-width: 220px;
  max-width: 280px;
  box-shadow: 0px 4px 12px rgba(0, 0, 0, 0.12);
  border-radius: 6px;
  line-height: 1.4;
  white-space: nowrap;
  word-break: break-word;
`;

const TooltipCol = styled.text`
  font-weight: 600;
  margin-bottom: 8px;
  border-bottom: 1px solid #eee;
  padding-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const TooltipMetricRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
  gap: 8px;
  overflow: hidden;
`;

const TooltipMetricKeyContainer = styled.div`
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 6px;
`;

const TooltipLegend = styled.span`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
  flex-shrink: 0;
  background-color: ${(props: { entryColor: string }) =>
    props.entryColor || '#888'};
`;

const TooltipMetricKey = styled.span`
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const TooltipMetricValue = styled.span`
  font-weight: 600;
  flex-shrink: 0;
`;

const LegendDiv = styled.div<LegendDivProps>`
  display: flex;
  flex-direction: row;
  align-items: center;
  position: relative;
  overflow-x: ${(props: LegendDivProps) => (props.scroll ? 'auto' : 'hidden')};
  overflow-y: ${(props: LegendDivProps) => (props.scroll ? 'auto' : 'hidden')};
  margin: ${(props: LegendDivProps) => props.legendMargin ?? 10};
  justify-content: flex-end;
  width: 100%;
  min-width: 0;
  padding: 4px 4px 4px 15px;
`;
const LegendItemmain = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  white-space: nowrap;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  margin-right: 12px;

  white-space: nowrap;
  flex-shrink: 0;
`;

const LegendColor = styled.div<LegendColorProps>`
  display: flex;
  align-items: center;
  border-width: 1px;
  border-radius: 3px;
  white-space: nowrap;
  position: relative;
  cursor: pointer;
  width: 26px;
  height: 15px;
  margin-right: 2px;
  background-color: ${(props: LegendColorProps) =>
    props.visibleMetrics ? props.color : '#D3D3D3'};
`;

const LegendText = styled.div<LegendTextProps>`
  font-size: ${(props: LegendTextProps) => props.fontSize}px;
  color: ${(props: LegendTextProps) =>
    props.visibleMetrics ? '#000' : 'gray'};
`;

const ValueScroll = styled.div<ValueScrollProps>`
  display: flex;
  flex: 1;
  min-width: 0;
  max-width: 100%;
  overflow: ${(props: ValueScrollProps) => (props.scroll ? 'auto' : 'hidden')};
  white-space: nowrap;
  scroll-behavior: smooth;

  &::-webkit-scrollbar {
    display: none;
  }
  scrollbar-width: none;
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

const ChartArea = styled.div<ChartAreaProps>`
  width: ${(props: ChartAreaProps) => props.width}px;
  height: ${(props: ChartAreaProps) => props.height}px;
  overflow-y: ${(props: ChartAreaProps) =>
    props.isLabelVertical ? 'inherit' : 'hidden'};
  overflow-x: ${(props: ChartAreaProps) =>
    !props.isLabelVertical ? 'inherit' : 'hidden'};

  scroll-behavior: smooth;
`;
function SupersetPluginDrillDownChart(
  props: SupersetPluginDrillDownChartProps,
) {
  const {
    height,
    width,
    columns,
    colorScheme,
    numberFormatter,
    show_values,
    dataLabelsVerticalAlign,
    currentQuarter,
    finalYear,
    formData,
    showChartFilter,
    drillDownUpto,
    showDrilldownHeader,
    rawFormData,
    combinedColumn,
    showYaxisLabels,
    showXAxisLabels,
    showYaxisGrid,
    hideDrilldownHeader,
    xAxisLabelRotation,
    xAxisSortAsc,
    xAxisSort,
    showLegend,
    legendType,
    orientation,
    showSingleColor,
    resetYAxisFormatter,
  } = props;
  const { addWarningToast } = useToasts();
  const colorFn = CategoricalColorNamespace.getScale(colorScheme as string);
  const containerRef = useRef<any>(null);
  const [dataValue, setDataValue] = useState<any>([]);
  const [columnValue, setColumnValue] = useState<string[]>([]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);

  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const [indexAxis, setIndexAxis] = useState<'x' | 'y'>('x'); // Default value 'y'
  const axisLabel = indexAxis === 'x' ? 'vertical' : 'horizontal';
  const [visibleMetrics, setVisibleMetrics] = useState<boolean[]>([]);
  const [selectedMetric, setSelectedMetric] = useState('All Indicators');
  const [isLoading, setIsLoading] = useState(true);
  const legendRef = useRef<HTMLDivElement | null>(null);

  // SAFE
  // const firstColumn = columns[0];
  // let baseFormData = { ...rawFormData, cols: [firstColumn] };

  const firstColumn = columns[0];

  const baseFormData = useMemo(() => {
    let fd = { ...rawFormData, cols: [firstColumn] };

    if (combinedColumn && !handleDuplicate(combinedColumn, fd)) {
      fd = { ...fd, cols: [...fd.cols, combinedColumn] };
    }

    return fd;
  }, [rawFormData, firstColumn, combinedColumn]);
  const fontSize = useMemo(() => {
    const minDimension = Math.min(width, height);
    const scaleFactor = minDimension / 300;
    return Math.max(8, Math.min(baseFontSize * scaleFactor, baseFontSize));
  }, [width, height]);

  const sortData = useCallback(
    (data: any[], rawFormData: any) => {
      const metrics = rawFormData?.metrics ?? [];
      const cols = rawFormData?.cols ?? [];
      if (!data || data.length < 2) return data;
      if (!rawFormData?.xAxisSort && !rawFormData?.x_axis_sort_series)
        return data;

      // ---------------- MULTI METRIC ----------------
      if (metrics.length >= 2) {
        const sortType = rawFormData?.x_axis_sort_series; // 'name' | 'sum' | 'min' | 'max' | 'avg'
        const asc = rawFormData?.x_axis_sort_series_ascending;

        // Use first column as category key
        const categoryKey = cols?.[0] ?? xAxisSort;

        return [...data].sort((a, b) => {
          // CATEGORY NAME SORT
          if (sortType === 'name') {
            const aVal = a?.[categoryKey];
            const bVal = b?.[categoryKey];
            if (typeof aVal === 'string' && typeof bVal === 'string') {
              return asc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
            }
            return 0;
          }

          //  METRIC AGGREGATE SORT (sum/min/max/avg across all metrics)
          const getAggregate = (row: any) => {
            const values = metrics.map((m: any) => {
              if (typeof m === 'string') return Number(row[m] ?? 0);
              const metricLabel =
                m.label ||
                m.optionName ||
                m.column?.column_name ||
                getMetricLabel(m);
              return Number(row[metricLabel] ?? 0);
            });

            switch (sortType) {
              case 'sum':
                return values.reduce((acc: any, v: any) => acc + v, 0);
              case 'min':
                return Math.min(...values);
              case 'max':
                return Math.max(...values);
              case 'avg':
                return (
                  values.reduce((acc: any, v: any) => acc + v, 0) /
                  values.length
                );
              default:
                return 0;
            }
          };

          const aVal = getAggregate(a);
          const bVal = getAggregate(b);

          return asc ? aVal - bVal : bVal - aVal;
        });
      }

      // ---------------- SINGLE METRIC ----------------
      if (metrics.length === 1) {
        const key = xAxisSort;
        if (!key) return data;

        const asc = Array.isArray(xAxisSortAsc)
          ? xAxisSortAsc[0]
          : (xAxisSortAsc ?? true);

        return [...data].sort((a, b) => {
          const aVal = a?.[key];
          const bVal = b?.[key];

          //  STRING SORT (state_name, district_name, etc.)
          if (typeof aVal === 'string' && typeof bVal === 'string') {
            return asc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
          }

          //  NUMBER SORT (metrics)
          return asc
            ? Number(aVal ?? 0) - Number(bVal ?? 0)
            : Number(bVal ?? 0) - Number(aVal ?? 0);
        });
      }

      return data;
    },
    [xAxisSort, xAxisSortAsc],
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
        baseFormData,
        rawFormData,
        showChartFilter,
        childData,
        columns,
        combinedColumn,
      ),
    [rawFormData, baseFormData, showChartFilter, columns, combinedColumn],
  );

  const calculatedMetrics = useMemo(
    () => handleMetrics(selectedMetric),
    [handleMetrics, selectedMetric],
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
    (baseFormData: any, selectedItems: any, columnValue: any) => {
      if (baseFormData?.cols !== undefined) {
        if (selectedMetric !== 'All Indicators') {
          handleMetrics(selectedMetric);
        }
        setIsLoading(true);

        getChartDataRequest({
          formData: baseFormData,
        })
          .then(({ json }: any) => {
            const datavalue = json?.result[0]?.data;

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
              newData.sort((a: any, b: any) =>
                String(a[firstColumn] || '')?.localeCompare(
                  String(b[firstColumn] || ''),
                ),
              );

              finalData = manageQuarters(newData);
            }
            const sorted = sortData(finalData, rawFormData);

            setDataValue(sorted);
            setConvertedData(sorted);
          })
          .catch((error: Response) => {
            addWarningToast(JSON.stringify(error));
          })
          .finally(() => {
            setIsLoading(false);
          });
      }
    },
    [
      addWarningToast,
      firstColumn,
      rawFormData,
      sortData,
      processItemList,
      manageQuarters,
      selectedMetric,
      handleMetrics,
    ],
  );
  useEffect(() => {
    // if (combinedColumn) {
    //   const isDuplicate = handleDuplicate(combinedColumn, baseFormData);

    //   if (!isDuplicate) {
    //     baseFormData.cols = [...baseFormData?.cols, combinedColumn];
    //   }
    // }

    handleApiCalling(baseFormData, selectedItems, columnValue);
  }, [currentQuarter, showChartFilter]);

  const columnsValue = columns;

  const buildUpdatedFormData = useCallback(
    (cols: any[]) => {
      let updated = { ...baseFormData, cols };

      if (combinedColumn) {
        const isDuplicate = handleDuplicate(combinedColumn, baseFormData);

        if (!isDuplicate) {
          updated = { ...updated, cols: [...updated.cols, combinedColumn] };
        }
      }

      return updated;
    },
    [baseFormData, combinedColumn],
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
        cols: [firstColumn],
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

  const getSelectedMatricValue = useCallback((childData: any) => {
    setSelectedMetric(childData);
  }, []);

  useEffect(() => {
    // newFormData = { ...rawFormData, cols: [firstColumn] };
    // if (combinedColumn) {
    //   const quarterColumn = combinedColumn;
    //   const isDuplicate = handleDuplicate(quarterColumn, newFormData);

    //   if (!isDuplicate) {
    //     newFormData.cols = [...newFormData.cols, quarterColumn];
    //   }
    // }
    setSelectedItems([]);
    setColumnValue([firstColumn]);
    handleApiCalling(baseFormData, [], [firstColumn]);
  }, [selectedMetric]);

  /* ---------- Last column & click logic ---------- */
  const { lastColumnValue, isBarClickable } = useMemo(() => {
    const lastIndex = columnValue.length - 1;
    const lastValue = columnValue[lastIndex];
    const lastStat = lastValue?.toLowerCase();

    let clickable = false;

    if (drillDownUpto === 'Default value') {
      clickable = columns[columns.length - 1] === lastStat;
    } else {
      clickable = drillDownUpto === lastStat;
    }

    return {
      lastColumnValue: lastValue,
      isBarClickable: clickable,
    };
  }, [columnValue, columns, drillDownUpto]);

  /* ---------- Selected column formatting ---------- */
  const lastColumnstringFomation = useMemo(() => {
    const selectedItemLastIndex = selectedItems.length;
    const text = removeUnderscor(columnValue[selectedItemLastIndex]);
    return convertStringFormate(text);
  }, [selectedItems.length, columnValue]);

  /* ---------- Bar sizing constants ---------- */

  const handleBarWidth = useCallback(
    (data: any[]) => {
      const length = data?.length || 1;

      return length * (BAR_MAX_WIDTH + BAR_GAP) > width
        ? BAR_MAX_WIDTH
        : Math.max(
            BAR_MIN_WIDTH,
            Math.floor((width - (length - 1) * BAR_GAP) / length),
          );
    },
    [width],
  );

  const { chartWidth, barThickness } = useMemo(() => {
    const barThickness = dataValue.length < 10 ? 30 : handleBarWidth(dataValue);
    const chartWidth = dataValue.length * (barThickness + BAR_GAP);
    return { chartWidth, barThickness };
  }, [dataValue.length, handleBarWidth]);

  const isLabelVertical = indexAxis === 'x';

  /* ---------- Extract unique years ---------- */
  const uniqueYears = useMemo(() => {
    const regex = /\d{4}-\d{2}/;

    const years = dataValue
      ?.map((item: any) => item?.quarter_year?.match(regex)?.[0])
      .filter(Boolean);

    return [...new Set(years)];
  }, [dataValue]);

  const handleBarClick = useCallback(
    (e: any) => {
      if (e?.activeLabel) {
        elementClicked(lastColumnValue, e.activeLabel);
      }
    },
    [elementClicked, lastColumnValue],
  );

  const verticalBarLabel = useCallback(
    ({ x, y, width, value }: any) => {
      const centerX = x + width / 2;
      const centerY = y - 30;

      return (
        <text
          x={centerX}
          y={centerY}
          textAnchor="middle"
          transform={`rotate(-90, ${centerX}, ${centerY})`}
          fontSize={fontSize}
          fill="#000"
        >
          {numberFormatter(value)}
        </text>
      );
    },
    [fontSize, numberFormatter],
  );

  const handleLegendToggle = useCallback((index: number) => {
    setVisibleMetrics(prev => {
      const newState = [...prev];
      newState[index] = !newState[index];
      return newState;
    });
  }, []);

  // const legendRef = useRef<HTMLDivElement | null>(null);

  const scrollLegend = useCallback((direction: -1 | 1) => {
    const el = legendRef.current;
    if (!el) return;

    el.scrollBy({
      left: direction * SCROLL_STEP,
      behavior: 'smooth',
    });
  }, []);

  const showAllLegends = useCallback(
    () => setVisibleMetrics(prev => prev.map(() => true)),
    [],
  );
  const hideAllLegends = useCallback(
    () => setVisibleMetrics(prev => prev.map(() => false)),
    [],
  );

  useEffect(() => {
    if (orientation === 'horizontal') {
      setIndexAxis('x'); // horizontal bars
    } else {
      setIndexAxis('y'); // vertical bars (default)
    }
  }, [orientation]);

  useEffect(() => {
    const metrics = calculatedMetrics?.metrics ?? [];
    setVisibleMetrics(metrics.map(() => true)); // all visible initially
  }, [selectedMetric, rawFormData]);

  const getValueFormatter = useCallback(
    (keyValue: string) => {
      if (!keyValue) return numberFormatter;

      // If reset is active → use global numberFormatter
      if (resetYAxisFormatter) return numberFormatter;

      const columnConfig = formData.columnConfig?.[keyValue];
      const format = columnConfig?.d3NumberFormat;

      return format ? getNumberFormatter(format) : numberFormatter;
    },
    [formData.columnConfig, numberFormatter, resetYAxisFormatter],
  );

  const CustomTooltip = useCallback(
    ({ active, payload, label }: any) => {
      if (!active || !payload || !payload.length) return null;
      const quarterYear = payload[0]?.payload?.quarterYear;
      const displayLabel = `${label}${quarterYear ? ` - ${quarterYear}` : ''}`;
      return (
        <TooltipContainer>
          <TooltipCol>
            {lastColumnValue}: {displayLabel}
          </TooltipCol>

          {payload.map((entry: any, index: number) => {
            const isNumber = typeof entry.value === 'number';
            const key = entry.dataKey || entry.name;
            const valueFormatter = getValueFormatter(key);
            return (
              <TooltipMetricRow key={`tooltip-item-${index}`}>
                <TooltipMetricKeyContainer>
                  {showSingleColor && (
                    <TooltipLegend entryColor={entry.color} />
                  )}
                  <TooltipMetricKey>{entry.name}</TooltipMetricKey>
                </TooltipMetricKeyContainer>

                <TooltipMetricValue>
                  {isNumber ? valueFormatter(entry.value) : entry.value}
                </TooltipMetricValue>
              </TooltipMetricRow>
            );
          })}
        </TooltipContainer>
      );
    },
    [lastColumnValue, showSingleColor, numberFormatter],
  );

  const cellColorMap = useMemo(() => {
    const map: Record<string, string[]> = {};

    convertedData.forEach((datum: any) => {
      Object.keys(datum).forEach(key => {
        const { fnColorValue, name } = getFnColor(
          columnValue,
          datum,
          formData.sliceId,
          colorFn,
        );

        if (!map[key]) map[key] = [];
        map[key].push(
          fnColorValue ||
            colorScale.getColor(name, formData.sliceId, colorScheme),
        );
      });
    });

    return map;
  }, [convertedData, columnValue, formData.sliceId, colorScheme]);

  const barComponent = useCallback(
    (keyValue, metricIndex) => {
      if (!visibleMetrics[metricIndex]) return null; // hide bar if legend inactive

      // const columnConfig = formData.columnConfig?.[keyValue];
      // const numberFormat = columnConfig?.d3NumberFormat || '';
      // const abc = getNumberFormatter(numberFormat);
      // const metricColor =
      //   colorScale?.colors[metricIndex % colorScale?.colors.length];
      const metricColor =
        colorScale?.colors[metricIndex % colorScale?.colors.length];
      const valueFormatter = getValueFormatter(keyValue);

      return (
        <Bar
          name={convertStringFormate(removeUnderscor(keyValue))}
          dataKey={keyValue}
          fill={showSingleColor ? metricColor : undefined}
          label={
            show_values
              ? dataLabelsVerticalAlign && axisLabel === 'horizontal'
                ? verticalBarLabel
                : {
                    position: indexAxis === 'x' ? 'right' : 'top',
                    fill: '#000',
                    fontSize,
                    // formatter: (value: number) =>
                    //   `${numberFormat ? abc(value) : numberFormatter(value)}`,
                    formatter: (value: number) => valueFormatter(value), // ✅ updated
                  }
              : false
          }
          stroke={BAR_BORDER_COLOR}
          strokeWidth={1}
          isAnimationActive={convertedData.length < 30}
        >
          {convertedData.map((datum: any, index: number) => (
            <Cell
              key={`cell-${index}`}
              fill={
                showSingleColor ? metricColor : cellColorMap[keyValue]?.[index]
              }
            />
          ))}
        </Bar>
      );
    },
    [
      visibleMetrics,
      showSingleColor,
      convertedData.length,
      fontSize,
      numberFormatter,
    ],
  );

  const metricBars = useMemo(() => {
    const metrics = calculatedMetrics?.metrics ?? [];

    return metrics.map((item: any, index: number) => {
      const keyValue = typeof item === 'string' ? item : item.label;
      return barComponent(keyValue, index);
    });
  }, [
    selectedMetric,
    handleMetrics,
    barComponent,
    visibleMetrics,
    convertedData.length,
  ]);

  const xAxisRotation =
    typeof xAxisLabelRotation === 'number' ? xAxisLabelRotation : 0;

  const CustomLegend = useMemo(() => {
    if (!showLegend || !showSingleColor) return null;
    const metrics = calculatedMetrics?.metrics ?? [];
    const scroll = legendType === 'scroll';

    return (
      <LegendDiv scroll legendMargin>
        <ValueScroll
          scroll
          ref={legendRef} // <--- assign ref here
        >
          <LegendItemmain>
            {metrics.map((metric: any, index: number) => {
              const label = typeof metric === 'string' ? metric : metric.label;
              const color = colorScale.colors[index % colorScale.colors.length];
              return (
                <LegendItem
                  key={index}
                  onClick={() => handleLegendToggle(index)}
                >
                  <LegendColor
                    color={color}
                    visibleMetrics={visibleMetrics[index]}
                  />
                  <LegendText
                    visibleMetrics={visibleMetrics[index]}
                    fontSize={fontSize}
                  >
                    {convertStringFormate(removeUnderscor(label))}
                  </LegendText>
                </LegendItem>
              );
            })}
          </LegendItemmain>
        </ValueScroll>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          {scroll && (
            <>
              <ButtonDiv style={{ fontSize }} onClick={() => scrollLegend(-1)}>
                &lt;
              </ButtonDiv>
              <ButtonDiv style={{ fontSize }} onClick={() => scrollLegend(1)}>
                &gt;
              </ButtonDiv>
            </>
          )}
          <ButtonDiv style={{ fontSize }} onClick={showAllLegends}>
            All
          </ButtonDiv>
          <ButtonDiv style={{ fontSize }} onClick={hideAllLegends}>
            Ivn
          </ButtonDiv>
        </div>
      </LegendDiv>
    );
  }, [
    showLegend,
    showSingleColor,
    selectedMetric,
    visibleMetrics,
    fontSize,
    colorScale,
    legendType,
    handleLegendToggle,
    scrollLegend,
    showAllLegends,
    hideAllLegends,
  ]);
  const isValueSelected = selectedItems[0];

  const renderHeader = () => (
    <Header>
      {hideDrilldownHeader ? null : (
        <LeftContainer showBorder={showDrilldownHeader && !hideDrilldownHeader}>
          {finalYear ? (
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
              {selectedItems.length > 0 ? (
                <ValueDiv>
                  <SelectedValueText>
                    {selectedItems.map((item: any, i: any) => {
                      const underscorRemove = removeUnderscor(item.key);
                      const fomatedText = convertStringFormate(underscorRemove);
                      return (
                        <OuterHeaderDiv>
                          <InnerHeaderDiv>
                            <ValueText1>{item.value}</ValueText1>
                            <Line />
                            <ValueText key={i}>{fomatedText}</ValueText>
                          </InnerHeaderDiv>
                          <ValueText1
                            style={{
                              margin:
                                selectedItems.length - 1 !== i ? '10px' : 0,
                            }}
                          >
                            {selectedItems.length - 1 !== i ? ' > ' : null}
                          </ValueText1>
                        </OuterHeaderDiv>
                      );
                    })}
                    <ValueText1 style={{ margin: '0 10px' }}>{'>'}</ValueText1>
                    <ValueText1 style={{ fontWeight: 'bold' }}>
                      {lastColumnstringFomation}
                      {combinedColumn && (
                        <>
                          {' with '}
                          {removeUnderscor(
                            convertStringFormate(combinedColumn),
                          )}
                        </>
                      )}
                    </ValueText1>
                  </SelectedValueText>
                </ValueDiv>
              ) : (
                <ValueText style={{ fontWeight: 'bold' }}>
                  {lastColumnstringFomation}
                  {combinedColumn && (
                    <>
                      {' with '}
                      {removeUnderscor(convertStringFormate(combinedColumn))}
                    </>
                  )}
                </ValueText>
              )}
            </>
          ) : (
            <ValueText style={{ fontWeight: 'bold' }}>
              {lastColumnstringFomation}
              {combinedColumn && (
                <>
                  {' with '}
                  {removeUnderscor(convertStringFormate(combinedColumn))}
                </>
              )}
            </ValueText>
          )}
        </LeftContainer>
      )}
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
  // const MemoizedBarChart = React.memo(
  //   ({
  //     data,
  //     margin,
  //     axisLabel,
  //     isLabelVertical,
  //     barThickness,
  //     onBarClick,
  //     metricBars,
  //     CustomTooltip,
  //     xAxisRotation,
  //     fontSize,
  //     lastColumnValue,
  //     numberFormatter,
  //     showXAxisLabels,
  //     showYaxisLabels,
  //     showYaxisGrid,
  //   }: any) => (
  //     <ResponsiveContainer>
  //       <BarChart
  //         layout={axisLabel.toLowerCase() as 'horizontal' | 'vertical'}
  //         data={data}
  //         onClick={onBarClick}
  //         maxBarSize={BAR_MAX_WIDTH}
  //         barSize={barThickness}
  //         barCategoryGap={0}
  //         margin={margin}
  //       >
  //         {/* manage grid */}
  //         <CartesianGrid
  //           strokeDasharray="3 3"
  //           vertical={showYaxisGrid && isLabelVertical}
  //           horizontal={showYaxisGrid && !isLabelVertical}
  //         />

  //         <XAxis
  //           tick={showXAxisLabels && { fill: '#333', fontSize }}
  //           angle={-xAxisRotation}
  //           interval={
  //             xAxisRotation === 90 || xAxisRotation === 45
  //               ? 0
  //               : 'preserveStartEnd'
  //           } // show all labels
  //           textAnchor={xAxisRotation === 0 ? 'middle' : 'end'} // proper alignment
  //           tickMargin={12}
  //           minTickGap={0} // no extra gap
  //           allowDataOverflow // first/last bar fully visible
  //           padding={{ left: 0, right: 0 }}
  //           type={!isLabelVertical ? 'category' : 'number'}
  //           dataKey={!isLabelVertical ? lastColumnValue : undefined}
  //           domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.2)]}
  //           allowDecimals={false}
  //           tickFormatter={(value: number) =>
  //             isLabelVertical ? numberFormatter(value) : value
  //           }
  //           tickCount={5}
  //           orientation={axisLabel === 'vertical' ? 'top' : 'bottom'}
  //         />
  //         <YAxis
  //           type={isLabelVertical ? 'category' : 'number'}
  //           dataKey={isLabelVertical ? lastColumnValue : undefined}
  //           width={
  //             axisLabel === 'horizontal'
  //               ? showYaxisLabels
  //                 ? 50
  //                 : 0
  //               : showYaxisLabels
  //                 ? 100
  //                 : 0
  //           }
  //           tickFormatter={(value: number) =>
  //             isLabelVertical ? value : numberFormatter(value)
  //           }
  //           tick={showYaxisLabels && { fill: '#333', fontSize }}
  //           domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.12)]}
  //           tickCount={6}
  //           allowDecimals={false}
  //         />
  //         <Tooltip content={<CustomTooltip />} cursor={false} />

  //         {metricBars}
  //         {combinedColumn && barComponent(combinedColumn, 0)}
  //       </BarChart>
  //     </ResponsiveContainer>
  //   ),
  // );

  // ---- ECHARTS STYLE LAYOUT CALC ----

  const { maxCategoryLabelLength, maxValueLabelLength } = React.useMemo(() => {
    let maxCategory = 0;
    let maxValue = 0;

    if (!convertedData?.length) {
      return {
        maxCategoryLabelLength: 0,
        maxValueLabelLength: 0,
      };
    }

    for (const row of convertedData) {
      // ---- category labels (strings only) ----
      for (const v of Object.values(row)) {
        if (typeof v === 'string') {
          maxCategory = Math.max(maxCategory, v.length);
        }
      }

      // ---- value labels ----
      const { value } = row;
      if (value != null) {
        const formatted = `${Number(value).toFixed(2)}%`;
        maxValue = Math.max(maxValue, formatted.length);
      }
    }

    return {
      maxCategoryLabelLength: maxCategory,
      maxValueLabelLength: maxValue,
    };
  }, [convertedData]);

  const charWidth = fontSize * 0.62;
  const charHeight = fontSize * 0.6;
  const isXAxisRotated = xAxisRotation === 45 || xAxisRotation === 90;

  const xAxisRotationFactor =
    xAxisRotation === 90 ? 1 : xAxisRotation === 45 ? 0.9 : 0;

  const calculatedBottomHeight =
    isXAxisRotated && maxCategoryLabelLength > 0
      ? Math.min(
          200,
          Math.max(
            40,
            maxCategoryLabelLength * charHeight * xAxisRotationFactor,
          ),
        )
      : fontSize * 2;

  const calculatedTopHeight =
    show_values && dataLabelsVerticalAlign && maxValueLabelLength > 0
      ? Math.min(140, maxValueLabelLength * charWidth * 1.4 + 20)
      : 20;
  const calculatedLeftWidth = Math.min(
    Math.max(40, maxValueLabelLength * charWidth + 12),
    140,
  );

  const margin = useMemo(
    () => ({
      top: dataLabelsVerticalAlign ? calculatedTopHeight + 40 : 10,
      right: 24,
      left: calculatedLeftWidth,
      bottom: isXAxisRotated ? calculatedBottomHeight : 30,
    }),
    [
      dataLabelsVerticalAlign,
      calculatedTopHeight,
      calculatedLeftWidth,
      calculatedBottomHeight,
      isXAxisRotated,
    ],
  );

  const hasTitle = props.headerText.length > 0;
  const hasHeader = !hideDrilldownHeader;
  const hasChartFilter = showChartFilter;

  const usedHeight = React.useMemo(() => {
    let total = 0;
    const titleSize = fontSizeMapping[props.headerFontSize as FontSizeKey];

    if (hasTitle) total += titleSize;
    if (hasHeader) total += 28;
    if (hasChartFilter) total += 36;

    return total + 10; // padding
  }, [hasTitle, hasHeader, hasChartFilter]);

  const chartDrawableHeight = Math.max(height - usedHeight, 200);

  return (
    <Styles ref={containerRef} height={height} width={width}>
      <Container>
        <HeaderText
          boldText={props.boldText}
          headerFontSize={props.headerFontSize}
        >
          {props.headerText}
        </HeaderText>
      </Container>
      {renderHeader()}
      {(showChartFilter || showLegend) && convertedData.length > 0 && (
        <div style={{ flexDirection: 'row', display: 'flex', marginTop: 4 }}>
          <div style={{ maxWidth: '30%' }}>
            <MetricsDropdown
              formData={rawFormData}
              showChartFilter={showChartFilter}
              getSelectedMatricValue={getSelectedMatricValue}
              selectedMetricValue={selectedMetric}
            />
          </div>
          {CustomLegend}
        </div>
      )}
      <ChartArea
        width={width}
        height={chartDrawableHeight - 15}
        isLabelVertical={isLabelVertical}
      >
        {!isLoading ? (
          <>
            {dataValue.length > 0 ? (
              <div
                style={{
                  width: !isLabelVertical
                    ? chartWidth * rawFormData?.metrics?.length + 100 < width
                      ? width
                      : chartWidth * rawFormData?.metrics?.length + 100
                    : width - 30,
                  height: isLabelVertical
                    ? chartWidth * rawFormData?.metrics?.length + 100
                    : chartDrawableHeight,
                }}
              >
                <MemoizedBarChart
                  data={convertedData}
                  margin={margin}
                  axisLabel={axisLabel.toLowerCase()}
                  isLabelVertical={isLabelVertical}
                  barThickness={barThickness}
                  onBarClick={(e: any) => !isBarClickable && handleBarClick(e)}
                  metricBars={metricBars}
                  CustomTooltip={CustomTooltip}
                  xAxisRotation={xAxisRotation}
                  fontSize={fontSize}
                  lastColumnValue={lastColumnValue}
                  numberFormatter={numberFormatter}
                  showXAxisLabels={showXAxisLabels}
                  showYaxisLabels={showYaxisLabels}
                  showYaxisGrid={showYaxisGrid}
                  combinedColumn={combinedColumn}
                  barComponent={barComponent}
                />
              </div>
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
      </ChartArea>
    </Styles>
  );
}

export default React.memo(SupersetPluginDrillDownChart);
