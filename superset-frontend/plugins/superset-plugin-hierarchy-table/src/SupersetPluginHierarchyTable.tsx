/* eslint-disable no-restricted-syntax */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { helpingMethoadsTable } from './helpingMethoads';

export const ALT_LOADING = t('Loading');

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
// const Table = styled.table`
//   width: 100%;
//   font-size: 12px;
//   border-collapse: separate;

//   thead th {
//     box-shadow: 0 1px 0 #dcdcdc;
//   }

//   tbody td {
//     border: 1px solid #f0f0f0;
//   }

//   tbody tr:nth-of-type(even) td {
//     background-color: #f1f1f1;
//   }
// `;

const Table = styled.table`
  width: 100%;
  font-size: 12px;
  border-collapse: separate;
  border-spacing: 0;

  thead th {
    box-shadow: 0 1px 0 #dcdcdc;
  }

  tbody td {
    border: 1px solid #f0f0f0;
  }

  tbody tr:nth-of-type(even) td {
    background-color: #f5f7fa;
  }

  /* 🔥 ROW HOVER EFFECT */
  tbody tr {
    transition: all 0.2s ease;
  }

  tbody tr:hover td {
    background-color: #e6f2fb;
  }

  tbody tr:hover {
    transform: translateY(-1px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
    position: relative;
    z-index: 1;
  }
`;

const ThCell = styled.div`
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Th = styled.th<{ textAlign: string }>`
  position: sticky;
  top: 0;
  z-index: 2;
  background-color: #ffffff;
  font-weight: 500;
  padding: 0;

  border: 1px solid #dcdcdc;

  ${({ textAlign }: any) => `
    text-align:${textAlign};
  `}
`;

// const Td = styled.td`
//   padding: 1px;
//   font-weight: 300;
//   background-color: inherit;
//   position: relative;
//   height: 32px;
//   text-align: relative;
// `;

const Td = styled.td`
  padding: 1px;
  font-weight: 500;
  background-color: inherit;
  position: relative;
  height: 32px;
  transition: all 0.2s ease;
`;

const BarDiv = styled.div`
  width: 100%;
  height: 100%;
  background: #fcfcfc;
  position: relative;
  border: 1px solid #c9c9c9;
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
  cursor: pointer;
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
  // padding: 0 5% 0 0;
  margin-bottom: 8px;
`;

const Container = styled.div`
  display: flex;
  justify-content: center;
  align-items: 'center';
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

const FirstWarningLine = styled.text`
  font-size: 14px;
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
  width: 100%;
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
    showPagination,
    colorScaleType,
    showDrilldownHeader,
    rawFormData,
    data,
    loaderLabel,
  } = props;
  const [columnValue, setColumnValue] = useState([rawFormData.cols[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);
  const { addWarningToast } = useToasts();
  const [isLoading, setIsLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const colorScale = CategoricalColorNamespace.getScale(colorScheme);
  const [currentPageNumber, setCurrentPageNumber] = useState(1);
  const isInitialLoad = useRef(true);
  const [sortAscending, setSortAscending] = useState(true);
  const [sortingValueSelected, setSortingValueSelected] = useState(columns[0]);
  type DrillStep = {
    groupby: string[];
    selectedItems: any[];
    data: any[];
  };
  const lastPageRef = useRef<number>(1);
  const drillHistory = useRef<DrillStep[]>([]);

  // Calculation start from here
  const columnsValue = rawFormData?.cols.filter((item: any) => item);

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

        setConvertedData(updatedMatchedItems);
      } else {
        newData.sort((a: any, b: any) =>
          a[columns[0]].trim()?.localeCompare(b[columns[0]].trim()),
        );
        setConvertedData(newData);
      }
    }
  };

  const getDrillFormData = (
    baseFormData: any,
    groupby: string[],
    selectedItems: any[],
  ) => ({
    ...baseFormData,
    viz_type: baseFormData.viz_type,
    groupby,
    adhoc_filters: selectedItems.map(
      (item: { selectedKey: any; selectedValue: any }) => ({
        clause: 'WHERE',
        subject: item.selectedKey,
        operator: '==',
        comparator: item.selectedValue,
        expressionType: 'SIMPLE',
      }),
    ),
  });

  const handleDrilling = (
    updatedColumnArr: any,
    updatedSelectedItems: any[],
  ) => {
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

    setColumnValue(updatedColumnArr);
    setSelectedItems(updatedSelectedItems);
    handleDrilling(updatedColumnArr, updatedSelectedItems);
    setCurrentPageNumber(1);
  };

  const handleBack = () => {
    if (drillHistory.current.length <= 1) return;

    drillHistory.current.pop();
    const previous = drillHistory.current[drillHistory.current.length - 1];
    setColumnValue(previous.groupby);
    setSelectedItems(previous.selectedItems);
    setCurrentPageNumber(lastPageRef.current);
    dataHandling(previous.data, previous.selectedItems);
  };

  useEffect(() => {
    if (isInitialLoad.current) {
      dataHandling(data, selectedItems);
      isInitialLoad.current = false;
      drillHistory.current = [
        {
          groupby: [rawFormData.cols[0]],
          selectedItems: [],
          data,
        },
      ];
    }
  }, [data]);

  const handleStringFormation = (string: string) => {
    const removeUnderscorString = removeUnderscor(string);
    return convertStringFormate(removeUnderscorString);
  };

  const selectedItemLastIndex = selectedItems.length;
  const lastColumnstringFomation = handleStringFormation(
    columnValue[selectedItemLastIndex],
  );

  // Pagination code
  const TOTAL_VALUES_PER_PAGE = 10;
  const visibalePageNumbers = 5;

  const handleSorting = (key: string) => {
    setSortAscending(prev => !prev);
    setSortingValueSelected(key);

    setConvertedData((prevData: string | any[]) => {
      if (!prevData?.length) return prevData;

      const sortFn = (a: any, b: any) => {
        const aVal = a[key];
        const bVal = b[key];

        if (typeof aVal === 'string') {
          return sortAscending
            ? bVal?.trim().localeCompare(aVal?.trim())
            : aVal?.trim().localeCompare(bVal?.trim());
        }

        return sortAscending ? bVal - aVal : aVal - bVal;
      };

      // 🔹 Case 1: Pagination OFF → global sort
      if (!showPagination) {
        return [...prevData].sort(sortFn);
      }

      // 🔹 Case 2: Pagination ON → page-only sort
      const start = (currentPageNumber - 1) * TOTAL_VALUES_PER_PAGE;
      const end = currentPageNumber * TOTAL_VALUES_PER_PAGE;

      const pageSlice = prevData.slice(start, end);
      const sortedPage = [...pageSlice].sort(sortFn);

      const updatedData = [...prevData];
      updatedData.splice(start, pageSlice.length, ...sortedPage);

      return updatedData;
    });
  };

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

  const handleSearch = (event: any) => {
    setQuery(event.target.value);
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      // apply only if 3+ chars OR empty (for reset)
      if (query.length >= 2 || query.length === 0) {
        setDebouncedQuery(query);
      }
    }, 300); // debounce delay (ms)

    return () => {
      clearTimeout(handler);
    };
  }, [query]);

  const { dataWithPagination, visibalePages, numberOfPages } = useMemo(() => {
    const filteredData =
      debouncedQuery.length >= 2
        ? convertedData.filter((row: any) =>
            Object.values(row).some(
              item =>
                typeof item === 'string' &&
                item.toLowerCase().includes(debouncedQuery.toLowerCase()),
            ),
          )
        : convertedData;

    if (!showPagination) {
      return {
        dataWithPagination: filteredData,
        visibalePages: [],
        numberOfPages: 1,
      };
    }

    const start = (currentPageNumber - 1) * TOTAL_VALUES_PER_PAGE;
    const end = currentPageNumber * TOTAL_VALUES_PER_PAGE;

    const numberOfPages = Math.ceil(
      filteredData.length / TOTAL_VALUES_PER_PAGE,
    );

    return {
      dataWithPagination: filteredData.slice(start, end),
      visibalePages: getPageNumbers(
        currentPageNumber,
        numberOfPages,
        visibalePageNumbers,
      ),
      numberOfPages,
    };
  }, [convertedData, showPagination, currentPageNumber, debouncedQuery]);

  const goOnPrevPage = () => {
    if (currentPageNumber === 1) return;

    const nextPage = currentPageNumber - 1;
    lastPageRef.current = nextPage;
    setCurrentPageNumber(nextPage);
  };

  const goOnNextPage = () => {
    if (currentPageNumber >= numberOfPages) return;

    const nextPage = currentPageNumber + 1;
    lastPageRef.current = nextPage;
    setCurrentPageNumber(nextPage);
  };

  const handleActivePage = (value: number) => {
    lastPageRef.current = value;
    setCurrentPageNumber(value);
  };

  return (
    <Styles
      boldText={props.boldText}
      headerFontSize={props.headerFontSize}
      height={height}
      width={width}
    >
      <Container>
        <HeaderText
          boldText={props.boldText}
          headerFontSize={props.headerFontSize}
        >
          {props.headerText}
        </HeaderText>
      </Container>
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
                      const fomatedText = handleStringFormation(
                        item.selectedKey,
                      );
                      return (
                        <OuterHeaderDiv>
                          <InnerHeaderDiv>
                            <ValueText1>{item.selectedValue}</ValueText1>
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
                            {selectedItems.length - 1 !== i ? ' > ' : null}{' '}
                          </ValueText1>
                        </OuterHeaderDiv>
                      );
                    })}
                    <ValueText1 style={{ margin: '0 10px' }}>{'>'}</ValueText1>
                    <ValueText1 style={{ fontWeight: 'bold' }}>
                      {lastColumnstringFomation}
                    </ValueText1>
                  </SelectedValueText>
                </ValueDiv>
              ) : (
                <ValueText>{handleStringFormation(columnsValue[0])}</ValueText>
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
                  placeholder="Search (min 3 characters)..."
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
            <BackButton onClick={handleBack}>Back</BackButton>
          )}
        </RightContainer>
      </HeaderContainer>
      {!isLoading ? (
        <>
          {dataWithPagination?.length > 0 ? (
            <DataContainer>
              <TableContainer>
                <Table>
                  <thead>
                    <tr>
                      {Object.keys(dataWithPagination[0])?.map(key => {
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
                            <ThCell>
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
                            </ThCell>
                          </Th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {dataWithPagination?.map((row: any, index: any) => (
                      <tr key={index}>
                        {Object.keys(row).map(key => {
                          const activeDrillKey =
                            columnValue[selectedItems.length];
                          const isDrillable =
                            key === activeDrillKey && columns?.includes(key);
                          const isMetricKey = getMetricsLabel(key);
                          const isNumeric = typeof row[key] === 'number';
                          const maxValue = Math.max(
                            ...dataWithPagination.map(
                              (item: any) => item[isMetricKey] || 100,
                            ),
                          );
                          const value = row[key];

                          // Determine background color for the metric key
                          const porgressBarColor = isMetricKey
                            ? helpingMethoadsTable(
                                value,
                                maxValue,
                                key,
                                colorScaleType,
                                rawFormData,
                                colorScale,
                              )
                            : '#ffffff';

                          // Get column configuration
                          const columnConfig = rawFormData.columnConfig?.[key];
                          const numberFormat =
                            columnConfig?.d3NumberFormat || '';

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
                              onClick={() =>
                                isDrillable && elementClicked(key, row[key])
                              }
                              className={isDrillable ? 'pointer' : ''}
                            >
                              {isNumeric && isMetricKey ? (
                                <BarDiv>
                                  {/* Fill div */}
                                  <PorgressBar
                                    value={value}
                                    maxValue={maxValue}
                                    backgroundColor={porgressBarColor}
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

              {showPagination && (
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
            </WarningContainer>
          )}
        </>
      ) : (
        <LoaderContainer>
          <StyledLoader>
            <img alt={ALT_LOADING} src={LOADING_GIF} />
            <text style={{ marginTop: '10px', color: '#004594' }}>
              Wating on {loaderLabel}
            </text>
          </StyledLoader>
        </LoaderContainer>
      )}
    </Styles>
  );
}
