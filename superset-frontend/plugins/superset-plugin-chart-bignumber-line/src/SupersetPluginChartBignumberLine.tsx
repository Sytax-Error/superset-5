/* eslint-disable no-restricted-syntax */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable prefer-destructuring */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useRef } from 'react';
import { styled, CategoricalColorNamespace } from '@superset-ui/core';
import { useAtomValue } from 'jotai';
import { dashboardFilterSelected } from 'src/views/atoms';
import { Bar, Line } from 'react-chartjs-2';

import ChartDataLabels from 'chartjs-plugin-datalabels';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  BarElement,
  Legend,
  ChartOptions,
} from 'chart.js';
import { ErrorMsgCard } from '../../customComponents/errorMsgCard';
import {
  handleBarWidth,
  state_data,
  district_data,
  quarterNames,
  getMaxScaleValue,
} from '../../helpingMethoads/methods';

import {
  SupersetPluginChartBignumberLineProps,
  SupersetPluginChartBignumberLineStylesProps,
} from './types';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
  BarElement,
  ChartDataLabels,
);

const Styles = styled.div<SupersetPluginChartBignumberLineStylesProps>`
  padding: ${({ theme }: any) => theme.gridUnit * 4}px;
  border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;

  h3 {
    /* You can use your props to control CSS! */
    margin-top: 0;
    margin-bottom: ${({ theme }: any) => theme.gridUnit * 3}px;
    font-size: ${({ theme, headerFontSize }: any) =>
      theme.typography.sizes[headerFontSize]}px;
    font-weight: ${({ theme, boldText }: any) =>
      theme.typography.weights[boldText ? 'bold' : 'normal']};
  }

  pre {
    height: ${({ theme, headerFontSize, height }: any) =>
      height - theme.gridUnit * 12 - theme.typography.sizes[headerFontSize]}px;
  }
`;
const TitleDiv = styled.div<{ large: string; small: string }>`
  display: flex;
  flex-direction: column;

  .innerDiv {
    display: flex;
    flex-direction: row;
    align-item: center;
    // align-self: flex-start;
  }

  .titleText {
    font-weight: bold;
    font-size: ${({ large }: any) => large};
    align-self: flex-start;
  }

  .resultText {
    font-weight: bold;
    font-size: ${({ small }: any) => small};
    // align-self: flex-end;
    align-self: center;
    // line-height: 3.1;
    margin-left: 5px;
  }

  .subheaderText {
    // font-weight: bold;
    // font-size: ${({ small }: any) => small};
  }
`;
const TitleDiv1 = styled.div<{ large: string; small: string }>`
  display: flex;
  flex-direction: column;

  .innerDiv {
    display: flex;
    flex-direction: column;
    align-self: flex-start;
  }

  .titleText {
    font-weight: bold;
    font-size: ${({ large }: any) => large};
    align-self: flex-start;
  }

  .resultText {
    font-weight: bold;
    font-size: ${({ small }: any) => small};
  }

  .subheaderText {
    // font-weight: bold;
    // font-size: ${({ small }: any) => small};
  }
`;

export default function SupersetPluginChartBignumberLine(
  props: SupersetPluginChartBignumberLineProps,
) {
  const {
    data,
    height,
    width,
    numberFormatter,
    errorMSG,
    columns,
    showFinyear,
    yearRangeSelector,
    showTotalValue,
    metrics,
    colorScheme,
    headerText,
    headerFontSize,
    boldText,
    custommetrics,
    colorPicker,
    showChart,
    showMixedChart,
    show_values,
    show_labels,
    show_yaxislabels,
    show_yaxisgrid,
    dataLabelsVerticalAlign,
    showOrignalValue,
  } = props;

  const chartRef = useRef();

  const { r, g, b } = colorPicker;
  const mainColor = `rgba(${r}, ${g}, ${b}, 1)`;
  const mainColor1 = `rgba(${r}, ${g}, ${b}, 0)`;

  const containerRef = useRef(null);

  const isFilterSelectedOnDashboard = useAtomValue(dashboardFilterSelected);

  const colorScale = CategoricalColorNamespace.getScale(colorScheme);

  const xsmall = `${
    Math.min(showChart ? width / 2 : width, showChart ? height / 2 : height) *
    0.01
  }px`;
  const small = `${
    Math.min(showChart ? width / 2 : width, showChart ? height / 2 : height) *
    0.1
  }px`;
  const meadium = `${
    Math.min(showChart ? width / 2 : width, showChart ? height / 2 : height) *
    0.15
  }px`;
  const large = `${
    Math.min(showChart ? width / 2 : width, showChart ? height / 2 : height) *
    0.2
  }px`;
  const receivedSequence = [
    '1st Installment',
    '2nd Installment',
    '2nd child Installment',
  ];

  const normalizePaymentType = (paymentType: any) => {
    // Normalize variations for "1st Installment"
    if (
      paymentType === '1st Installment' ||
      paymentType === 'First Installment'
    ) {
      return '1st Installment';
    }

    // Normalize variations for "2nd Installment"
    if (
      paymentType === '2nd Installment' ||
      paymentType === 'Second Installment'
    ) {
      return '2nd Installment';
    }

    // Normalize variations for "2nd child Installment"
    if (
      paymentType === 'Single Installment' ||
      paymentType === '2nd child Installment' ||
      paymentType === '2nd girl child Installment'
    ) {
      return '2nd child Installment';
    }

    // Return the original payment type if no match is found
    return paymentType;
  };

  // Check if "First Installment" exists in the data
  const hasFirstInstallment = data?.some(
    item => normalizePaymentType(item.payment_type) === '1st Installment',
  );

  const handleSortedData = () => {
    if (hasFirstInstallment) {
      // Sort the data based on the received sequence
      return data.sort((a, b) => {
        const indexA = receivedSequence.indexOf(
          normalizePaymentType(a.payment_type),
        );
        const indexB = receivedSequence.indexOf(
          normalizePaymentType(b.payment_type),
        );

        // Handle cases where a payment type is not in the sequence
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;

        return indexA - indexB;
      });
    }
    return [...data]?.sort((a, b) => {
      const yearA = (a?.quarter_year as string)?.split(' ')[1];
      const yearB = (b?.quarter_year as string)?.split(' ')[1];
      const quarterA = (a.quarter_year as string)?.split('Q')[1]?.split('(')[0];
      const quarterB = (b?.quarter_year as string)
        ?.split('Q')[1]
        ?.split('(')[0];
      if (yearA && yearB) {
        if (yearA === yearB) {
          return quarterB.localeCompare(quarterA);
        }
        return yearB.localeCompare(yearA);
      }
      return 0;
    });
  };

  let dataValue: any[] = [];

  if (isFilterSelectedOnDashboard) {
    dataValue = handleSortedData();
  } else {
    dataValue = handleSortedData();
  }

  dataValue?.sort((a: any, b: any) =>
    String(a[columns[0]] || '')?.localeCompare(String(b[columns[0]] || '')),
  );

  const getColValues = (data: any, key: any) =>
    data.map((item: any) => item[key]);

  const getMetricsValues = (data: any, key: any) =>
    data.map((item: any) => item[key]);

  let metricsData: any;

  // Check if metrics[0] exists

  if (typeof metrics[0] === 'string' && metrics[0] === 'count') {
    // Convert the string to uppercase
    metricsData = metrics[0];
  } else if (typeof metrics[0] === 'object' && metrics[0].label) {
    // Convert the label to uppercase if it's an object
    metricsData = metrics[0].label;
  } else if (typeof metrics[0] === 'string') {
    // Convert the label to uppercase if it's an object
    metricsData = metrics[0];
  } else {
    metricsData = 'null'; // Fallback for unexpected cases
  }
  let metricsData1: any;

  // Check if metrics[0] exists

  if (typeof metrics[0] === 'string') {
    const matchingMetric = custommetrics?.find((metric: any) => {
      if (typeof metrics[0] === 'string' && metric.metric_name === metrics[0]) {
        return true; // Match found for string
      }
      if (
        typeof metrics[0] === 'object' &&
        metric.metric_name === metrics[0].label
      ) {
        return true; // Match found for object
      }
      return false;
    });

    // Set metricsData1 if a matching custommetric is found
    if (matchingMetric) {
      metricsData1 = matchingMetric.expression;
    }
  } else if (typeof metrics[0] === 'object') {
    if (metrics[0].label && metrics[0].sqlExpression) {
      metricsData1 = metrics[0].sqlExpression;
    } else if (metrics[0].aggregate) {
      metricsData1 = metrics[0].aggregate;
    } else {
      metricsData1 = 'null';
    }
  } else {
    metricsData1 = 'null'; // Fallback for unexpected cases
  }

  const newData = handleSortedData()?.map(item => {
    if (!item || typeof item !== 'object') return item;
    const newObj: Record<string, any> = { ...item };
    for (const key in newObj) {
      const value = newObj[key];
      if (value && typeof value === 'object' && 'c' in value) {
        newObj[key] = value.c?.[0] ?? null;
      }
      if (value === null) {
        newObj[key] = null;
      }
    }
    return newObj;
  });

  const handleDynamic = () => {
    if (dataValue.length !== 0) {
      return Object.keys(dataValue[0])?.filter(
        key =>
          !columns.includes(key) &&
          !state_data.includes(key) &&
          !district_data.includes(key) &&
          !quarterNames.includes(key),
      );
    }
    return [];
  };

  const dynamicKeys = handleDynamic();

  const rangeMap: any = {
    last_5_years: 5,
    last_10_years: 10,
    all_years: Infinity,
  };

  let colValues: any[] = [];
  let metricsValues: any[] = [];
  columns?.includes('year');

  const demo = columns?.filter((item: any) =>
    item.toLowerCase().includes('year'),
  );

  if (demo.length > 0 && yearRangeSelector in rangeMap) {
    const getFilteredLatestData = (data: any[]) => {
      const limit = rangeMap[yearRangeSelector];

      const sortedData = [...data];

      sortedData?.sort((a, b) => {
        const yearA = parseInt(a.finyear?.('-')[0], 10);
        // const yearA = parseInt(a.finyear?.split('-')[0], 10);
        const yearB = parseInt(b.finyear?.split('-')[0], 10);
        return yearA - yearB;
      });

      const filtered =
        limit === Infinity ? sortedData : sortedData.slice(-limit); // last N years

      return {
        colValues: getColValues(filtered, columns[0]),
        metricsValues: getMetricsValues(filtered, metricsData),
      };
    };

    const filtered = getFilteredLatestData(newData);
    colValues = filtered.colValues;
    metricsValues = filtered.metricsValues;
  } else {
    // Fallback: non-year data or invalid selector
    colValues = getColValues(newData, columns[0]);
    metricsValues = getMetricsValues(newData, metricsData);
  }

  const getDataValue = (data: any) => {
    const values = dynamicKeys?.map((key, index) =>
      data?.map((item: any) => {
        const a = Object.keys(item);
        let b;
        // eslint-disable-next-line array-callback-return
        a?.map(item1 => {
          if (item1 === key) {
            b = item[key];
          }
        });
        return b;
      }),
    );
    return values;
  };
  const lastcol = colValues[colValues?.length - 1];

  const lastValue = metricsValues[metricsValues?.length - 1];
  const total = metricsValues?.reduce((sum, value) => sum + value, 0);
  const a = getDataValue(data);
  const maxSalValue = getMaxScaleValue(a, true);
  const formattedValues = metricsValues?.map(val => numberFormatter(val));
  const maxFormattedLength = Math.max(
    ...formattedValues.map(val => val.toString().length),
  );
  const dynamicXPadding = Math.min(maxFormattedLength * 4, 100);

  const options: ChartOptions<'bar' | 'line'> = {
    responsive: true,
    layout: {
      padding: {
        top: dataLabelsVerticalAlign ? 80 : 20, // Add extra space if rotated
        bottom: 10,
        right: dataLabelsVerticalAlign ? 10 : dynamicXPadding,
        left: dataLabelsVerticalAlign ? 10 : dynamicXPadding,
      },
    },
    plugins: {
      legend: {
        display: false,
        position: 'top' as const,
      },
      datalabels: {
        anchor: 'end' as const,
        rotation: dataLabelsVerticalAlign ? -90 : 0,
        align: dataLabelsVerticalAlign ? -90 : ('end' as const),
        clamp: true,
        clip: false,

        font: {
          size: 12,
        },
        formatter: (value: any, context: any) =>
          ` ${show_values ? numberFormatter(value) : ''}`,
      },
      tooltip: {
        callbacks: {
          label(tooltipItem: any) {
            if (tooltipItem.formattedValue !== 'NaN') {
              const numberWithoutCommas = tooltipItem.formattedValue.replace(
                /,/g,
                '',
                10,
              );
              const text = numberFormatter(numberWithoutCommas);
              return text;
            }
            const text = tooltipItem.raw;
            return text;
          },
        },
      },
    },
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false, // to show tooltip on hover
    },
    scales: {
      y: {
        max: maxSalValue || 1,
        beginAtZero: true, // Start Y-axis from zero
        ticks: {
          padding: 10, // <-- Add padding to create gap from axis
          callback(value: any) {
            const text = numberFormatter(value);
            return text;
          },
          display: !!show_yaxislabels, // Hide Y-axis labels
        },
        grid: {
          display: !!show_yaxisgrid, // Optional: show grid lines
          drawOnChartArea: true, // Ensure grid lines are drawn
          color: '#e0e0e0', // Grid line color (lighter)
          lineWidth: 1, // Grid line thickness
          drawTicks: false, // Hide ticks for better alignment
          // @ts-ignore
          borderColor: '#000000', // Y-Axis border color
          borderWidth: 2, // Y-Axis border width
        },
      },
      x: {
        beginAtZero: true, // Start Y-axis from zero
        ticks: {
          padding: 10, // <-- Add padding to create gap from axis
          display: !!show_labels, // Hide Y-axis labels
        },
        grid: {
          display: false, // Optional: hide grid lines if you want a cleaner look
        },
      },
    },
  };

  const getRandomColors = (count: number) => {
    const fixedRandomColors = colorScale.colors;
    if (count <= fixedRandomColors.length) {
      return fixedRandomColors.slice(0, count);
    }
    const additionalColors: string[] = [];
    for (let i = 0; i < count; i += 1) {
      additionalColors?.push(fixedRandomColors[i % fixedRandomColors.length]);
    }
    return additionalColors;
  };
  const borderColour = getRandomColors(metricsValues.length + 2);

  const data1 = dataValue;

  function findMaxValue(obj: any) {
    let maxValue = -Infinity;
    for (const key in obj) {
      if (typeof obj[key] === 'number' && obj[key] > maxValue) {
        maxValue = obj[key];
      }
    }
    return maxValue;
  }

  const maxValue = findMaxValue(data1[0]);

  for (let i = 1; i < 2; i += 1) {
    const obj = data1[i];
    const objMaxValue = findMaxValue(obj);
    if (objMaxValue > maxValue) {
      // maxValue = objMaxValue; // Update maxValue
    }
  }

  // Extract aggregation type and metric name from metricsData
  const getAggregationDetails = (metricsData1: any) => {
    const match = metricsData1?.match(/(\w+)\(([^)]+)\)/);
    if (match) {
      const [, aggregationType, metricName] = match;
      return { aggregationType, metricName };
    }
    return { aggregationType: metricsData1?.toUpperCase(), metricName: '' };
  };

  // Calculate the aggregation based on extracted type and metric name
  const calculateAggregation = () => {
    const { aggregationType } = getAggregationDetails(metricsData1);

    let totalSum = 0;
    let totalCount = 0;
    let minValue = Infinity;
    let maxValue = -Infinity;
    let validCount = 0; // Track count of valid numbers for AVG

    dataValue.forEach(item => {
      const value = item[metricsData];

      // Skip if value is null, undefined, or NaN
      if (value == null || Number.isNaN(value)) {
        return;
      }

      if (aggregationType === 'SUM') {
        totalSum += value;
      } else if (aggregationType === 'COUNT') {
        totalCount += 1;
      } else if (aggregationType === 'MIN') {
        minValue = Math.min(minValue, value);
      } else if (aggregationType === 'MAX') {
        maxValue = Math.max(maxValue, value);
      } else if (aggregationType === 'AVG') {
        totalSum += value;
        validCount += 1;
      }
    });
  };

  const fontSizeMapping = {
    xxs: xsmall,
    xs: '12px',
    s: '14px',
    m: small,
    l: meadium,
    xl: large,
    xxl: '62px',
  };

  const fontSize =
    headerFontSize in fontSizeMapping
      ? fontSizeMapping[headerFontSize as keyof typeof fontSizeMapping]
      : '16px';

  useEffect(() => {
    calculateAggregation();
  }, [dataValue, metricsData]);

  return (
    <Styles boldText={props.boldText} height={height} width={width}>
      {errorMSG ? (
        ErrorMsgCard(errorMSG)
      ) : (
        <>
          <div
            ref={containerRef}
            style={{
              height: '100%', // Inherit height from parent (can use a fixed or relative height)
              width: width - 30,
            }}
          >
            {demo.length > 0 && showFinyear ? (
              <TitleDiv large={large} small={small} style={{ height: '30%' }}>
                {showTotalValue}
                <text className="titleText">{`(${lastcol}):${numberFormatter(lastValue)}`}</text>
                <div className="innerDiv">
                  <text className="titleText">Total: </text>
                  {showTotalValue && (
                    <text className="titleText">{numberFormatter(total)}</text>
                  )}
                  {showOrignalValue && (
                    <text className="resultText">
                      {`(${Number(total).toFixed(2)})`}
                    </text>
                  )}
                </div>
                <text
                  style={{
                    fontSize,
                    fontWeight: boldText ? 'bold' : 'normal',
                  }}
                  className="subheaderText"
                >
                  {headerText}
                </text>
              </TitleDiv>
            ) : (
              <TitleDiv1 large={large} small={small}>
                <div className="innerDiv">
                  {showTotalValue && (
                    <text className="titleText">{numberFormatter(total)}</text>
                  )}
                  <text className="resultText">
                    {showOrignalValue ? Number(total).toFixed(2) : ''}
                  </text>
                </div>
                <text
                  style={{
                    fontSize,
                    fontWeight: boldText ? 'bold' : 'normal',
                  }}
                  className="subheaderText"
                >
                  {headerText}
                </text>
              </TitleDiv1>
            )}

            {dataValue.length !== 0 && showChart && (
              <>
                {!showMixedChart ? (
                  <div
                    style={{
                      width: '100%',
                      height: !showTotalValue ? '95%' : '80%',
                      borderRadius: 8,
                      // padding: '8px',              // Optional: some spacing around chart
                      boxSizing: 'border-box',
                    }}
                  >
                    <Line
                      // width={'100%'}
                      // height={'100%'}
                      ref={chartRef}
                      options={options}
                      data={{
                        labels: colValues,
                        datasets: [
                          {
                            fill: true,
                            data: metricsValues,
                            borderColor: mainColor,
                            backgroundColor: (context: any) => {
                              const { ctx } = context.chart;
                              const gradient = ctx.createLinearGradient(
                                0,
                                0,
                                0,
                                200,
                              );
                              gradient.addColorStop(0, mainColor);
                              gradient.addColorStop(1, mainColor1);
                              return gradient;
                            },
                            pointHoverBackgroundColor: mainColor,
                            pointHoverRadius: 8,
                          },
                        ],
                      }}
                    />
                  </div>
                ) : (
                  <div
                    style={{
                      // backgroundColor: '#EEEDEB',
                      width: '100%',
                      height: '80%',
                      borderRadius: 8,
                      paddingTop: '10px',
                    }}
                  >
                    <Bar
                      ref={chartRef}
                      options={options}
                      data={{
                        labels: colValues,
                        datasets: [
                          {
                            data: metricsValues,
                            borderColor: borderColour[1],
                            backgroundColor: getRandomColors(
                              metricsValues.length,
                            ),
                            barThickness:
                              width < 200 ? 5 : handleBarWidth(metricsValues),
                          },
                        ],
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </Styles>
  );
}
