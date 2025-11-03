/* eslint-disable import/extensions */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable eqeqeq */
// eslint-disable-next-line no-restricted-syntax
import React, { useEffect, useRef, useState } from 'react';
import { styled } from '@superset-ui/core';
import { useAtomValue } from 'jotai';
import { dashboardFilterSelected } from 'src/views/atoms';
import Lottie from 'lottie-react';
import {
  SupersetPluginChartDemoProps,
  SupersetPluginChartDemoStylesProps,
} from './types';

import upAnimationData from '../josn/up.json';
import downAnimationData from '../josn/down.json';

interface MainDivProps extends React.HTMLAttributes<HTMLDivElement> {
  alignVertically?: 'top' | 'center' | 'bottom';
  textAlignment?: 'left' | 'center' | 'right';
}

const Styles = styled.div<SupersetPluginChartDemoStylesProps>`
  padding: ${({ theme }: any) => theme.gridUnit * 4}px;
  border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
`;

const Textdiv = styled.div`
  align-self: center;
  display: flex;
  background-color: lightblue;
  height: 100%;
  flex-direction: column;
  border: solid 1px;
  border-right: none;
`;

const BottomTextdiv = styled.div`
  display: flex;
  background-color: rgba(0, 0, 0, 0.1);
  // width: 60%;
  justify-content: center;
  height: 100%;
  flex-direction: column;
  border: solid 1px;
`;

const MainDiv = styled.div<MainDivProps>`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: ${({ alignVertically }: any) =>
    alignVertically ? 'column' : 'row'};
  flex-wrap: ${({ alignVertically }: any) =>
    alignVertically ? 'nowrap' : 'wrap'};

  .child {
    display: flex;
    flex-direction: column;

    padding: 12px;
  }

  ,
  .textfirst {
    font-size: ${({ small }: any) => small};
    line-break: anywhere;
    color: #4a4a4a;
  }
  ,
  .textcenter {
    font-size: ${({ small }: any) => small};
    line-break: anywhere;
    align-self: center;
    color: black;
    font-style: italic;
    text-decoration: underline;
  }

  ,
  .bottamdivleft {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    text-align: center;
  }

  ,
  .sigle_component_container {
    flex-direction: row;
    display: flex;
    height: 100%;
    // border: solid 1px;
  }
  .text_container {
    height: 50%;
    align-items: center;
    display: flex;
    border-bottom: solid 1px;
    padding: 8px;
    justify-content: ${({ textAlignment }: any) => textAlignment.toLowerCase()};
  }
  .bottom_text_container {
    height: 50%;
    align-items: center;
    display: flex;
    padding: 8px;
    justify-content: ${({ textAlignment }: any) => textAlignment.toLowerCase()};
  }
`;

export default function SupersetPluginChartDemo(
  props: SupersetPluginChartDemoProps,
) {
  const {
    data,
    height,
    width,
    numberFormatter,
    show_values,
    titleText,
    valueText,
    titleFontSize,
    valueFontSize,
    valueContainerWidth,
    subheaderContainerWidth,
    alignVertically,
    cardWidth,
    subheaderFontSize,
    textAlignment,
  } = props;

  //   const rootElem = createRef<HTMLDivElement>();

  const containerRef = useRef<any>(null);
  const containerRef1 = useRef<any>(null);

  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const isFilterSelectedOnDashboard = useAtomValue(dashboardFilterSelected);

  useEffect(() => {
    const updateContainerSize = () => {
      if (containerRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        setContainerSize({ width, height });
      }
    };

    // Update container size on mount and window resize
    updateContainerSize();
    window.addEventListener('resize', updateContainerSize);

    // Cleanup event listener on component unmount
    return () => {
      window.removeEventListener('resize', updateContainerSize);
    };
  }, [width, height]);

  const xsmall = `${
    Math.min(containerSize.width, containerSize.height) * 0.04
  }px`;
  const small = `${
    Math.min(containerSize.width, containerSize.height) * 0.06
  }px`;
  const meadium = `${
    Math.min(containerSize.width, containerSize.height) * 0.08
  }px`;
  const large = `${
    Math.min(containerSize.width, containerSize.height) * 0.12
  }px`;
  // const resolution = dimensions.width + dimensions.height;

  const sortedData = [...data]?.sort((a: any, b: any) => {
    const yearA = a?.quarter_year?.split(' ')[1];
    const yearB = b?.quarter_year?.split(' ')[1];
    const quarterA = a?.quarter_year?.split('Q')[1].split('(')[0];
    const quarterB = b?.quarter_year?.split('Q')[1].split('(')[0];

    if (yearA && yearB) {
      if (yearA === yearB) {
        return quarterB.localeCompare(quarterA);
      }
      return yearB.localeCompare(yearA);
    }
    return 0;
  });
  const newData = sortedData?.map(item => {
    const newObj: any = { ...item };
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
  // Default two values and applying filters from dashboard with
  let dataValue;
  if (isFilterSelectedOnDashboard) {
    dataValue = newData;
  } else {
    dataValue = newData.slice(0, 2);
  }

  let isGreater: any = null;

  const data1 = dataValue; // Assuming dataValue contains your JSON data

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
    if (objMaxValue !== maxValue) {
      if (objMaxValue < maxValue) {
        isGreater = true;
      } else {
        isGreater = false;
      }
    }
  }

  return (
    <Styles ref={containerRef} height={height} width={width}>
      {/* <h5>{headerText}</h5> */}
      {show_values ? (
        <MainDiv
          ref={containerRef}
          alignVertically={alignVertically}
          textAlignment={textAlignment}
          // titleWidth={titleWidth}
        >
          {dataValue.map((item, index) => {
            const entries = Object.entries(item);
            const topItem1 = entries[0];
            const topItem2 = entries[1]; // First item to be centered at the top

            return (
              <div
                ref={containerRef1}
                key={index}
                className="child"
                style={{
                  width: `${cardWidth}%`,
                }}
              >
                {/* Centered Top Item */}
                <div className="sigle_component_container">
                  {topItem1?.[1] && (titleText || valueText) && (
                    <Textdiv
                      style={{
                        width: `${subheaderContainerWidth}%`,
                      }}
                    >
                      {titleText && (
                        <div className="text_container">
                          <text
                            className="textcenter"
                            style={{
                              fontSize: subheaderFontSize,
                            }}
                          >
                            {titleText}
                          </text>
                        </div>
                      )}
                      {valueText && (
                        <div className="bottom_text_container">
                          <text
                            className="textcenter"
                            style={{
                              fontSize: subheaderFontSize,
                            }}
                          >
                            {valueText}
                          </text>
                        </div>
                      )}
                    </Textdiv>
                  )}

                  {/* Bottom Left and Right Items */}

                  {/* <div className="bottamdiv"> */}
                  {topItem2?.[1] && (
                    <BottomTextdiv
                      style={{
                        width: `${valueContainerWidth}%`,
                      }}
                    >
                      <div className="text_container">
                        <text
                          className="textfirst"
                          style={{
                            fontSize: titleFontSize,
                          }}
                        >
                          {topItem1[1]}
                        </text>
                      </div>
                      <div className="bottom_text_container">
                        <text
                          className="textfirst"
                          style={{
                            fontSize: valueFontSize,
                          }}
                        >
                          {topItem2[1]}
                        </text>
                      </div>
                    </BottomTextdiv>
                  )}
                </div>
              </div>
            );
          })}
        </MainDiv>
      ) : (
        <div
          style={{
            width: containerSize.width - 30,
            height: containerSize.height - 30,
            overflowY: 'auto',
          }}
        >
          {dataValue.map((item, index) => {
            const rev = Object.values(item);
            return rev.map((value, i) => (
              <>
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                  }}
                >
                  {typeof value === 'number' ? (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {index === 0 && dataValue.length !== 1 && (
                        <>
                          {isGreater ? (
                            <Lottie
                              animationData={upAnimationData}
                              style={{
                                width: 30,
                                height: 47,
                                visibility:
                                  isGreater == null ? 'hidden' : 'inherit',
                              }}
                              loop
                            />
                          ) : (
                            <Lottie
                              animationData={downAnimationData}
                              style={{
                                width: 30,
                                height: 47,
                                visibility:
                                  isGreater == null ? 'hidden' : 'inherit',
                              }}
                              loop
                            />
                          )}
                        </>
                      )}
                      <text
                        style={{
                          fontSize:
                            index == 0 && dataValue.length !== 1
                              ? large
                              : meadium,
                          marginLeft:
                            index === 0 && dataValue.length !== 1 ? 10 : 40,
                        }}
                      >
                        {numberFormatter(value)}
                      </text>
                    </div>
                  ) : (
                    <div
                      style={{
                        paddingBottom:
                          index == 0 && value !== null ? xsmall : 0,
                      }}
                    >
                      {value === null ? (
                        <text
                          style={{
                            fontWeight: 'bold',
                            fontSize: meadium,
                            marginLeft: 40,
                          }}
                        >
                          N/A
                          <text style={{ fontSize: xsmall }}>
                            (Data Not Available)
                          </text>
                        </text>
                      ) : (
                        <text style={{ fontSize: small, marginLeft: 40 }}>
                          {value}
                        </text>
                      )}
                    </div>
                  )}
                </div>
              </>
            ));
          })}
        </div>
      )}
    </Styles>
  );
}
