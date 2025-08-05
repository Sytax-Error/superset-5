/* eslint-disable consistent-return */
/* eslint-disable react/button-has-type */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-param-reassign */
/* eslint-disable import/extensions */
// eslint-disable-next-line no-restricted-syntax
import React, { useEffect, createRef, useState, useRef } from 'react';
import {
  styled,
  getNumberFormatter,
  getSequentialSchemeRegistry,
} from '@superset-ui/core';
import {
  ComposableMap,
  Geographies,
  Geography,
  Annotation,
} from 'react-simple-maps';
import { Tooltip } from 'react-tooltip';
import d3 from 'd3';
import { geoCentroid } from 'd3-geo';
import {
  SupersetPluginCountryMapHierarchyProps,
  SupersetPluginCountryMapHierarchyStylesProps,
} from './types';
import {
  quarterNames,
  removeUnderscor,
  convertStringFormate,
} from '../../helpingMethoads/methods';

import MetricsDropdown from '../../helpingMethoads/metricsDropdown';

import INDIA_TOPO_JSON from './india.topo.json';
import NORTH_EAST from './northEastRegion.json';
import andamannicobar from './state-wise/andamannicobar.json';
import andhrapradesh from './state-wise/andhrapradesh.json';
import arunachalpradesh from './state-wise/arunachalpradesh.json';
import assam from './state-wise/assam.json';
import bihar from './state-wise/bihar.json';
import chandigarh from './state-wise/chandigarh.json';
import chhattisgarh from './state-wise/chhattisgarh.json';
import dadranagarhaveli from './state-wise/dadranagarhaveli.json';
import delhi from './state-wise/delhi.json';
import goa from './state-wise/goa.json';
import gujarat from './state-wise/gujarat.json';
import haryana from './state-wise/haryana.json';
import himachalpradesh from './state-wise/himachalpradesh.json';
import jammuandkashmir from './state-wise/jammukashmir.json';
import jharkhand from './state-wise/jharkhand.json';
import karnataka from './state-wise/karnataka.json';
import kerala from './state-wise/kerala.json';
import ladakh from './state-wise/ladakh.json';
import lakshadweep from './state-wise/lakshadweep.json';
import madhyapradesh from './state-wise/madhyapradesh.json';
import maharashtra from './state-wise/maharashtra.json';
import manipur from './state-wise/manipur.json';
import meghalaya from './state-wise/meghalaya.json';
import mizoram from './state-wise/mizoram.json';
import nagaland from './state-wise/nagaland.json';
import odisha from './state-wise/odisha.json';
import puducherry from './state-wise/puducherry.json';
import punjab from './state-wise/punjab.json';
import rajasthan from './state-wise/rajasthan.json';
import sikkim from './state-wise/sikkim.json';
import tamilnadu from './state-wise/tamilnadu.json';
import telangana from './state-wise/telangana.json';
import tripura from './state-wise/tripura.json';
import uttarakhand from './state-wise/uttarakhand.json';
import uttarpradesh from './state-wise/uttarpradesh.json';
import westbengal from './state-wise/westbengal.json';

const Styles = styled.div<SupersetPluginCountryMapHierarchyStylesProps>`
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

const Button = styled.div`
  background-color: #f44336;
  padding: 8px 4px;
  width: 6%;
  border-radius: inherit;
  align-items: center;
  display: flex;
  justify-content: center;
`;

const ButtonText = styled.text`
  color: #fff;
  font-size: 14px;
  font-weight: 600;
`;

const TooltipText = styled.div`
  display: flex;
  // justify-content: space-between;
  margin-bottom: 6px;
  font-weight: 500;
  color: #444;

  span:first-child {
    // color: #888;
    margin-right: 4px;
  }
`;

const districtFiles: any = {
  andamannicobar,
  andhrapradesh,
  arunachalpradesh,
  assam,
  bihar,
  chandigarh,
  chhattisgarh,
  dadranagarhaveli,
  delhi,
  goa,
  gujarat,
  haryana,
  himachalpradesh,
  jammuandkashmir,
  jharkhand,
  karnataka,
  kerala,
  ladakh,
  lakshadweep,
  madhyapradesh,
  maharashtra,
  manipur,
  meghalaya,
  mizoram,
  nagaland,
  odisha,
  puducherry,
  punjab,
  rajasthan,
  sikkim,
  tamilnadu,
  telangana,
  tripura,
  uttarakhand,
  uttarpradesh,
  westbengal,
};
type ProjectionConfig = {
  scale: number;
  center: [number, number]; // this enforces exactly two elements
};

export default function SupersetPluginCountryMapHierarchy(
  props: SupersetPluginCountryMapHierarchyProps,
) {
  const {
    data,
    height,
    width,
    metrics,
    columns,
    linearColorScheme,
    currentQuarter,
    formData,
    showChartFilter,
    mapOptions,
    showValue,
    numberFormatter,
  } = props;

  let firstValue = '';
  if (metrics[0]?.label !== undefined) {
    firstValue = metrics[0].label;
  } else {
    firstValue = metrics[0];
  }
  const containerRef = useRef<HTMLDivElement>(null);

  const rootElem = createRef<HTMLDivElement>();
  const mapRef = useRef<HTMLDivElement>(null);
  const [filteredData, setFilteredData] = useState<any>([]);
  const [columnValue, setColumnValue] = useState([columns[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);
  const [selectedMetric, setSelectedMetric] = useState(firstValue);
  const [dataValue, setDataValue] = useState<any>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [startDrag, setStartDrag] = useState({ x: 0, y: 0 });

  useEffect(() => {
    rootElem.current as HTMLElement;
  });

  const columnsValue = columns.filter(
    (item: any) => !quarterNames.includes(item),
  );

  const handleFilterData = (key: string) => {
    const a = (data as Record<string, any>[]).map(item => {
      const newItem: Record<string, any> = { [key]: item[key], ...item };

      columnsValue.forEach((k: string) => {
        if (k !== key) {
          delete newItem[k];
        }
      });

      return newItem;
    });

    return a;
  };

  const handleAllData = (selectedColKey: any) => {
    const filterData = handleFilterData(selectedColKey);
    filterData.sort((a, b) =>
      a[selectedColKey]?.localeCompare(b[selectedColKey]),
    );
    setFilteredData(filterData);
  };

  useEffect(() => {
    handleAllData(columns[0]);
  }, []);

  useEffect(() => {
    const allowedKeys = new Set(columnsValue);
    metrics?.forEach((metric: any) => {
      if (typeof metric === 'string') {
        allowedKeys.add(metric);
      } else if (typeof metric === 'object') {
        allowedKeys.add(metric.label);
      }
    });

    const newData = filteredData?.map((item: any) => {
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

    // Define aggregation methods for each metric
    const aggregationMethods: any = {};

    metrics.forEach((metric: any) => {
      if (typeof metric === 'object') {
        const { label } = metric;
        const { aggregate } = metric;
        aggregationMethods[label] = aggregate;
      } else {
        const aggregate = 'count';
        aggregationMethods[metric] = aggregate;
      }
    });

    const resultMap = new Map();
    newData.forEach((entry: any) => {
      const dynamicKey = columns.map((key: any) => entry[key]).join('-');
      const dynamicValues: any = Object.keys(entry)
        .filter(key => !columns.includes(key))
        .reduce((obj: any, key) => {
          obj[key] = entry[key];
          return obj;
        }, {});

      if (resultMap.has(dynamicKey)) {
        const existingEntry = resultMap.get(dynamicKey);
        Object.keys(dynamicValues).forEach(dynamicValueKey => {
          const method = aggregationMethods[dynamicValueKey];
          if (method === 'SUM') {
            existingEntry[dynamicValueKey] += dynamicValues[dynamicValueKey];
          } else if (
            method === 'AVG' &&
            existingEntry[dynamicValueKey] !== null
          ) {
            existingEntry[dynamicValueKey] += dynamicValues[dynamicValueKey];
            existingEntry[`${dynamicValueKey}_count`] += 1;
          } else if (method === 'count') {
            existingEntry[dynamicValueKey] += dynamicValues[dynamicValueKey];
          } else if (method === 'MAX') {
            existingEntry[dynamicValueKey] = Math.max(
              existingEntry[dynamicValueKey],
              dynamicValues[dynamicValueKey],
            );
          } else if (method === 'MIN') {
            existingEntry[dynamicValueKey] = Math.min(
              existingEntry[dynamicValueKey],
              dynamicValues[dynamicValueKey],
            );
          }
        });
      } else {
        const newEntry = { ...entry };
        Object.keys(dynamicValues).forEach(dynamicValueKey => {
          const method = aggregationMethods[dynamicValueKey];
          if (method === 'AVG' && dynamicValues[dynamicValueKey] !== null) {
            newEntry[`${dynamicValueKey}_count`] = 1;
          } else if (method === 'COUNT_DISTINCT') {
            newEntry[`${dynamicValueKey}_set`] = new Set([
              dynamicValues[dynamicValueKey],
            ]);
          }
        });
        resultMap.set(dynamicKey, newEntry);
      }
    });

    // Calculate the averages and convert count distinct sets to counts
    resultMap.forEach(entry => {
      Object.keys(entry).forEach(key => {
        if (key.endsWith('_count')) {
          const originalKey = key?.replace('_count', '');
          entry[originalKey] /= entry[key];
          delete entry[key];
        } else if (key.endsWith('_set')) {
          const originalKey = key?.replace('_set', '');
          entry[originalKey] = entry[key].size;
          delete entry[key];
        }
      });
    });

    // Convert the map back to an array
    const resultArray = Array.from(resultMap.values());
    const quarterValue = columns.filter((item: any) =>
      quarterNames.includes(item),
    );
    let a = resultArray;
    const colsLength = columns.length;
    const lastCol = columns[colsLength - 1];

    if (colsLength > 1 && quarterValue?.length > 0 && currentQuarter) {
      const sortedData = [...a]?.sort((a, b) => {
        const yearA = a?.quarter_year?.split(' ')[1];
        const yearB = b?.quarter_year?.split(' ')[1];
        const quarterA = a?.quarter_year?.split('Q')[1].split('(')[0];
        const quarterB = b?.quarter_year?.split('Q')[1].split('(')[0];
        if (yearA && yearB) {
          if (yearA === yearB) {
            return quarterB?.localeCompare(quarterA);
          }
          return yearB?.localeCompare(yearA);
        }
        return 0;
      });

      if (currentQuarter) {
        const uniqueValues = [
          ...new Set(sortedData?.map(item => item[lastCol])),
        ];

        const b = sortedData?.filter(
          item => item?.quarter_year === uniqueValues[0],
        );
        a = b;
      } else {
        a = sortedData;
      }
    }
    setDataValue(a);
    setConvertedData(a);
    // }
  }, [
    filteredData,
    currentQuarter,
    columnValue,
    selectedItems,
    showChartFilter,
  ]);

  const DEFAULT_COLOR = '#f8f8f8ff';

  // code for maps start from here
  const [tooltipContent, setTooltipContent] = useState<any>();
  const [geoData, setGeoData] = useState<any>(INDIA_TOPO_JSON);
  const [isStateSelected, setIsStateSelected] = useState(false);
  const [projectionConfig, setProjectionConfig] = useState<ProjectionConfig>({
    center: [82.5, 22],
    scale: Math.min(width, height) * 1.8,
  });
  const [zoom, setZoom] = useState(1); // scale multiplier
  const [translate, setTranslate] = useState({ x: 0, y: 0 });

  const handleDefaultMap = () => {
    if (mapOptions === 'India') {
      setGeoData(INDIA_TOPO_JSON);
      setProjectionConfig({
        center: [82.5, 22], // Default center for India
        scale: Math.min(width, height) * 1.8,
      });
    } else if (mapOptions === 'North East Region') {
      setGeoData(NORTH_EAST);
      setProjectionConfig({
        center: [82.5, 22], // Default center for India
        scale: Math.min(width, height) * 1.8,
      });
    }
  };

  useEffect(() => {
    handleDefaultMap();
  }, [mapOptions]);

  const onMouseEnter = (geo: any) => () => {
    dataValue.forEach((item: any) => {
      columnValue?.forEach((value: any) => {
        const abc = item[value];
        const b = geo?.properties?.name;
        if (abc?.toLowerCase() === b?.toLowerCase()) {
          setTooltipContent([item]);
        }
      });
    });
  };

  const onMouseLeave = () => {
    setTooltipContent(null);
  };

  const handleDrillDownFilter = (
    colKey: any,
    colValue: any,
    nextColumnKey: any,
  ) => {
    const abc: any = [];
    let newItem: any = {};
    data.forEach(val => {
      if (val[colKey] === colValue) {
        newItem = { [nextColumnKey]: val[nextColumnKey], ...val };

        columnsValue.forEach((k: any) => {
          if (k !== nextColumnKey) {
            delete newItem[k];
          }
        });
        abc.push(newItem);
      }
    });
    return abc;
  };

  const elementClicked = (key: any, value: any) => {
    // to find out the Level of flow
    const atLevel = columnsValue.indexOf(key);
    const newArr = columnsValue.slice(0, atLevel + 2);
    setColumnValue(newArr);
    let nextColumnKey: any;
    columnsValue.forEach((element: any, i: any) => {
      if (atLevel === i && i < columnsValue.length - 1) {
        nextColumnKey = columnsValue[i + 1];
      }
    });
    if (atLevel < columnsValue.length - 1) {
      const newItem: any = { value, key };
      setSelectedItems((prevItems: any) => [...prevItems, newItem]);
    }
    if (nextColumnKey) {
      const filterData = handleDrillDownFilter(key, value, nextColumnKey);
      filterData.sort((a: any, b: any) =>
        a[nextColumnKey]?.localeCompare(b[nextColumnKey]),
      );
      setFilteredData(filterData);
    }
  };

  const resetMapPosition = () => {
    setZoom(1);
    setTranslate({
      x: 0,
      y: 0,
    });
  };

  const handleClick = (geo: any) => {
    resetMapPosition();
    const centroid = geoCentroid(geo); // [longitude, latitude]
    const result = geo?.properties?.name?.replace(/\s+/g, '')?.toLowerCase();
    const districtGeoData = districtFiles[result];
    const bounds = d3.geo.bounds(geo); // Get bounding box (bounds) of the state

    // Calculate the dimensions of the state to adjust the zoom scale
    const width = Math.abs(bounds[1][0] - bounds[0][0]);
    const height = Math.abs(bounds[1][1] - bounds[0][1]);

    // Manually set different zoom levels for smaller/larger states
    let adjustedScale: number;
    if (width <= 1 && height <= 1) {
      // If the state is small, zoom in more
      adjustedScale = 8000; // You can adjust this value as needed
    } else if (width <= 3 && height <= 3) {
      // If the state is medium-sized, zoom in moderately
      adjustedScale = 6000;
    } else if (width <= 5 && height <= 5) {
      // If the state is medium-sized, zoom in moderately
      adjustedScale = 5000;
    } else if (width <= 8 && height <= 8) {
      // If the state is medium-sized, zoom in moderately
      adjustedScale = 4000;
    } else if (width <= 9 && height <= 8) {
      // If the state is medium-sized, zoom in moderately
      adjustedScale = 3000;
    } else {
      // For larger states, use a base zoom level
      adjustedScale = 1200;
    }
    // Update the projection configuration
    dataValue.forEach((item: any) => {
      const key = Object.keys(item);
      key.forEach(val => {
        columnValue?.forEach((value: any) => {
          const abc = item[value];
          const b = geo?.properties?.name;
          if (abc?.toLowerCase() === b?.toLowerCase()) {
            const itemValue1 = item[val];
            if (typeof itemValue1 === 'string') {
              const value = item[val]?.replace(/\s+/g, '').toLowerCase();
              if (result === value) {
                elementClicked(val, item[val]);
                setGeoData(districtGeoData);
                setIsStateSelected(true);
                setProjectionConfig(prev => ({
                  ...prev,
                  center: centroid,
                  scale: adjustedScale, // or any zoom level you want for state
                }));
              }
            }
          }
        });
      });
    });
  };

  const handleBack = () => {
    if (selectedItems.length > 1) {
      const previousSelectedIndex = selectedItems.length - 1;
      const newArr = columnsValue.slice(0, previousSelectedIndex + 1);
      setColumnValue(newArr);
      const preObjectVal = selectedItems[previousSelectedIndex - 1];
      const currentObjectValue = selectedItems[previousSelectedIndex];
      selectedItems.pop(previousSelectedIndex);
      const filterData = handleDrillDownFilter(
        preObjectVal.key,
        preObjectVal.value,
        currentObjectValue.key,
      );
      filterData.sort((a: any, b: any) =>
        a[currentObjectValue.key]?.localeCompare(b[currentObjectValue.key]),
      );
      setFilteredData(filterData);
    } else if (selectedItems.length === 1) {
      handleAllData(columnsValue[0]);
      setSelectedItems([]);
      const newArr = columnsValue.slice(0, 1);
      setColumnValue(newArr);
    }
    setIsStateSelected(false);
    handleDefaultMap();
    resetMapPosition();
  };

  const handleLabelValue = () => {
    let labels;
    if (selectedMetric) {
      if (selectedMetric.includes('count')) {
        labels = 'count';
      } else if (selectedMetric === 'All Indicators') {
        labels = metrics[0].label;
      } else {
        labels = selectedMetric;
      }
    } else {
      labels = metrics[0].label;
    }
    return labels;
  };
  const values = dataValue.map(
    (d: { [x: string]: any }) => d[handleLabelValue()],
  );

  const min = Math.min(...values);
  const max = Math.max(...values);

  // Get the color scheme (e.g., 'superset_seq_1', 'superset_seq_2', etc.)
  const colorSchemeObject =
    getSequentialSchemeRegistry()?.get(linearColorScheme);

  const linearColorScale: any =
    colorSchemeObject?.createLinearScale([min, max]) || {};

  const getTextColor = (bgColor: string) => {
    const rgb = d3.rgb(bgColor);
    const brightness = (rgb.r * 299 + rgb.g * 587 + rgb.b * 114) / 1000;
    return brightness < 125 ? '#ffffff' : '#000000';
  };

  const getSelectedMatricValue = (childData: any) => {
    setSelectedMetric(childData);
  };

  const labelKey = handleLabelValue();
  const gradientSteps = 10;
  const gradientColors = Array.from({ length: gradientSteps }, (_, i) => {
    const val = min + ((max - min) * i) / (gradientSteps - 1);
    return linearColorScale(val);
  });
  useEffect(() => {
    // setMapCenter(width < 600 ? [82.5, 22] : [80, 22]);
    setProjectionConfig({
      center: [82.5, 22], // Default center for India
      scale: Math.min(width, height) * 1.8,
    });
  }, [width, height]);

  const legendBoxSize = Math.max(10, Math.floor(width * 0.015)); // 1.5% of width, min 10px
  const fontSize = Math.max(8, Math.floor(width * 0.012)); // Adjust font size
  const legendRight = Math.floor(width * 0.05); // 5% from right
  const legendBottom = Math.floor(height * 0.05); // 5% from bottom
  const handleDataChange = (childData: any) => {
    setDataValue(childData); // Value comming from it's child
  };

  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (!mapRef.current || !containerRef.current) return;
      if (!mapRef.current.contains(e.target as Node)) return;

      e.preventDefault();

      const zoomDelta = -e.deltaY * 0.001;
      const newZoom = Math.min(Math.max(zoom + zoomDelta, 1), 10);
      if (newZoom === zoom) return;

      const containerRect = containerRef.current.getBoundingClientRect();
      const offsetX = e.clientX - containerRect.left;
      const offsetY = e.clientY - containerRect.top;

      const scaleRatio = newZoom / zoom;

      const newTranslateX = offsetX - (offsetX - translate.x) * scaleRatio;
      const newTranslateY = offsetY - (offsetY - translate.y) * scaleRatio;

      // Clamp translation to keep the map in view
      const maxTranslateX = 0;
      const maxTranslateY = 0;
      const mapWidth = containerRect.width * newZoom;
      const mapHeight = containerRect.height * newZoom;
      const minTranslateX = containerRect.width - mapWidth;
      const minTranslateY = containerRect.height - mapHeight;

      setZoom(newZoom);
      setTranslate({
        x: Math.min(maxTranslateX, Math.max(minTranslateX, newTranslateX)),
        y: Math.min(maxTranslateY, Math.max(minTranslateY, newTranslateY)),
      });
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [zoom, translate]);

  useEffect(() => {
    const mapElement = mapRef.current;
    if (!mapElement) return;

    const handleMouseDown = (e: MouseEvent) => {
      setIsDragging(true);
      setStartDrag({ x: e.clientX, y: e.clientY });
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - startDrag.x;
      const dy = e.clientY - startDrag.y;
      setStartDrag({ x: e.clientX, y: e.clientY });

      const DRAG_SENSITIVITY_BASE = isStateSelected ? 0.005 : 0.015;
      const sensitivity = DRAG_SENSITIVITY_BASE / zoom;

      setProjectionConfig(prev => ({
        ...prev,
        center: [
          prev.center[0] - dx * sensitivity,
          prev.center[1] + dy * sensitivity,
        ],
      }));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    mapElement.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      mapElement.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, startDrag, zoom, isStateSelected]);

  const getResponsiveFontSize = (geo: any, zoom: number, textLength: any) => {
    const bounds = d3.geo.bounds(geo);
    const width = bounds[1][0] - bounds[0][0];

    const baseSize = zoom * 1.2; // base scale
    const maxWidth = width * 0.8; // keep text within 80% of shape width
    const estimatedFontSize = maxWidth / (textLength || 1); // estimate size per character

    return Math.max(6, Math.min(baseSize, estimatedFontSize, 12)); // clamp between 6-12
  };

  return (
    <Styles
      ref={rootElem}
      boldText={props.boldText}
      headerFontSize={props.headerFontSize}
      height={height}
      width={width}
    >
      {convertedData.length > 0 && (
        <>
          {isStateSelected && (
            <Button className="pointer">
              <ButtonText onClick={() => handleBack()}>Back</ButtonText>
            </Button>
          )}

          {showChartFilter && convertedData.length > 0 && (
            <MetricsDropdown
              echartOptions={convertedData}
              formData={formData}
              showChartFilter={showChartFilter}
              onDataChange={handleDataChange}
              getSelectedMatricValue={getSelectedMatricValue}
              selectedMetricValue={selectedMetric}
            />
          )}

          <Tooltip
            id="my-tooltip"
            style={{
              backgroundColor: '#ffffff',
              color: '#333',
              padding: '10px 14px',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
              fontSize: '14px',
              lineHeight: '1.5',
              zIndex: 999,
              maxWidth: '280px',
              pointerEvents: 'none',
            }}
          >
            {tooltipContent?.map((item: any, idx: number) => {
              const keys = Object.keys(item);
              return (
                <div key={idx}>
                  {keys.map(key => {
                    const columnConfig = formData.columnConfig?.[key];
                    const numberFormat = columnConfig?.d3NumberFormat || '';

                    const numberFormatter1 = numberFormat
                      ? getNumberFormatter(numberFormat)
                      : (val: any) => numberFormatter(val);

                    const formattedKey = convertStringFormate(
                      removeUnderscor(key),
                    );
                    const rawValue = item[key];
                    const formattedValue =
                      typeof rawValue === 'number'
                        ? numberFormatter1(rawValue)
                        : rawValue;

                    return (
                      <TooltipText key={key}>
                        <span>{formattedKey}:</span>
                        <span>{formattedValue}</span>
                      </TooltipText>
                    );
                  })}
                </div>
              );
            })}
          </Tooltip>
          <div
            style={{
              display: 'flex',
              gap: '2rem',
              padding: '1rem',
              height: '100%',
            }}
          >
            <div
              style={{
                fontSize: `${fontSize}px`,
                display: 'flex',
                position: 'absolute',
                bottom: `${legendBottom}px`,
                right: `${legendRight}px`,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
              }}
            >
              <span>Low </span>
              {gradientColors.map((color, index) => (
                <div
                  key={index}
                  style={{
                    width: `${legendBoxSize}px`,
                    height: `${legendBoxSize}px`,
                    backgroundColor: color,
                  }}
                />
              ))}

              <span>High</span>
            </div>
            <div
              ref={containerRef}
              style={{
                flex: 1,
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <div
                ref={mapRef}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  userSelect: 'none',
                  width: '100%',
                  height: '100%',
                  transform: `translate(${translate.x}px, ${translate.y}px) scale(${zoom})`,
                  transformOrigin: '0 0',
                  cursor: isDragging ? 'grabbing' : 'grab',
                  // backgroundColor: 'red',
                }}
              >
                <ComposableMap
                  projection="geoMercator"
                  projectionConfig={{
                    scale: projectionConfig.scale,
                    center: projectionConfig.center,
                  }}
                  width={width}
                  height={height}
                >
                  <Geographies geography={geoData}>
                    {({ geographies }: any) =>
                      geographies.map((geo: any) => {
                        const centroid = geoCentroid(geo);

                        const current = dataValue?.find((s: any) =>
                          columnValue?.find((value: any) => {
                            const abc = s[value];
                            const b = geo?.properties?.name;
                            return abc?.toLowerCase() === b?.toLowerCase();
                          }),
                        );

                        const value = current?.[labelKey];
                        const fillColor = value
                          ? linearColorScale(value)
                          : DEFAULT_COLOR;
                        const baseColor = linearColorScale(value);
                        const transparentColor = baseColor?.replace(
                          ')',
                          ', 0.5)',
                        );

                        return (
                          <React.Fragment key={geo.rsmKey}>
                            <Geography
                              data-tooltip-id="my-tooltip"
                              geography={geo}
                              fill={fillColor}
                              onMouseEnter={onMouseEnter(geo)}
                              onMouseLeave={onMouseLeave}
                              onClick={() =>
                                !isStateSelected &&
                                columns.length > 1 &&
                                handleClick(geo)
                              }
                              style={{
                                default: {
                                  stroke: '#577380ff',
                                  strokeWidth: 1,
                                  outline: 'none',
                                },
                                hover: {
                                  fill: current
                                    ? transparentColor
                                    : DEFAULT_COLOR,
                                  stroke: '#e18041',
                                  strokeWidth: 2,
                                  outline: 'none',
                                  cursor: 'default',
                                },
                                pressed: {
                                  fill: '#FFCCBC',
                                  stroke: '#FF5722',
                                  strokeWidth: 2,
                                  outline: 'none',
                                },
                              }}
                            />

                            {current && centroid && showValue && (
                              <Annotation
                                subject={centroid}
                                dx={0}
                                dy={0}
                                connectorProps={{ stroke: 'none' }}
                              >
                                <text
                                  data-tooltip-id="my-tooltip"
                                  textAnchor="middle"
                                  alignmentBaseline="middle"
                                  fill={getTextColor(fillColor)}
                                  style={{
                                    cursor: 'default',
                                    pointerEvents: 'auto',
                                    // pointerEvents: 'none',
                                    userSelect: 'none', // ← this is important
                                    fontSize: `${getResponsiveFontSize(geo, zoom, geo?.properties?.name?.length)}px`,
                                  }}
                                  onMouseEnter={() => onMouseEnter(geo)()} // ← FIXED
                                  onMouseLeave={onMouseLeave}
                                  onClick={() =>
                                    !isStateSelected &&
                                    columns.length > 1 &&
                                    handleClick(geo)
                                  }
                                >
                                  <tspan x="0" dy="0">
                                    {geo.properties.name}
                                  </tspan>
                                  {/* <tspan x="0" dy="1.2em">
                                    {Number(value).toFixed(2)}
                                  </tspan> */}
                                </text>
                              </Annotation>
                            )}
                          </React.Fragment>
                        );
                      })
                    }
                  </Geographies>
                </ComposableMap>
              </div>
            </div>
          </div>
        </>
      )}
    </Styles>
  );
}
