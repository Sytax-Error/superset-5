import React, { useEffect, useState, useRef } from 'react';
import {
  styled,
  CategoricalColorNamespace,
  t,
  getNumberFormatter,
} from '@superset-ui/core';
import {
  SupersetPluginDrillDownChartProps,
  SupersetPluginDrillDownChartStylesProps,
} from './types';
import {
  getMaxScaleValue,
  removeUnderscor,
  convertStringFormate,
  removeParenthesesFromString,
  quarterAndYear,
} from '../../helpingMethoads/methods';
// import ChartDataLabels from 'chartjs-plugin-datalabels';
import backIcon from '../src/images/back_icon.png';

import MetricsDropdown from 'plugins/helpingMethoads/metricsDropdownNew';
import horizontalBarIcon from '../src/images/horizontal_bar.png';
import verticalBarIcon from '../src/images/vertical_bar.png';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import LOADING_GIF from 'src/assets/images/loading.gif';
import { useToasts } from 'src/components/MessageToasts/withToasts';
import {
  BarChart,
  Bar,
  Rectangle,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';

export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 50;
const HALF = 0.5;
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
  max-width: 50%;
  width: ${LOADER_WIDTH}px;
  img {
    width: ${SPINNER_WIDTH}px;
    margin-left: ${(LOADER_WIDTH - SPINNER_WIDTH) * HALF}px;
  }
  div {
    width: 100%;
    margin-top: ${theme.gridUnit * MARGIN_MULTIPLIER}px;
    text-align: center;
    font-weight: ${theme.typography.weights.normal};
    font-size: ${theme.typography.sizes.l}px;
    color: ${theme.colors.grayscale.light1};
  }
  `}
`;

const Styles = styled.div<SupersetPluginDrillDownChartStylesProps>`
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
  position: absolute;
  top: 0px;
  // overflow-y: ${({ overflow }: any) => overflow};
`;

const Container = styled.div<SupersetPluginDrillDownChartStylesProps>`
  display: flex;
  justify-content: center;
  align-items: 'center';
`;

const Header = styled.div<SupersetPluginDrillDownChartStylesProps>`
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
  margin-left: 10px;
`;

const LeftContainer = styled.div<SupersetPluginDrillDownChartStylesProps>`
  border: ${({ showBorder }: any) => (showBorder ? 'solid 1px' : 'none')};
  border-radius: 4px;
  padding: 0px 5px;
`;

const ValueDiv = styled.div<SupersetPluginDrillDownChartStylesProps>`
  align-items: center;
  margin-top: 6px;
`;

const SelectedValueText = styled.text<SupersetPluginDrillDownChartStylesProps>`
  align-items: center;
  display: flex;
  font-size: 13px;
  color: #000;
`;

const ValueText = styled.text<SupersetPluginDrillDownChartStylesProps>`
  color: #000;
  font-weight: 500;
  font-size: 12px;
  align-self: center;
`;
const ValueText1 = styled.text<SupersetPluginDrillDownChartStylesProps>`
  color: #000;
  font-weight: 500;
  font-size: 12px;
  align-self: center;
`;

const HeaderText = styled.text<SupersetPluginDrillDownChartStylesProps>`
  font-size: 14px;
  font-weight: bold;
`;
const YearText = styled.text<SupersetPluginDrillDownChartStylesProps>`
  font-size: 14px;
  font-weight: bold;
`;

const RightIcon = styled.div<SupersetPluginDrillDownChartStylesProps>`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin-right: 16px;
`;

const Button = styled.button<SupersetPluginDrillDownChartStylesProps>`
  margin-right: 10px;
  outline: none;
  border: none;
`;
const OuterHeaderDiv = styled.div<SupersetPluginDrillDownChartStylesProps>`
  display: flex;
  align-items: center;
  justify-content: center;
`;

const InnerHeaderDiv = styled.div<SupersetPluginDrillDownChartStylesProps>`
  display: flex;
  justify-content: center;
  flex-direction: column;
`;
const Line = styled.div<SupersetPluginDrillDownChartStylesProps>`
  border: solid 1px;
  opacity: 0.5;
`;

const WaringContainer = styled.div<SupersetPluginDrillDownChartStylesProps>`
  justify-content: center;
  display: flex;
  align-items: center;
  position:;
  width: auto;
  height: inherit;
`;
const WaringTextValues = styled.text<SupersetPluginDrillDownChartStylesProps>`
  font-size: 15px;
  font-weight: 600;
`;

const WaringText = styled.text<SupersetPluginDrillDownChartStylesProps>`
  font-size: 12px;
`;

export default function SupersetPluginDrillDownChart(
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
  } = props;
  const { addWarningToast } = useToasts();
  const containerRef = useRef<any>(null);
  const [dataValue, setDataValue] = useState<any>([]);
  const [columnValue, setColumnValue] = useState([columns[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);

  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const [indexAxis, setIndexAxis] = useState<'x' | 'y'>('x'); // Default value 'y'
  const axisLabel = indexAxis === 'y' ? 'Vertical' : 'Horizontal';
  const [selectedMetric, setSelectedMetric] = useState('All Indicators');
  const [isLoading, setIsLoading] = useState(true);
  let newFormData = { ...rawFormData, cols: [columns[0]] };

  const processItems = (selectedItems: any, dataValue: any) => {
    return dataValue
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
  };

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

  const handleManageQuarters = (updatedMatchedItems: any) => {
    let a = updatedMatchedItems;
    const colsLength = columns.length;
    if (colsLength > 1 && currentQuarter && combinedColumn) {
      const quarterKey = combinedColumn;

      const isQuarterAvailable = a.every(
        (item: any) => quarterKey in item && item[quarterKey],
      );

      if (isQuarterAvailable) {
        let quarterToFilter =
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
            updated.sort((a: any, b: any) =>
              String(a[col] || '')?.localeCompare(String(b[col] || '')),
            );
            const a = handleManageQuarters(updated);
            setDataValue(a);
            setConvertedData(a);
          } else {
            newData.sort((a: any, b: any) =>
              String(a[columns[0]] || '')?.localeCompare(
                String(b[columns[0]] || ''),
              ),
            );
            const abc = handleManageQuarters(newData);
            setDataValue(abc);
            setConvertedData(abc);
          }
        })
        .catch((error: Response) => {
          addWarningToast(error);
        })
        .finally(() => {
          console.log('api calling value final block');
          setIsLoading(false);
        });
    }
  };

  useEffect(() => {
    if (combinedColumn) {
      const quarterColumn = combinedColumn;

      const isDuplicate = newFormData?.cols.some(
        (col: any) =>
          (typeof col === 'string' && col === quarterColumn) ||
          (typeof col === 'object' &&
            col?.column_name === quarterColumn?.column_name) ||
          (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
      );

      if (!isDuplicate) {
        newFormData.cols = [...newFormData?.cols, quarterColumn];
      }
    }

    handleApiCalling(newFormData, selectedItems, columnValue);
  }, [currentQuarter, showChartFilter]);

  const handleAxisToggle = () => {
    const newIndexAxis = indexAxis === 'y' ? 'x' : 'y';
    setIndexAxis(newIndexAxis);
  };

  const columnsValue = columns;

  const elementClicked = (key: any, value: any) => {
    let atLevel = columnsValue.indexOf(key);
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

  const columnLastIndex = columnValue.length - 1;
  const lastStatFound = columnValue[columnLastIndex]?.toLowerCase();
  const lastColumnValue = columnValue[columnLastIndex];

  let a: any = false;
  if (drillDownUpto === 'Default value') {
    if (columns[columns.length - 1] === lastStatFound) {
      a = true;
    }
  } else {
    if (drillDownUpto === lastStatFound) {
      a = true;
    }
  }

  const selectedItemLastIndex = selectedItems.length;
  const removeUnderscorText = removeUnderscor(
    columnValue[selectedItemLastIndex],
  );
  const lastColumnstringFomation = convertStringFormate(removeUnderscorText);

  const handleBarClick = (e: any) => {
    if (e && e.activeLabel) {
      elementClicked(lastColumnValue, e.activeLabel);
    }
  };

  const renderVerticalBarLabel = ({ x, y, width, value }: any) => {
    const centerX = x + width / 2;
    const centerY = y - 20; // slightly above the bar

    return (
      <text
        x={centerX}
        y={centerY}
        textAnchor="middle"
        transform={`rotate(-90, ${centerX}, ${centerY})`} // rotate around its center
        fontSize={12}
        fill="#000"
      >
        {numberFormatter(value)}
      </text>
    );
  };
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          style={{
            backgroundColor: 'white',
            border: '1px solid #ccc',
            padding: '10px',
            borderRadius: '5px',
          }}
        >
          <p style={{ marginBottom: '4px', fontWeight: 'bold' }}>{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={`item-${index}`} style={{ color: entry.color, margin: 0 }}>
              {entry.name}: {numberFormatter(entry.value)}
            </p>
          ))}
        </div>
      );
    }

    return null;
  };

  const renderBar = (keyValue: any) => {
    return (
      <Bar
        dataKey={keyValue}
        label={
          show_values
            ? dataLabelsVerticalAlign
              ? renderVerticalBarLabel
              : {
                  position: 'top',
                  fill: '#000',
                  fontSize: 12,
                  formatter: (value: number) => `${numberFormatter(value)}`,
                }
            : false
        }
      >
        {convertedData.map((_: any, index: any) => (
          <Cell
            key={`cell-${index}`}
            fill={colorScale.colors[index % colorScale.colors.length]}
          />
        ))}
      </Bar>
    );
  };

  return (
    <Styles
      ref={containerRef}
      boldText={props.boldText}
      height={height}
      width={width}
    >
      <Container>
        <HeaderText>{props.headerText}</HeaderText>
      </Container>

      <Header>
        <LeftContainer showBorder={showDrilldownHeader}>
          {/* {finalYear === true ? (
            <YearText>
              {uniqueYears?.map((year, index) => (
                <span style={{ marginRight: 4 }} key={index}>
                  {year}
                </span>
              ))}
            </YearText>
          ) : null} */}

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
                            <Line
                              style={{ border: 'solid 1px', opacity: 0.5 }}
                            ></Line>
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

        <RightIcon>
          <Button onClick={handleAxisToggle}>
            {axisLabel === 'Vertical' ? (
              <img
                height="26px"
                width="36px"
                src={verticalBarIcon}
                alt="down"
              />
            ) : (
              <img
                height="26px"
                width="36px"
                src={horizontalBarIcon}
                alt="down"
              />
            )}
          </Button>
          {selectedItems.length !== 0 ? (
            <div className="pointer" onClick={() => handleBack()}>
              <img height="36px" width="36px" src={backIcon} alt="down" />
            </div>
          ) : null}
        </RightIcon>
      </Header>

      {showChartFilter && convertedData.length > 0 && (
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
          width: width,
          height: height - 100,
          overflowY: axisLabel === 'Vertical' ? 'inherit' : 'hidden',
          overflowX: axisLabel === 'Horizontal' ? 'inherit' : 'hidden',
        }}
      >
        {!isLoading ? (
          <>
            {dataValue.length > 0 ? (
              // <div
              //   style={{
              //     width:
              //       axisLabel === 'Horizontal'
              //         ? chartWidth * rawFormData?.metrics?.length + 100 < width
              //           ? width
              //           : chartWidth * rawFormData?.metrics?.length + 100
              //         : width,
              //     height:
              //       axisLabel === 'Vertical'
              //         ? chartWidth * rawFormData?.metrics?.length + 100
              //         : height - 100,
              //   }}
              // >
              <>
                {convertedData.length !== 0 && (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={convertedData}
                      onClick={e => !a && handleBarClick(e)}
                      // maxBarSize={30}
                      barCategoryGap={20}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey={lastColumnValue || 'name'} />
                      <YAxis
                        domain={[
                          0,
                          (dataMax: number) => Math.ceil(dataMax * 1.2),
                        ]}
                      />
                      <Tooltip content={<CustomTooltip />} />{' '}
                      {/* custom tooltip here */}
                      {rawFormData?.metrics?.map((item: any) => {
                        let keyValue;
                        if (typeof item === 'string') {
                          keyValue = item;
                        } else {
                          keyValue = item.label;
                        }
                        return renderBar(keyValue);
                      })}
                      {combinedColumn && renderBar(combinedColumn)}
                    </BarChart>

                    {/* <Bar
                      redraw={true}
                      ref={containerRef1}
                      width={chartWidth}
                      height={height}
                      data={chartData}
                      // plugins={show_values ? [ChartDataLabels] : []}
                      options={handleChartOptions(convertedData)}
                      onClick={onClick}
                    /> */}
                  </ResponsiveContainer>
                )}
              </>
            ) : (
              // </div>
              <WaringContainer>
                <WaringText>
                  There is no data for selected{' '}
                  <WaringTextValues>
                    {/* {lastColumnstringFomation}:{' '} */}
                    {/* /                    {selectedItems[selectedItems.length - 1].value} */}
                  </WaringTextValues>
                </WaringText>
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
    </Styles>
  );
}
