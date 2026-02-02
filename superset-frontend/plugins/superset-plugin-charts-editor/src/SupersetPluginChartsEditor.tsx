/* eslint-disable import/no-extraneous-dependencies */
// eslint-disable-next-line no-restricted-syntax
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from 'react';
import {
  styled,
  CategoricalColorNamespace,
  getTimeFormatterForGranularity,
  ensureIsArray,
  getNumberFormatter,
} from '@superset-ui/core';
import { useToasts } from 'src/components/MessageToasts/withToasts';
import { Chart, ReactGoogleChartEvent } from 'react-google-charts';
import { SupersetPluginChartsEditorProps } from './types';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import MetricsDropdown from '../../helpingMethoads/metricsDropdownNew';
import ColumnsDropdown from '../../helpingMethoads/columnsDropdownNew';
import { CustomLoader } from '../../customComponents/errorMsgCard';
import { rgbaToHex } from '../../helpingMethoads/methods';

const Styles = styled.div`
  border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
  background-color: ${(props: any) => props.color};
`;
interface HeaderTextProps {
  fontSize: number;
  bold: boolean;
  headerFontColor: string;
  underLine: boolean;
  italic: boolean;
}

const HeaderText = styled.text<HeaderTextProps>`
  font-size: ${(props: HeaderTextProps) => props.fontSize}px;
  font-weight: ${(props: HeaderTextProps) => (props.bold ? 'bold' : 'none')};
  color: ${(props: HeaderTextProps) => props.headerFontColor};
  text-decoration: ${(props: HeaderTextProps) =>
    props.underLine ? 'underline' : 'none'};
  font-style: ${(props: HeaderTextProps) => (props.italic ? 'italic' : 'none')};
`;

const HeaderContainer = styled.div`
  display: flex;
  align-items: center;
  // margin-bottom: 10px;
  justify-content: center;
`;
const WarningContainer = styled.div`
  display: flex;
  height: 50%;
  justify-content: center;
  align-items: center;
  flex-direction: column;
`;
const FirstWarningLine = styled.text`
  font-size: 14px;
`;

interface DropDownTextProps {
  fontSize: number;
  textColor: string;
}
const DropDownText = styled.text<DropDownTextProps>`
  margin-left: 10px;
  font-weight: bold;
  font-size: ${(props: DropDownTextProps) => props.fontSize}px;
  display: block;
  height: 20px;
  color: ${(props: DropDownTextProps) => props.textColor};
`;
interface DrioDownContainerProps {
  bgColor: string;
}
const DrioDownContainer = styled.div<DrioDownContainerProps>`
  display: flex;
  margin-bottom: 10px;
  border: solid 1px #cdcdcd;
  border-radius: 4px;
  padding: 4px 0;
  width: 98.5%;
  margin-left: 2px;
  box-shadow:
    rgba(67, 71, 85, 0.27) 0px 0px 0.25em,
    rgba(90, 125, 188, 0.05) 0px 0.25em 1em;
  background-color: ${(props: DrioDownContainerProps) => props.bgColor};
  margin-left: 5px;
`;
export const DTTM_ALIAS = '__timestamp';

export default function SupersetPluginChartsEditor(
  props: SupersetPluginChartsEditorProps,
) {
  const {
    height,
    columns,
    width,
    headerText,
    backgroundColorScheme,
    headerColorScheme,
    bold,
    italic,
    legendOptions,
    underLine,
    chartOption,
    fontSize,
    colorScheme,
    xAxisLabel,
    xAxisLabelRotation,
    pieChart3D,
    donutInnerRadius,
    showValue,
    formData,
    showChartFilter,
    containerColorScheme,
    dropdownColorScheme,
    ddTextColor,
    ddHeaderFontSize,
    ddColumnWidth,
    ddMetricsWidth,
    chartColorScheme,
    ddOptionText,
    dropdownBgScheme,
    ddOptionFont,
    queriesData,
    setDataMask,
    filters,
    timeGrain,
    numberFormatter,
    xAxisTitle,
  } = props;

  const headerFontColor = `rgba(${headerColorScheme.r}, ${headerColorScheme.g}, ${headerColorScheme.b}, ${headerColorScheme.a})`;
  const containerRef = useRef<any>(null);
  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const { addWarningToast } = useToasts();
  const [selectedMetric, setSelectedMetric] = useState(formData?.metrics[0]);
  const [selectedColumn, setSelectedColumn] = useState(columns[0]);
  const [transformedAa, setTransformedAa] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [newFormDataValue, setNewFormDataValue] = useState({
    ...queriesData,
    metrics: showChartFilter ? queriesData?.metrics[0] : queriesData?.metrics,
    cols: [columns[0]],
    groupby: [columns[0]],
  });

  const handleOptions: any = (item: any) => {
    const baseOptions = {
      hAxis: {
        title: xAxisLabel ? xAxisTitle || columns[columns.length - 1] : null,
        // title: xAxisLabel ? xAxisTitle || columns[columns.length - 1] : null,
        slantedText: xAxisLabelRotation !== 'none',
        slantedTextAngle: xAxisLabelRotation,
        textStyle: { fontSize: 12, color: '#000' },
      },
      legend: { position: legendOptions },
      colors: colorScale.colors,
      backgroundColor: {
        fill: rgbaToHex(
          backgroundColorScheme.r,
          backgroundColorScheme.g,
          backgroundColorScheme.b,
        ),
      },
      chartArea: {
        width: '85%',
        height: '70%',
        backgroundColor: rgbaToHex(
          chartColorScheme.r,
          chartColorScheme.g,
          chartColorScheme.b,
        ),
      },
    };

    if (item === 'PieChart' || item === 'DonutChart') {
      return {
        ...baseOptions,
        is3D: pieChart3D,
        pieHole: item === 'DonutChart' ? donutInnerRadius / 10 : 0,
        pieSliceText: !showValue && 'none', // <-- This line is key
        tooltip: {
          isHtml: false,
          textStyle: { fontSize: 12 },
        },
      };
    }

    return {
      ...baseOptions,
      annotations: {
        alwaysOutside: !!showValue,
        textStyle: { fontSize: 14, color: '#000' },
      },
    };
  };

  // ********************* Cross Filters *********************
  const isActiveFilterValue = useCallback(
    function isActiveFilterValue(key: string, val: any) {
      return !!filters && filters[key]?.includes(val);
    },
    [filters],
  );
  const timestampFormatter = useCallback(
    value => getTimeFormatterForGranularity(timeGrain)(value),
    [timeGrain],
  );

  const getCrossFilterDataMask = useCallback(
    (key: string, value: any) => {
      let updatedFilters = { ...(filters || {}) };
      if (filters && isActiveFilterValue(key, value)) {
        updatedFilters = {};
      } else {
        updatedFilters = {
          [key]: [value],
        };
      }
      if (
        Array.isArray(updatedFilters[key]) &&
        updatedFilters[key].length === 0
      ) {
        delete updatedFilters[key];
      }

      const groupBy = Object.keys(updatedFilters);
      const groupByValues = Object.values(updatedFilters);
      const labelElements: string[] = [];
      groupBy.forEach(col => {
        const isTimestamp = col === DTTM_ALIAS;
        const filterValues = ensureIsArray(updatedFilters?.[col]);
        if (filterValues.length) {
          const valueLabels = filterValues.map((value: any) =>
            isTimestamp ? timestampFormatter(value) : value,
          );
          labelElements.push(`${valueLabels.join(', ')}`);
        }
      });

      return {
        dataMask: {
          extraFormData: {
            filters:
              groupBy.length === 0
                ? []
                : groupBy.map(col => {
                    const val = ensureIsArray(updatedFilters?.[col]);
                    if (!val.length)
                      return {
                        col,
                        op: 'IS NULL' as const,
                      };
                    return {
                      col,
                      op: 'IN' as const,
                      val: val.map((el: any) =>
                        el instanceof Date ? el.getTime() : el!,
                      ),
                      grain: col === DTTM_ALIAS ? timeGrain : undefined,
                    };
                  }),
          },
          filterState: {
            label: labelElements.join(', '),
            value: groupByValues.length ? groupByValues : null,
            filters:
              updatedFilters && Object.keys(updatedFilters).length
                ? updatedFilters
                : null,
          },
        },
        isCurrentValueSelected: isActiveFilterValue(key, value),
      };
    },
    [filters, isActiveFilterValue, timestampFormatter, timeGrain],
  );

  // ********************* End *********************

  const chartEvents: ReactGoogleChartEvent[] = useMemo(
    () => [
      {
        eventName: 'select',
        callback: ({ chartWrapper }: any) => {
          const chart = chartWrapper.getChart();
          const selection = chart.getSelection();

          if (selection.length === 1) {
            const [selectedItem] = selection;
            const dataTable = chartWrapper.getDataTable();
            const { row } = selectedItem;
            if (row !== null) {
              const columnCount = dataTable.getNumberOfColumns();
              for (let col = 0; col < columnCount; col += 1) {
                const role = dataTable.getColumnRole(col);
                if (!role || role === 'domain') {
                  const columnLabel = dataTable.getColumnLabel(col);
                  const value = dataTable.getValue(row, col);
                  setDataMask(
                    getCrossFilterDataMask(columnLabel, value).dataMask,
                  );
                  break;
                }
              }
            }
          }
        },
      },
    ],
    [getCrossFilterDataMask, setDataMask],
  );

  const handleMetrics = useCallback(
    (childData: any) => {
      const isMetricMatched = queriesData?.metrics.filter((item: any) => {
        if (showChartFilter) {
          if (item.label !== undefined && item.label === childData) return item;
          if (item === childData) return item;
        }
        return false;
      });

      if (showChartFilter) {
        newFormDataValue.metrics =
          childData !== 'All Indicators'
            ? isMetricMatched
            : queriesData?.metrics;
      }

      return newFormDataValue;
    },
    [newFormDataValue, queriesData, showChartFilter],
  );

  const handleColumns = useCallback(
    (selectedColumn: any) => ({
      ...newFormDataValue,
      cols: [selectedColumn],
    }),
    [newFormDataValue],
  );

  const getSelectedMatricValue = (childData: any) => {
    setSelectedMetric(childData);
    setNewFormDataValue(handleMetrics(childData));
  };

  const getSelectedColumnValue = (childData: any) => {
    setSelectedColumn(childData);
    setNewFormDataValue(handleColumns(childData));
  };

  const handleConvertedData = (convertedData: any[]) => {
    if (!convertedData?.length) return;

    const filteredData = convertedData.filter(obj =>
      Object.values(obj).every(value => value !== null && value !== undefined),
    );

    const headers = Object.keys(filteredData[0]);

    const chartColumns = headers.flatMap(key => {
      if (columns.includes(key)) {
        return [key]; // domain (label)
      }
      return [
        key, // value
        { role: 'tooltip', type: 'string' },
        ...(showValue ? [{ role: 'annotation' }] : []),
      ];
    });

    const chartData = filteredData.map(row =>
      headers.flatMap(key => {
        const columnConfig = formData.columnConfig?.[key];
        const numberFormat = columnConfig?.d3NumberFormat || '';
        if (columns.includes(key)) {
          return [row[key]];
        }
        const value = row[key];
        let text = '';
        if (numberFormat) {
          const a = getNumberFormatter(numberFormat);
          text = a(value);
        } else {
          text = numberFormatter(value);
        }
        return [
          value,
          `${key}: ${text}`, // tooltip
          ...(showValue ? [String(text)] : []), // annotation
        ];
      }),
    );

    setTransformedAa([chartColumns, ...chartData]);
  };

  const handleApiCalling = (newFormData: any, selectedColumn: any) => {
    setIsLoading(true);
    if (newFormData?.cols !== undefined) {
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
          newData.sort((a: string, b: string) =>
            String(a?.[selectedColumn] || '').localeCompare(
              String(b?.[selectedColumn] || ''),
            ),
          );
          handleConvertedData(newData);
          setIsLoading(false);
        })
        .catch((error: any) => {
          addWarningToast(error);
          setIsLoading(false);
        });
    }
  };

  useEffect(() => {
    if (
      newFormDataValue?.cols !== undefined &&
      selectedColumn.length !== 0 &&
      selectedMetric.length !== 0
    ) {
      handleApiCalling(newFormDataValue, selectedColumn);
    }
  }, [newFormDataValue, selectedColumn, selectedMetric]);

  return (
    <Styles
      ref={containerRef}
      color={rgbaToHex(
        containerColorScheme.r,
        containerColorScheme.g,
        containerColorScheme.b,
      )}
    >
      <HeaderContainer>
        <HeaderText
          bold={bold}
          italic={italic}
          underLine={underLine}
          headerFontColor={headerFontColor}
          fontSize={fontSize}
        >
          {headerText}
        </HeaderText>
      </HeaderContainer>
      {columns?.length > 1 || showChartFilter ? (
        <DrioDownContainer
          bgColor={rgbaToHex(
            dropdownColorScheme.r,
            dropdownColorScheme.g,
            dropdownColorScheme.b,
          )}
        >
          {columns?.length > 1 ? (
            <div
              style={{
                maxWidth: `${ddColumnWidth}%`,
                minWidth: `${ddColumnWidth}%`,
              }}
            >
              <DropDownText
                textColor={rgbaToHex(
                  ddTextColor.r,
                  ddTextColor.g,
                  ddTextColor.b,
                )}
                fontSize={ddHeaderFontSize}
              >
                Columns Doropdown
              </DropDownText>

              <ColumnsDropdown
                bgColor={rgbaToHex(
                  dropdownBgScheme.r,
                  dropdownBgScheme.g,
                  dropdownBgScheme.b,
                )}
                textColor={rgbaToHex(
                  ddOptionText.r,
                  ddOptionText.g,
                  ddOptionText.b,
                )}
                fontSize={ddOptionFont}
                formData={queriesData}
                showChartFilter={columns?.length > 1}
                getSelectedColumnValue={getSelectedColumnValue}
                selectedMetricValue={selectedColumn}
              />
            </div>
          ) : null}

          <div
            style={{
              maxWidth: `${ddMetricsWidth}%`,
              minWidth: `${ddMetricsWidth}%`,
            }}
          >
            {showChartFilter && (
              <DropDownText
                textColor={rgbaToHex(
                  ddTextColor.r,
                  ddTextColor.g,
                  ddTextColor.b,
                )}
                fontSize={ddHeaderFontSize}
              >
                Metrics Doropdown
              </DropDownText>
            )}
            <MetricsDropdown
              bgColor={rgbaToHex(
                dropdownBgScheme.r,
                dropdownBgScheme.g,
                dropdownBgScheme.b,
              )}
              textColor={rgbaToHex(
                ddOptionText.r,
                ddOptionText.g,
                ddOptionText.b,
              )}
              fontSize={ddOptionFont}
              formData={queriesData}
              showChartFilter={showChartFilter}
              getSelectedMatricValue={getSelectedMatricValue}
              selectedMetricValue={selectedMetric}
            />
          </div>
        </DrioDownContainer>
      ) : null}

      <div
        style={{
          overflowY: chartOption.length === 1 ? undefined : 'auto',
        }}
      >
        <div
          style={{
            width: width - 30,
            height: height - 100,
            flexDirection: 'row',
            display: chartOption.length === 1 ? 'block' : 'flex',
            flexWrap: 'wrap',
            marginLeft: '8px',
          }}
        >
          {isLoading ? (
            <CustomLoader />
          ) : (
            <>
              {/* {console.log('transformedAa', transformedAa)} */}
              {transformedAa ? (
                <>
                  {chartOption.map((item: any, i: any) => (
                    <div
                      style={{
                        border: 'solid 1px #cdcdcd',
                        boxShadow:
                          ' rgba(67, 71, 85, 0.27) 0px 0px 0.25em, rgba(90, 125, 188, 0.05) 0px 0.25em 1em',
                      }}
                    >
                      <Chart
                        key={i}
                        chartType={item === 'DonutChart' ? 'PieChart' : item}
                        data={transformedAa}
                        options={handleOptions(item)}
                        width={
                          chartOption.length === 1 ? width - 20 : width / 2 - 20
                        }
                        height={height - 110}
                        chartEvents={chartEvents}
                      />
                    </div>
                  ))}
                </>
              ) : (
                <WarningContainer>
                  <div>
                    <FirstWarningLine>
                      Data is not available for the selected METRICS.
                    </FirstWarningLine>
                  </div>
                </WarningContainer>
              )}
            </>
          )}
        </div>
      </div>
    </Styles>
  );
}
