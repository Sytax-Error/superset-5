/* eslint-disable import/extensions */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable eqeqeq */
// eslint-disable-next-line no-restricted-syntax
import React, { useRef } from 'react';
import { styled, t } from '@superset-ui/core';
import { useAtomValue } from 'jotai';
import { dashboardFilterSelected } from 'src/views/atoms';
import Lottie from 'lottie-react';
import {
  SupersetPluginChartDemoProps,
  SupersetPluginChartDemoStylesProps,
} from './types';

import upAnimationData from '../josn/up.json';
import downAnimationData from '../josn/down.json';
import LOADING_GIF from '../../../src/assets/images/loading.gif';

export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

interface MainDivProps extends React.HTMLAttributes<HTMLDivElement> {
  alignVertically?: 'top' | 'center' | 'bottom';
  textAlignment?: 'left' | 'center' | 'right';
}
const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 40;
const MARGIN_MULTIPLIER = 3;

const LoaderContainer = styled.div`
  ${({ theme }: any) => `
    padding: ${theme.gridUnit * 8}px ${theme.gridUnit * 6}px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    position: absolute;
    inset: 0;
    background: rgba(255, 255, 255, 0.7);
    z-index: 10;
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
const Styles = styled.div<SupersetPluginChartDemoStylesProps>`
  position: relative;
  padding: ${({ theme }: any) => theme.gridUnit * 4}px;
  border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
  overflow: hidden; /* 🔥 important */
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
  overflow: hidden; /* 🔥 important */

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

  const isFilterSelectedOnDashboard = useAtomValue(dashboardFilterSelected);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const fontSizes = React.useMemo(() => {
    const base = Math.min(width, height);
    return {
      xsmall: `${base * 0.04}px`,
      small: `${base * 0.06}px`,
      medium: `${base * 0.08}px`,
      large: `${base * 0.12}px`,
    };
  }, [width, height]);

  const sortedData = React.useMemo(() => {
    if (!Array.isArray(data)) return [];

    return [...data].sort((a: any, b: any) => {
      const yearA = a?.quarter_year?.split(' ')[1];
      const yearB = b?.quarter_year?.split(' ')[1];
      const quarterA = a?.quarter_year?.split('Q')[1]?.split('(')[0];
      const quarterB = b?.quarter_year?.split('Q')[1]?.split('(')[0];

      if (yearA && yearB) {
        if (yearA === yearB) {
          return quarterB.localeCompare(quarterA);
        }
        return yearB.localeCompare(yearA);
      }
      return 0;
    });
  }, [data]);
  const newData = React.useMemo(
    () =>
      sortedData.map(item =>
        Object.fromEntries(
          Object.entries(item).map(([key, value]: any) => {
            if (value && typeof value === 'object' && Array.isArray(value.c)) {
              return [key, value.c[0]];
            }
            return [key, value ?? null];
          }),
        ),
      ),
    [sortedData],
  );

  const dataValue = React.useMemo(() => {
    if (!newData.length) return [];
    return isFilterSelectedOnDashboard ? newData : newData.slice(0, 2);
  }, [newData, isFilterSelectedOnDashboard]);

  const isGreater = React.useMemo(() => {
    if (dataValue.length < 2) return null;

    const getMax = (obj: any) =>
      Math.max(
        ...(Object.values(obj).filter(v => typeof v === 'number') as number[]),
      );

    const first = getMax(dataValue[0]);
    const second = getMax(dataValue[1]);

    if (first === second) return null;
    return second < first;
  }, [dataValue]);
  const isLoading = dataValue?.length === 0;

  return (
    <Styles ref={containerRef} height={height} width={width}>
      {!isLoading ? (
        <>
          {dataValue.length > 0 ? (
            <>
              {show_values ? (
                <MainDiv
                  alignVertically={alignVertically}
                  textAlignment={textAlignment}
                >
                  {dataValue?.map((item, index) => {
                    const entries = Object.entries(item);
                    const topItem1 = entries[0];
                    const topItem2 = entries[1]; // First item to be centered at the top

                    return (
                      <div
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
                                  <span
                                    className="textcenter"
                                    style={{
                                      fontSize: subheaderFontSize,
                                    }}
                                  >
                                    {titleText}
                                  </span>
                                </div>
                              )}
                              {valueText && (
                                <div className="bottom_text_container">
                                  <span
                                    className="textcenter"
                                    style={{
                                      fontSize: subheaderFontSize,
                                    }}
                                  >
                                    {valueText}
                                  </span>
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
                                <span
                                  className="textfirst"
                                  style={{
                                    fontSize: titleFontSize,
                                  }}
                                >
                                  {topItem1[1]}
                                </span>
                              </div>
                              <div className="bottom_text_container">
                                <span
                                  className="textfirst"
                                  style={{
                                    fontSize: valueFontSize,
                                  }}
                                >
                                  {topItem2[1]}
                                </span>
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
                    width: '100%',
                    height: '100%',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    boxSizing: 'border-box',
                  }}
                >
                  {dataValue?.map((item, index) => {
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
                            <div
                              style={{ display: 'flex', alignItems: 'center' }}
                            >
                              {index === 0 && dataValue.length !== 1 && (
                                <>
                                  {isGreater ? (
                                    <Lottie
                                      animationData={upAnimationData}
                                      style={{
                                        width: 30,
                                        height: 47,
                                        visibility:
                                          isGreater == null
                                            ? 'hidden'
                                            : 'inherit',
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
                                          isGreater == null
                                            ? 'hidden'
                                            : 'inherit',
                                      }}
                                      loop
                                    />
                                  )}
                                </>
                              )}
                              <span
                                style={{
                                  fontSize:
                                    index == 0 && dataValue?.length !== 1
                                      ? fontSizes.large
                                      : fontSizes.medium,
                                  marginLeft:
                                    index === 0 && dataValue?.length !== 1
                                      ? 10
                                      : 40,
                                }}
                              >
                                {numberFormatter(value)}
                              </span>
                            </div>
                          ) : (
                            <div
                              style={{
                                paddingBottom:
                                  index == 0 && value !== null
                                    ? fontSizes.xsmall
                                    : 0,
                              }}
                            >
                              {value === null ? (
                                <span
                                  style={{
                                    fontWeight: 'bold',
                                    fontSize: fontSizes.medium,
                                    marginLeft: 40,
                                  }}
                                >
                                  N/A
                                  <span style={{ fontSize: fontSizes.xsmall }}>
                                    (Data Not Available)
                                  </span>
                                </span>
                              ) : (
                                <span
                                  style={{
                                    fontSize: fontSizes.small,
                                    marginLeft: 40,
                                  }}
                                >
                                  {value}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </>
                    ));
                  })}
                </div>
              )}
            </>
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
    </Styles>
  );
}
