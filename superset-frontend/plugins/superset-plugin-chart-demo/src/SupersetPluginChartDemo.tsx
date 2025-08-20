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

const Styles = styled.div<SupersetPluginChartDemoStylesProps>`
  padding: ${({ theme }: any) => theme.gridUnit * 4}px;
  border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
`;

const MainDiv = styled.div`
  width: 100%;
  height: 100%;
  display: flex;
  // background:green;
  .child {
    display:flex;
    // background:yellow;
    flex-direction:column;
    justify-content: space-evenly;
    align-self: center;
    width: 100%;
    height: 100%;
  },
  .textdiv {
    flex-direction:column;
    align-self: center;
    display:flex;
  },
  .textfirst {
    font-size: ${({ small }: any) => small};
    line-break:anywhere;

  },
  .textcenter {
    font-size: ${({ small }: any) => small};
    line-break:anywhere;
    align-self: center;
  },
  .bottamdiv {
    font-size: ${({ small }: any) => small};
    display:flex;
    justify-content: space-between;
    background: rgba(0,0,0,0.1);
    flex-direction:row;
    flex-wrap:wrap;
    padding-left:10px;
    padding-right:10px;
    margin-top:5px;

  },
  .bottamdivleft {
    display:flex;
    flex: 1;    
    flex-wrap:wrap;
  },
  .bottamdivright {
    display:flex;
    flex: 1;    
    flex-wrap:wrap;
    justify-content: space-between;
    flex-direction:column;
    align-items:flex-end;

  },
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
    subheader1,
    subheader2,
    subheader3,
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
    Math.min(containerSize.width, containerSize.height) * 0.06
  }px`;
  const small = `${
    Math.min(containerSize.width, containerSize.height) * 0.09
  }px`;
  const meadium = `${
    Math.min(containerSize.width, containerSize.height) * 0.13
  }px`;
  const large = `${
    Math.min(containerSize.width, containerSize.height) * 0.2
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

    // Handle the case where either yearA or yearB is undefined
    return 0;
  });
  // .slice(0, 2);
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
  // console.log('sortDatavalue', newData);

  if (isFilterSelectedOnDashboard) {
    dataValue = newData;
  } else {
    dataValue = newData.slice(0, 2);
  }

  let isGreater = false;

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
    if (objMaxValue > maxValue) {
      isGreater = true;
      // maxValue = objMaxValue; // Update maxValue
    }
  }

  return (
    <Styles ref={containerRef} height={height} width={width}>
      {show_values ? (
        <MainDiv ref={containerRef}>
          {dataValue.map((item, index) => {
            const entries = Object.entries(item);
            const topItem1 = entries[0];
            const topItem2 = entries[1]; // First item to be centered at the top
            const topItem3 = entries[2]; // First item to be centered at the top

            return (
              <div ref={containerRef1} key={index} className="child">
                {/* Centered Top Item */}
                {topItem1?.[1] && (
                  <div className="textdiv">
                    <text
                      className="textfirst"
                      style={{
                        fontSize: small,
                      }}
                    >
                      {topItem1[1]}
                    </text>
                    <text
                      className="textcenter"
                      style={{
                        fontSize: small,
                      }}
                    >
                      {subheader1}
                    </text>
                  </div>
                )}

                {/* Bottom Left and Right Items */}

                <div className="bottamdiv">
                  {topItem2?.[1] && (
                    <div className="bottamdivleft">
                      <text
                        style={{
                          fontSize: xsmall,
                          flex: 1,
                          lineBreak: 'anywhere',
                        }}
                      >
                        {subheader2}: {topItem2[1]}
                      </text>
                    </div>
                  )}
                  {topItem3?.[1] && (
                    <div className="bottamdivright">
                      <text
                        style={{
                          fontSize: xsmall,
                          flex: 1,
                          lineBreak: 'anywhere',
                        }}
                      >
                        {subheader3}: {topItem3[1]}
                      </text>
                    </div>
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
                              style={{ width: 30, height: 47 }}
                              loop
                            />
                          ) : (
                            <Lottie
                              animationData={downAnimationData}
                              style={{ width: 30, height: 47 }}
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
