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

import { Bar, Cell } from 'recharts';
import { SupersetPluginDrillDownChartProps } from './types';
import {
  removeUnderscor,
  convertStringFormate,
  getFnColor,
} from '../../helpingMethoads/methods';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import {
  getLatestQuarter,
  getManageQuarters,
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
    headerFontSize ? `${headerFontSize}px` : '14px'};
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
    loaderLabel,
    data,
  } = props;
  const [columnValue, setColumnValue] = useState([rawFormData.cols[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);
  const { addWarningToast } = useToasts();
  const [isLoading, setIsLoading] = useState(false);
  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const isInitialLoad = useRef(true);
  const colorFn = CategoricalColorNamespace.getScale(colorScheme as string);
  const [indexAxis, setIndexAxis] = useState<'x' | 'y'>('x'); // Default value 'y'
  const axisLabel = indexAxis === 'x' ? 'vertical' : 'horizontal';
  const [visibleMetrics, setVisibleMetrics] = useState<boolean[]>([]);
  const [selectedMetric, setSelectedMetric] = useState('All Indicators');
  const legendRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<any>(null);

  type DrillStep = {
    groupby: string[];
    selectedItems: any[];
    data: any[];
  };
  const drillHistory = useRef<DrillStep[]>([]);

  // Calculation start from here
  const columnsValue = rawFormData?.cols.filter((item: any) => item);
  useEffect(() => {
    if (orientation === 'horizontal') {
      setIndexAxis('x'); // horizontal bars
    } else {
      setIndexAxis('y'); // vertical bars (default)
    }
  }, [orientation]);

  const processItems = (selectedItems: any, datavalue: any) => {
    const lastItem = selectedItems[selectedItems.length - 1];
    const updatedMatchedItems = datavalue
      .filter((item: any) => item[lastItem.key] === lastItem.value)
      .map((item: any) => {
        const newItem = { ...item };
        return newItem;
      });

    return updatedMatchedItems;
  };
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

  const manageQuarters = useCallback(
    (arr: any[]) => handleManageQuarters(arr),
    [],
  );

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

  const dataHandling = (data: any[], selectedItems: string | any[]) => {
    if (data?.length) {
      const newData = data?.map((item: any) => {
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
        const updatedMatchedItems = processItems(selectedItems, newData);
        const selectedItemLastIndex = selectedItems.length;
        const currentColumn = columnsValue[selectedItemLastIndex];
        updatedMatchedItems.sort((a: any, b: any) =>
          a[currentColumn]?.localeCompare(b[currentColumn]),
        );
        const finalData = manageQuarters(updatedMatchedItems);

        setConvertedData(finalData);
      } else {
        newData.sort((a: any, b: any) =>
          a[columns[0]].trim()?.localeCompare(b[columns[0]].trim()),
        );
        const finalData = manageQuarters(newData);
        const sorted = sortData(finalData, rawFormData);

        setConvertedData(sorted);
      }
    }
  };

  /* ---------- Extract unique years ---------- */
  const uniqueYears = useMemo(() => {
    const regex = /\d{4}-\d{2}/;

    const years = convertedData
      ?.map((item: any) => item?.quarter_year?.match(regex)?.[0])
      .filter(Boolean);

    return [...new Set(years)];
  }, [convertedData]);

  /* ---------- Selected column formatting ---------- */
  const lastColumnstringFomation = useMemo(() => {
    const selectedItemLastIndex = selectedItems.length;
    const text = removeUnderscor(columnValue[selectedItemLastIndex]);
    return convertStringFormate(text);
  }, [selectedItems.length, columnValue]);

  const isValueSelected = selectedItems[0];
  const underscorRemove = removeUnderscor(combinedColumn);
  const combinedLabel = convertStringFormate(underscorRemove);

  const fontSize = useMemo(() => {
    const minDimension = Math.min(width, height);
    const scaleFactor = minDimension / 300;
    return Math.max(8, Math.min(baseFontSize * scaleFactor, baseFontSize));
  }, [width, height]);

  const getSelectedMatricValue = useCallback((childData: any) => {
    setSelectedMetric(childData);
  }, []);

  const getCalculatedMetrics = (
    newFormData: any,
    rawFormData: { metrics: any[] },
    showChartFilter: any,
    childData: string,
    combinedColumn: any,
  ) => {
    let updatedFormData: any = { ...rawFormData };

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
        updatedFormData = { ...rawFormData, cols: newFormData };
      }
    }

    if (combinedColumn) {
      const quarterColumn = combinedColumn;

      const isDuplicate = updatedFormData?.cols?.some((col: any) =>
        typeof col === 'string'
          ? col === quarterColumn
          : col?.column_name === quarterColumn?.column_name,
      );

      if (!isDuplicate) {
        updatedFormData.cols = [...updatedFormData.cols, quarterColumn];
      }
    }

    return updatedFormData;
  };

  const handleMetrics = useCallback(
    (childData: any) =>
      getCalculatedMetrics(
        drillHistory.current[drillHistory.current.length - 1]?.groupby ?? [],
        rawFormData,
        showChartFilter,
        childData,
        combinedColumn,
      ),
    [
      rawFormData,
      showChartFilter,
      columns,
      combinedColumn,
      drillHistory.current,
    ],
  );

  const calculatedMetrics = useMemo(
    () => handleMetrics(selectedMetric),
    [handleMetrics, selectedMetric],
  );

  const handleLegendToggle = useCallback((index: number) => {
    setVisibleMetrics(prev => {
      const newState = [...prev];
      newState[index] = !newState[index];
      return newState;
    });
  }, []);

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
    const metrics = calculatedMetrics?.metrics ?? [];
    setVisibleMetrics(metrics.map(() => true)); // all visible initially
  }, [selectedMetric, rawFormData]);

  const getDrillFormData = (
    baseFormData: any,
    groupby: string[],
    selectedItems: any[],
  ) => {
    const updatedGroupby = [...groupby];

    if (combinedColumn && combinedColumn !== 'None') {
      updatedGroupby.push(combinedColumn);
    }

    return {
      ...baseFormData,
      viz_type: baseFormData.viz_type,
      groupby: updatedGroupby,
      adhoc_filters: selectedItems.map(
        (item: { selectedKey: any; selectedValue: any }) => ({
          clause: 'WHERE',
          subject: item.selectedKey,
          operator: '==',
          comparator: item.selectedValue,
          expressionType: 'SIMPLE',
        }),
      ),
    };
  };

  const handleDrilling = (
    updatedColumnArr: any,
    updatedSelectedItems: any[],
  ) => {
    if (selectedMetric !== 'All Indicators') {
      handleMetrics(selectedMetric);
    }

    const drillFormData = getDrillFormData(
      rawFormData,
      updatedColumnArr,
      updatedSelectedItems,
    );

    setIsLoading(true);

    getChartDataRequest({ formData: drillFormData })
      .then(({ json }: any) => {
        const datavalue = json?.result[0]?.data;

        drillHistory.current.push({
          groupby: updatedColumnArr,
          selectedItems: updatedSelectedItems,
          data: datavalue,
        });
        dataHandling(datavalue, updatedSelectedItems);
      })
      .catch((error: Error) => {
        addWarningToast(JSON.stringify(error));
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const elementClicked = (selectedKey: string, selectedValue: any) => {
    const levelIndex = columnsValue.indexOf(selectedKey);
    if (levelIndex === -1) return;
    const updatedColumnArr = columnsValue.slice(0, levelIndex + 2);
    const updatedSelectedItems = [
      ...selectedItems.slice(0, levelIndex),
      { selectedKey, selectedValue },
    ];

    if (combinedColumn && combinedColumn !== 'None') {
      updatedColumnArr.push(combinedColumn);
    }

    setColumnValue(updatedColumnArr);
    setSelectedItems(updatedSelectedItems);
    handleDrilling(updatedColumnArr, updatedSelectedItems);
  };

  const handleBack = () => {
    if (drillHistory.current.length <= 1) return;

    drillHistory.current.pop();
    const previous = drillHistory.current[drillHistory.current.length - 1];
    setColumnValue(previous.groupby);
    setSelectedItems(previous.selectedItems);
    dataHandling(previous.data, previous.selectedItems);
  };

  useEffect(() => {
    if (isInitialLoad.current) {
      dataHandling(data, selectedItems);
      isInitialLoad.current = false;

      const groupby = [rawFormData.cols[0]];

      if (combinedColumn && combinedColumn !== 'None') {
        groupby.push(combinedColumn);
      }
      setColumnValue(groupby);

      drillHistory.current = [
        {
          groupby,
          selectedItems: [],
          data,
        },
      ];
    }
  }, [data, combinedColumn]);

  /* ---------- Last column & click logic ---------- */
  const { lastColumnValue, isBarClickable } = useMemo(() => {
    if (
      combinedColumn &&
      combinedColumn !== 'None' &&
      columnValue[columnValue.length - 1] === combinedColumn
    ) {
      columnValue.pop();
    }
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

  const axisCategoryColumn = useMemo(() => {
    // selectedItems length defines drill depth
    const depth = selectedItems.length;

    // initial level → first column
    if (depth === 0) {
      return rawFormData.cols[0];
    }

    // drill levels → use columnsValue (not columnValue)
    return columnsValue[depth];
  }, [selectedItems.length, columnsValue, rawFormData.cols]);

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
                      const underscorRemove = removeUnderscor(item.selectedKey);
                      const fomatedText = convertStringFormate(underscorRemove);
                      return (
                        <OuterHeaderDiv>
                          <InnerHeaderDiv>
                            <ValueText1>{item.selectedValue}</ValueText1>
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
                          {combinedLabel}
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
                      {combinedLabel}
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
                  {combinedLabel}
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

  const getValueFormatter = useCallback(
    (keyValue: string) => {
      if (!keyValue) return numberFormatter;

      // If reset is active → use global numberFormatter
      if (resetYAxisFormatter) return numberFormatter;

      const columnConfig = rawFormData.columnConfig?.[keyValue];
      const format = columnConfig?.d3NumberFormat;

      return format ? getNumberFormatter(format) : numberFormatter;
    },
    [rawFormData.columnConfig, numberFormatter, resetYAxisFormatter],
  );

  const CustomTooltip = useCallback(
    ({ active, payload, label }: any) => {
      if (!active || !payload || !payload.length) return null;
      const quarterYear = payload[0]?.payload?.quarterYear;
      const displayLabel = `${label}${quarterYear ? ` - ${quarterYear}` : ''}`;
      const underscorRemove = removeUnderscor(lastColumnValue);
      const fomatedText = convertStringFormate(underscorRemove);
      return (
        <TooltipContainer>
          <TooltipCol>
            {fomatedText}:{displayLabel}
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

  const cellColorMap = useMemo(() => {
    const map: Record<string, string[]> = {};

    convertedData.forEach((datum: any) => {
      Object.keys(datum).forEach(key => {
        const { fnColorValue, name } = getFnColor(
          columnValue,
          datum,
          rawFormData.sliceId,
          colorFn,
        );

        if (!map[key]) map[key] = [];
        map[key].push(
          fnColorValue ||
            colorScale.getColor(name, rawFormData.sliceId, colorScheme),
        );
      });
    });

    return map;
  }, [convertedData, columnValue, rawFormData.sliceId, colorScheme]);

  const barComponent = useCallback(
    (keyValue, metricIndex) => {
      if (!visibleMetrics[metricIndex]) return null; // hide bar if legend inactive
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

  const xAxisRotation =
    typeof xAxisLabelRotation === 'number' ? xAxisLabelRotation : 0;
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

  const handleBarClick = useCallback(
    (e: any) => {
      if (e?.activeLabel) {
        elementClicked(lastColumnValue, e.activeLabel);
      }
    },
    [elementClicked, lastColumnValue],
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

  const { chartWidth, barThickness } = useMemo(() => {
    const barThickness =
      convertedData.length < 10 ? 30 : handleBarWidth(convertedData);
    const chartWidth = convertedData.length * (barThickness + BAR_GAP);
    return { chartWidth, barThickness };
  }, [convertedData.length, handleBarWidth]);

  const isLabelVertical = indexAxis === 'x';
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
      top: dataLabelsVerticalAlign ? calculatedTopHeight + 50 : 40,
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

  const { finalChartWidth, finalChartHeight, chartDrawableHeight } =
    useMemo(() => {
      const chartDrawableHeight = Math.max(height - usedHeight, 200);
      const calculatedWidth = chartWidth * rawFormData?.metrics?.length + 100;
      const finalChartWidth = !isLabelVertical
        ? calculatedWidth < width
          ? width
          : calculatedWidth
        : width - 30;

      const finalChartHeight = isLabelVertical
        ? calculatedWidth < chartDrawableHeight
          ? chartDrawableHeight - 15
          : calculatedWidth
        : chartDrawableHeight;
      return { finalChartWidth, finalChartHeight, chartDrawableHeight };
    }, [
      chartWidth,
      rawFormData?.metrics?.length,
      width,
      isLabelVertical,
      height,
      usedHeight,
    ]);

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
      {isLoading ? (
        <LoaderContainer>
          <StyledLoader>
            <img alt={ALT_LOADING} src={LOADING_GIF} />
            <text style={{ marginTop: '10px', color: '#004594' }}>
              Wating on {loaderLabel}
            </text>
          </StyledLoader>
        </LoaderContainer>
      ) : (
        <ChartArea
          width={width}
          height={chartDrawableHeight - 15}
          isLabelVertical={isLabelVertical}
        >
          {!isLoading ? (
            <>
              {convertedData.length > 0 ? (
                <div
                  style={{
                    width: finalChartWidth,
                    height: finalChartHeight,
                  }}
                >
                  <MemoizedBarChart
                    data={convertedData}
                    margin={margin}
                    axisLabel={axisLabel.toLowerCase()}
                    isLabelVertical={isLabelVertical}
                    barThickness={barThickness}
                    onBarClick={(e: any) =>
                      !isBarClickable && handleBarClick(e)
                    }
                    metricBars={metricBars}
                    CustomTooltip={CustomTooltip}
                    xAxisRotation={xAxisRotation}
                    fontSize={fontSize}
                    axisCategoryColumn={axisCategoryColumn}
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
      )}
    </Styles>
  );
}

export default React.memo(SupersetPluginDrillDownChart);
