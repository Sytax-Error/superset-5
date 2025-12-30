/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/no-static-element-interactions */
// eslint-disable-next-line no-restricted-syntax
import React, { useEffect, useState } from 'react';
import {
  styled,
  CategoricalColorNamespace,
  t,
  getNumberFormatter,
} from '@superset-ui/core';
import { useToasts } from 'src/components/MessageToasts/withToasts';
import LOADING_GIF from 'src/assets/images/loading.gif';
import {
  SupersetPluginHierarchyTableProps,
  SupersetPluginHierarchyTableStylesProps,
} from './types';
import {
  convertStringFormate,
  quarterAndYear,
  removeUnderscor,
  stringFormationForTableHeader,
} from '../../helpingMethoads/methods';
import leftArrow from './images/left-arrow.png';
import rightArrow from './images/right-arrow.png';
import leftArrowD from './images/left-arrow-deactivated.png';
import rightArrowD from './images/right-arrow-deactivated.png';
import topSort from './images/sort-up.png';
import downSort from './images/sort-down.png';
import sortDisable from './images/sort-disable.png';
import searchLogo from './images/search.png';
import closeLogo from './images/cross.png';
import 'bootstrap/dist/css/bootstrap.min.css';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';

export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 30;

interface PorgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  maxValue: number;
  backgroundColor: string;
}
interface BarValueProps {
  value: number;
  background?: any; // optional, if you still need it
}

interface LeftContainerProps {
  right: boolean;
  show: boolean;
}
interface SearchBoxContainerProps {
  right: boolean;
}

const LoaderContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
`;

const StyledLoader = styled.div`
  max-width: 50%;
  width: ${LOADER_WIDTH}px;
  justify-content: center;
  align-items: center;
  display: flex;
  flex-direction: column;
  img {
    width: ${SPINNER_WIDTH}px;
  }
`;

const Table = styled.table`
  max-width: 95%;
  width: 100%;
  font-size: 14px;
  border: none;
`;

const Th = styled.th<{ textAlign: string }>`
  padding: 8px;
  border: 1px solid #808080ab;
  position: sticky;
  top: -1px;
  z-index: 1;
  background-color: #ffffff;
  font-weight: 400;
  ${({ textAlign }: any) => `
    text-align:${textAlign};
  `}
`;
const Td = styled.td<{
  textAlign: string;
  hover?: boolean;
  background?: string;
}>`
  ${({ theme, hover, background, textAlign }: any) => `
    border: 1px solid  ${theme.colors.grayscale.light1}; 
    padding: 1px;
    font-weight: 300;
    background-color:${background};
    position: relative;
    height: 32px;
    color:${background && !hover ? '#ffffff' : 'black'};
    :hover {
      background-color:${hover ? '#6bc3ffa3' : null};
    }
      text-align:${textAlign};
  `}
`;

const BarDiv = styled.div`
  width: 100%;
  height: 100%;
  background: ' #f0f0f0';
  position: relative;
`;

const PorgressBar = styled.div<PorgressBarProps>`
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s ease;
  ${({ value, maxValue, backgroundColor }: any) => `
    width: ${(value / maxValue) * 100}%;
    background: ${backgroundColor};
  `}
`;

const BarValue = styled.text<BarValueProps>`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-weight: bold;
  font-size: 0.85rem;
  white-space: nowrap;
  ${({ value }: any) => `
    color: ${value > 50 ? '#ffffff' : 'black'};
 `}
`;

const WarningContainer = styled.div`
  display: flex;
  height: 50%;
  justify-content: center;
  align-items: center;
  flex-direction: column;
`;

const DataContainer = styled.div`
  height: 90%;
`;

const HeaderContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 5% 0 0;
  margin-bottom: 8px;
`;

const FirstWarningLine = styled.text`
  font-size: 14px;
`;
const UnderlineText = styled.text`
  text-decoration: underline;
  font-weight: 500;
`;
const SecondWarningLine = styled.div`
  font-size: 12px;
`;

const Styles = styled.div<SupersetPluginHierarchyTableStylesProps>`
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

const TableContainer = styled.div`
  height: 90%;
  overflow: auto;
`;

const PaginationContainer = styled.div`
  height: 10%;
  display: flex;
  justify-content: center;
  width: 95%;
  position: sticky;
  bottom: 10px;
  background-color: #ffffff;
  margin-top: 10px;
`;

const PaginationInnerContainer = styled.div`
  font-size: 14px;
  border: solid 1px darkgray;
  border-radius: 10px;
  display: flex;
  align-items: center;
  width: 90%;
  justify-content: space-between;
  box-shadow:
    rgba(9, 30, 66, 0.25) 0px 4px 8px -2px,
    rgba(9, 30, 66, 0.08) 0px 0px 0px 1px;
  overflow: hidden;
`;

const VerticalLine = styled.div`
  border: solid 1px darkgray;
  height: 50%;
`;

const SearchBox = styled.div`
  padding: 8px;
  border-radius: 6px;
  border: 1px solid #ccc;
  width: 100%;
  display: flex;
  justify-content: start;
  gap: 0.5em;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
`;

const PaginationText = styled.text<{ disable: boolean }>`
  padding: 12px;
  font-size: 14px;
  cursor: ${({ disable }: any) => (disable ? 'default' : 'pointer')};
  font-weight: 500;
  :hover {
    color: ${({ disable }: any) => (disable ? 'gray' : ' #0082c8')};
  }
  color: ${({ disable }: any) => (disable ? 'gray' : 'black')};
`;
const PaginationText1 = styled.text<{ disable: boolean }>`
  padding: 10px;
  font-size: 14px;
  cursor: ${({ disable }: any) => (disable ? 'default' : 'pointer')};
  font-weight: 500;
  color: ${({ disable }: any) => (disable ? 'gray' : 'black')};
`;
const PaginationValues = styled.text<{ active: boolean }>`
  padding: 10px;
  color: ${({ active }: any) => (active ? ' #0082c8' : 'black')};
  font-size: 14px;
  cursor: pointer;
  :hover {
    color: #0082c8;
  }
  font-weight: 500;
`;

const BackButton = styled.div`
  border-radius: 5px;
  cursor: pointer;
  font-size: 12px;
  background-color: #004594;
  padding: 10px 14px;
  border: 1px solid #bebebe;
  color: #ffffff;
  font-weight: 500;
  justify-content: center;
  display: flex;
  align-items: center;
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

const LeftContainer = styled.div<LeftContainerProps>`
  border: solid 1px;
  border-radius: 4px;
  padding: ${({ right }: LeftContainerProps) =>
    `${right ? `10px 5px` : `0px 5px`}`};
  visibility: ${({ show }: LeftContainerProps) =>
    `${show ? `inherit` : `hidden`}`};
`;

const SearchBoxContainer = styled.div<SearchBoxContainerProps>`
  margin-right: ${({ right }: SearchBoxContainerProps) => `${right ? 0 : 8}`}px;
`;

const RightContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

export default function SupersetPluginHierarchyTable(
  props: SupersetPluginHierarchyTableProps,
) {
  const {
    height,
    width,
    columns,
    colorScheme,
    numberFormatter,
    currentQuarter,
    showChartFilter,
    showPagination,
    colorScaleType,
    drillDownEnable,
    showDrilldownHeader,
    rawFormData,
  } = props;
  const { addWarningToast } = useToasts();
  const [dataValue, setDataValue] = useState<any>([]);
  const [columnValue, setColumnValue] = useState([columns[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);
  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPageNumber, setCurrentPageNumber] = useState(1);
  const [query, setQuery] = useState('');
  // Pagination code
  const TOTAL_VALUES_PER_PAGE = 10;
  const visibalePageNumbers = 5;
  const { length } = dataValue;

  let newFormData = {
    ...rawFormData,
    groupby: [columns[0]],
  };
  const quarterYearValue = columns.filter((item: any) =>
    quarterAndYear.includes(item),
  );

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

  const handleApiCalling = (
    newFormData: any,
    selectedItems: any,
    columnValue: any,
  ) => {
    if (newFormData?.groupby !== undefined) {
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
            const updatedMatchedItems = processItems(selectedItems, newData);
            const selectedItemLastIndex = selectedItems.length;
            const currentColumn = columnValue[selectedItemLastIndex];
            updatedMatchedItems.sort((a: any, b: any) =>
              a[currentColumn].localeCompare(b[currentColumn]),
            );
            // const a = handleManageQuarters(updatedMatchedItems);
            const a = updatedMatchedItems;
            setDataValue(a);
            if (showPagination) {
              setConvertedData(a.slice(0, TOTAL_VALUES_PER_PAGE));
            } else {
              setConvertedData(a);
            }
          } else {
            newData.sort((a: any, b: any) =>
              a[columns[0]].trim().localeCompare(b[columns[0]].trim()),
            );
            const abc = newData;

            setDataValue(abc);
            if (showPagination) {
              setConvertedData(abc.slice(0, TOTAL_VALUES_PER_PAGE));
            } else {
              setConvertedData(abc);
            }
          }
        })
        .catch((error: Error) => {
          addWarningToast(JSON.stringify(error));
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  };

  useEffect(() => {
    if (quarterYearValue.length)
      newFormData.groupby = [...newFormData.groupby, quarterYearValue[0]];

    handleApiCalling(newFormData, selectedItems, columnValue);
  }, [currentQuarter, showChartFilter, showPagination]);

  // Calculation start from here
  const columnsValue = columns.filter(
    (item: any) => !quarterAndYear.includes(item),
  );

  const elementClicked = (key: any, value: any) => {
    const a = columns?.includes(key);
    const b = selectedItems?.length;
    const c = columnsValue?.length - 1;
    if (a && c !== b) {
      const atLevel = columnsValue.indexOf(key);

      const newArr = columnsValue.slice(0, atLevel + 2);

      setColumnValue(newArr);
      newFormData.groupby = newArr;

      if (quarterYearValue.length)
        newFormData.groupby = [...newFormData.groupby, quarterYearValue[0]];

      if (atLevel < columnsValue.length - 1) {
        const newItem: any = { value, key };

        const a = [...selectedItems, newItem];

        // Use reduce to consolidate unique entries
        const result = a.reduce((acc, curr) => {
          if (
            !acc.some(
              (item: any) =>
                item.value.trim() === curr.value.trim() &&
                item.key === curr.key,
            )
          ) {
            acc.push(curr);
          }
          return acc;
        }, []);

        // if (newArr[x] === key) {
        handleApiCalling(newFormData, result, newArr);
        // }
        setSelectedItems(result);
      }
      setQuery('');
    }
  };

  const handleBack = () => {
    if (selectedItems.length > 1) {
      const previousSelectedIndex = selectedItems.length - 1;
      const newArr = columnsValue.slice(0, previousSelectedIndex + 1);
      setColumnValue(newArr);
      newFormData.groupby = newArr;

      if (quarterYearValue.length)
        newFormData.groupby = [...newFormData.groupby, quarterYearValue[0]];

      selectedItems.pop(previousSelectedIndex);
      setSelectedItems(selectedItems);
      handleApiCalling(newFormData, selectedItems, newArr);
    } else if (selectedItems.length === 1) {
      setSelectedItems([]);
      const newArr = columnsValue.slice(0, 1);
      setColumnValue(newArr);
      newFormData = {
        ...rawFormData,
        groupby: [columns[0]],
      };
      if (quarterYearValue.length)
        newFormData.groupby = [...newFormData.groupby, quarterYearValue[0]];

      handleApiCalling(newFormData, [], newArr);
    }
  };

  //

  useEffect(() => {
    if (drillDownEnable) {
      setCurrentPageNumber(1);
      setSelectedItems([]);
      setColumnValue(columns[0]);
      newFormData = {
        ...rawFormData,
        groupby: columns[0],
      };
      if (quarterYearValue.length)
        newFormData.groupby = [...newFormData.groupby, quarterYearValue[0]];

      handleApiCalling(newFormData, [], columns[0]);
    } else {
      setCurrentPageNumber(1);
      setSelectedItems([]);
      setColumnValue(columns);
      newFormData = {
        ...rawFormData,
        groupby: columns,
      };
      if (quarterYearValue.length)
        newFormData.groupby = [...newFormData.groupby, quarterYearValue[0]];

      handleApiCalling(newFormData, [], columns);
    }
  }, [drillDownEnable]);

  const remider: number = length % TOTAL_VALUES_PER_PAGE;
  let numberOfPages: any = length / TOTAL_VALUES_PER_PAGE;
  if (remider) {
    numberOfPages = parseInt(numberOfPages, 10) + 1;
  }

  const getPageNumbers = (
    currentPage: any,
    totalPages: any,
    visiblePages: any,
  ) => {
    const pages = [];
    const halfVisible = Math.floor(visiblePages / 2);

    let startPage = Math.max(currentPage - halfVisible, 1);
    const endPage = Math.min(startPage + visiblePages - 1, totalPages);

    if (endPage - startPage < visiblePages - 1) {
      startPage = Math.max(endPage - visiblePages + 1, 1);
    }

    for (let i = startPage; i <= endPage; i += 1) {
      pages.push(i);
    }

    return pages;
  };

  const visibalePages = getPageNumbers(
    currentPageNumber,
    numberOfPages,
    visibalePageNumbers,
  );

  const goOnPrevPage = () => {
    if (currentPageNumber === 1) return;
    setCurrentPageNumber(prev => prev - 1);
  };
  const goOnNextPage = () => {
    if (currentPageNumber > dataValue.length / TOTAL_VALUES_PER_PAGE) return;
    setCurrentPageNumber(prev => prev + 1);
  };

  const handleActivePage = (value: any) => {
    setCurrentPageNumber(value);
  };

  useEffect(() => {
    if (showPagination) {
      const start = (currentPageNumber - 1) * TOTAL_VALUES_PER_PAGE;
      const end = currentPageNumber * TOTAL_VALUES_PER_PAGE;

      setConvertedData(dataValue.slice(start, end));
    }
  }, [currentPageNumber]);

  const [sortAscending, setSortAscending] = useState(true);
  const [sortingValueSelected, setSortingValueSelected] = useState(columns[0]);

  const handleSorting = (value: any) => {
    setSortAscending(!sortAscending);
    setSortingValueSelected(value);

    const sortedData = convertedData?.sort((a: any, b: any) => {
      if (sortAscending) {
        if (typeof a[value] === 'string') {
          return b[value].trim()?.localeCompare(a[value].trim());
        }
        return b[value] - a[value];
      }
      if (typeof a[value] === 'string') {
        return a[value].trim()?.localeCompare(b[value].trim());
      }
      return a[value] - b[value];
    });

    setConvertedData(sortedData);
  };

  const handleSearch = (event: any) => {
    setQuery(event.target.value);
  };

  // Filtered data based on query
  const filteredData = convertedData.filter((row: any) =>
    Object.values(row).some(
      item =>
        typeof item === 'string' &&
        item.toLowerCase().includes(query.toLowerCase()),
    ),
  );

  const getMetricsLabel = (childData: any) => {
    const matchedMetrics = rawFormData.metrics
      .filter((item: any) => {
        if (item.label !== undefined) {
          return item.label === childData;
        }
        return item === childData; // Handle metrics without a label
      })
      .map((item: any) => item.label || item); // Return label if it exists, otherwise the entire item

    return matchedMetrics[0];
  };

  const getMetricsIndex = (childData: any) => {
    const index = rawFormData.metrics.findIndex((item: any) => {
      if (item.label !== undefined) {
        return item.label === childData;
      }
      return item === childData; // Handle metrics without a label
    });

    return index;
  };

  useEffect(() => {
    if (query === '') {
      setConvertedData(dataValue);
    }
  }, [query]);

  // Helper function to convert RGB to HSL hue
  const rgbToHue = (r: number, g: number, b: number) => {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h = 0;

    if (max !== min) {
      const d = max - min;
      h =
        max === rNorm
          ? (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)
          : max === gNorm
            ? (bNorm - rNorm) / d + 2
            : (rNorm - gNorm) / d + 4;
      h *= 60;
    }

    return Math.round(h);
  };

  // Function to reverse gradient: darker for higher values, lighter for lower values
  const getGradientColor1 = (
    value: number,
    maxValue: number,
    index: number,
  ) => {
    const baseColor = colorScale.colors[index]; // Pick the first color from the array
    const percentage = value / maxValue;
    const a = parseFloat(percentage.toFixed(4));
    // Parse the base color and adjust lightness
    const [r, g, b] = baseColor
      .replace('#', '')
      .match(/.{1,2}/g)!
      .map((hex: any) => parseInt(hex, 16));
    // Reverse lightness: 20% for low values, 80% for high values
    const lightness = 80 - a * 60; // Adjust the range if needed
    return `hsl(${rgbToHue(r, g, b)}, 70%, ${lightness}%)`;
  };

  // handle colors
  const getColor = (value: number, maxValue: number, key: any) => {
    const a = getMetricsIndex(key);
    const percentage = (value / maxValue) * 100;
    if (colorScaleType === 'Color Gradient') {
      return getGradientColor1(value, maxValue, a);
    }
    // Calculate the percentage of the value relative to the max value
    // Define color ranges based on the percentage
    if (percentage <= 30) {
      return '#ff0001b3'; // Red for 0-25%
    }
    if (percentage <= 70) {
      return '#ffb500b5'; // Orange for 25-50%
    }
    if (percentage > 70) {
      return '#58c84ad4'; // Green for 50-75%
    }

    return '#fff';
  };

  const handleStringFormation = (string: string) => {
    const removeUnderscorString = removeUnderscor(string);
    return convertStringFormate(removeUnderscorString);
  };

  const selectedItemLastIndex = selectedItems.length;
  const lastColumnstringFomation = handleStringFormation(
    columnValue[selectedItemLastIndex],
  );

  return (
    <Styles
      boldText={props.boldText}
      headerFontSize={props.headerFontSize}
      height={height}
      width={width}
    >
      {!isLoading ? (
        <>
          <HeaderContainer>
            <LeftContainer
              right={selectedItems.length === 0}
              show={showDrilldownHeader}
            >
              {showDrilldownHeader && (
                <>
                  {selectedItems.length > 0 ? (
                    <ValueDiv>
                      <SelectedValueText>
                        {selectedItems.map((item: any, i: any) => {
                          const fomatedText = handleStringFormation(item.key);
                          return (
                            <OuterHeaderDiv>
                              <InnerHeaderDiv>
                                <ValueText1>{item.value}</ValueText1>
                                <Line
                                  style={{ border: 'solid 1px', opacity: 0.5 }}
                                />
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
                        <ValueText1 style={{ margin: '0 10px' }}>
                          {'>'}
                        </ValueText1>
                        <ValueText1 style={{ fontWeight: 'bold' }}>
                          {lastColumnstringFomation}
                        </ValueText1>
                      </SelectedValueText>
                    </ValueDiv>
                  ) : (
                    <ValueText>
                      {handleStringFormation(columnsValue[0])}
                    </ValueText>
                  )}
                </>
              )}
            </LeftContainer>
            <RightContainer>
              <SearchBoxContainer right={selectedItems.length === 0}>
                {!showPagination && (
                  <SearchBox>
                    <img
                      src={searchLogo}
                      alt="looking-glass"
                      height={16}
                      width={16}
                    />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={query}
                      onChange={handleSearch}
                      style={{
                        width: '100%',
                        border: 'none',
                        zIndex: '1',
                        outline: 'none',
                        fontSize: '14px',
                      }}
                    />
                    {query && (
                      <img
                        src={closeLogo}
                        alt="looking-glass"
                        height={16}
                        width={16}
                        onClick={() => setQuery('')}
                      />
                    )}
                  </SearchBox>
                )}
              </SearchBoxContainer>

              {selectedItems.length > 0 && (
                <BackButton onClick={() => handleBack()}>Back</BackButton>
              )}
            </RightContainer>
          </HeaderContainer>

          {filteredData?.length > 0 ? (
            <DataContainer>
              <TableContainer>
                <Table>
                  <thead>
                    <tr style={{ border: '1px solid gray' }}>
                      {Object.keys(filteredData[0])?.map(key => {
                        const columnConfig = rawFormData.columnConfig?.[key];
                        const textAlign =
                          columnConfig?.horizontalAlign || 'left'; // Default to 'left'

                        return (
                          <Th
                            key={key}
                            onClick={() => handleSorting(key)}
                            className="pointer"
                            textAlign={textAlign}
                          >
                            {stringFormationForTableHeader(key)}{' '}
                            {sortingValueSelected === key ? (
                              <img
                                height={18}
                                width={18}
                                src={sortAscending ? downSort : topSort}
                                alt="sort"
                              />
                            ) : (
                              <img
                                height={18}
                                width={18}
                                src={sortDisable}
                                alt="sort"
                              />
                            )}
                          </Th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData?.map((row: any, index: any) => (
                      <tr key={index}>
                        {Object.keys(row).map(key => {
                          const a = columns?.includes(key);
                          const isMetricKey = getMetricsLabel(key);
                          const isNumeric = typeof row[key] === 'number';
                          const maxValue = Math.max(
                            ...filteredData.map(
                              (item: any) => item[isMetricKey] || 100,
                            ),
                          );
                          const value = row[key];

                          // Determine background color for the metric key
                          const backgroundColor = isMetricKey
                            ? getColor(value, maxValue, key)
                            : '#ffffff';

                          // Get column configuration
                          const columnConfig = rawFormData.columnConfig?.[key];
                          const numberFormat =
                            columnConfig?.d3NumberFormat || '';
                          const textAlign =
                            columnConfig?.horizontalAlign || 'left'; // Default to 'left'

                          const abc = getNumberFormatter(numberFormat);

                          // Format the value if it's numeric
                          const formattedValue = isNumeric
                            ? numberFormat
                              ? abc(value)
                              : numberFormatter(value)
                            : value;

                          return (
                            <Td
                              key={key}
                              onClick={() => elementClicked(key, row[key])}
                              hover={!!a}
                              className={a ? 'pointer' : ''}
                              textAlign={textAlign}
                            >
                              {isNumeric && isMetricKey ? (
                                <BarDiv>
                                  {/* Fill div */}
                                  <PorgressBar
                                    value={value}
                                    maxValue={maxValue}
                                    backgroundColor={backgroundColor}
                                  />
                                  {/* Number on top */}
                                  <BarValue value={(value / maxValue) * 100}>
                                    {formattedValue}
                                  </BarValue>
                                </BarDiv>
                              ) : (
                                <text style={{ marginLeft: '8px' }}>
                                  {formattedValue}
                                </text>
                              )}
                            </Td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </TableContainer>

              {numberOfPages > 1 && showPagination && (
                <PaginationContainer>
                  <PaginationInnerContainer>
                    <PaginationText1
                      onClick={goOnPrevPage}
                      disable={currentPageNumber === 1}
                      style={{ borderRight: '1px solid darkgray' }}
                    >
                      {currentPageNumber === 1 ? (
                        <img src={leftArrowD} alt="Pre" height={19} />
                      ) : (
                        <img src={leftArrow} alt="Pre" height={19} />
                      )}
                      Previous
                    </PaginationText1>

                    {numberOfPages > 5 && (
                      <>
                        <PaginationText
                          disable={currentPageNumber === 1}
                          onClick={() =>
                            currentPageNumber !== 1 && handleActivePage(1)
                          }
                        >
                          1
                        </PaginationText>
                        <VerticalLine />
                        <PaginationText1
                          disable={
                            currentPageNumber === 1 || currentPageNumber < 5
                          }
                        >
                          ...
                        </PaginationText1>
                        <VerticalLine />
                      </>
                    )}

                    {visibalePages?.map((number: any) => (
                      <>
                        <PaginationValues
                          key={number}
                          onClick={() => handleActivePage(number)}
                          active={number === currentPageNumber}
                        >
                          {number}
                        </PaginationValues>
                        {numberOfPages !== number && <VerticalLine />}
                      </>
                    ))}

                    {numberOfPages > 5 && (
                      <>
                        {currentPageNumber === numberOfPages && (
                          <VerticalLine />
                        )}
                        <PaginationText1
                          disable={numberOfPages - 5 < currentPageNumber}
                        >
                          ...
                        </PaginationText1>
                        <VerticalLine />
                        <PaginationText
                          disable={
                            currentPageNumber === numberOfPages ||
                            numberOfPages < 5
                          }
                          onClick={() =>
                            currentPageNumber !== numberOfPages &&
                            numberOfPages > 5 &&
                            handleActivePage(numberOfPages)
                          }
                        >
                          {numberOfPages}
                        </PaginationText>
                      </>
                    )}

                    <PaginationText1
                      disable={currentPageNumber === numberOfPages}
                      onClick={goOnNextPage}
                      style={{ borderLeft: '1px solid darkgray' }}
                    >
                      Next
                      {currentPageNumber === numberOfPages ? (
                        <img src={rightArrowD} alt="Next" height={19} />
                      ) : (
                        <img src={rightArrow} alt="Next" height={19} />
                      )}
                    </PaginationText1>
                  </PaginationInnerContainer>
                </PaginationContainer>
              )}
            </DataContainer>
          ) : (
            <WarningContainer>
              <div>
                <FirstWarningLine>Data is not available.</FirstWarningLine>
              </div>
              <SecondWarningLine>
                <text>
                  Please go <UnderlineText>Previous state</UnderlineText> or{' '}
                  <UnderlineText>Re-check the Searched value</UnderlineText> or
                  Refresh the page.
                </text>
              </SecondWarningLine>
            </WarningContainer>
          )}
        </>
      ) : (
        <LoaderContainer>
          <StyledLoader>
            <img alt={ALT_LOADING} src={LOADING_GIF} />
            <text style={{ marginTop: '10px', color: '#004594' }}>
              {REFRESHING}
            </text>
          </StyledLoader>
        </LoaderContainer>
      )}
    </Styles>
  );
}
