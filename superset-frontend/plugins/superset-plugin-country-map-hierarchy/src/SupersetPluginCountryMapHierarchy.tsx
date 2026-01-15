/* eslint-disable no-restricted-syntax */
/* eslint-disable consistent-return */
/* eslint-disable react/button-has-type */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable no-param-reassign */
/* eslint-disable import/extensions */
// eslint-disable-next-line no-restricted-syntax
import React, {
  useEffect,
  createRef,
  useState,
  useRef,
  useMemo,
  useCallback,
} from 'react';
import {
  styled,
  getNumberFormatter,
  getSequentialSchemeRegistry,
} from '@superset-ui/core';

import { geoBounds } from 'd3-geo';
import * as topojson from 'topojson-client';
import { useToasts } from 'src/components/MessageToasts/withToasts';
import {
  SupersetPluginCountryMapHierarchyProps,
  SupersetPluginCountryMapHierarchyStylesProps,
} from './types';
import {
  quarterNames,
  removeUnderscor,
  convertStringFormate,
} from '../../helpingMethoads/methods';

import { getChartDataRequest } from '../../../src/components/Chart/chartAction';
import MetricsDropdown from '../../helpingMethoads/metricsDropdownNew';

import INDIA_TOPO_JSON from './india_with_st_code.topo.json';
import NORTH_EAST from './northEastRegion.json';
import andamanandnicobar from './state-wise/andamannicobar.json';
import andhrapradesh from './state-wise/andhrapradesh.json';
import arunachalpradesh from './state-wise/arunachalpradesh.json';
import assam from './state-wise/assam.json';
import bihar from './state-wise/bihar.json';
import chandigarh from './state-wise/chandigarh.json';
import chhattisgarh from './state-wise/chhattisgarh.json';
import dadranagarhavelianddamananddiu from './state-wise/dadranagarhaveli.json';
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
import CustomTooltip from './customComponent/CustomTooltip';
import MapHeader from './customComponent/MapHeader';
import MapLegend from './customComponent/MapLegend';
import GeoMap from './customComponent/GeoMap';
import Loader from './customComponent/Loader';
import { resolveKey } from './geoKey';

const Styles = styled.div<SupersetPluginCountryMapHierarchyStylesProps>`
  border-radius: ${({ theme }: any) => theme.gridUnit * 2}px;
  height: ${({ height }: any) => height}px;
  width: ${({ width }: any) => width}px;
  border: solid 1px #ccc;
  border-radius: 4px;
  padding: 2px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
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

const GeoMapContainer = styled.div`
  display: flex;
  gap: 2rem;
  height: ${(props: { isStateSelected: any }) =>
    props.isStateSelected ? 92 : 100}%;
`;
const GeoMapContainerRef = styled.div`
  flex: 1;
  overflow: hidden;
  position: relative;
`;

const districtFiles: any = {
  andamanandnicobar, // previously andamannicobar → fix typo
  andhrapradesh,
  arunachalpradesh,
  assam,
  bihar,
  chandigarh,
  chhattisgarh,
  dadranagarhavelianddamananddiu, // rename properly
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
    height,
    width,
    columns,
    linearColorScheme,
    currentQuarter,
    showChartFilter,
    mapOptions,
    showValue,
    numberFormatter,
    rawFormData,
    formData,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);

  const rootElem = createRef<HTMLDivElement>();
  const mapRef = useRef<HTMLDivElement>(null);
  const [columnValue, setColumnValue] = useState([columns[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [convertedData, setConvertedData] = useState<any | null>([]);
  const [selectedMetric, setSelectedMetric] = useState('All Indicators');
  const [dataValue, setDataValue] = useState<any>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [startDrag, setStartDrag] = useState({ x: 0, y: 0 });
  const { addWarningToast } = useToasts();
  const [isLoading, setIsLoading] = useState(true);
  // code for maps start from here
  const [tooltipContent, setTooltipContent] = useState<any>();
  const [geoData, setGeoData] = useState<any>(INDIA_TOPO_JSON);
  const [isStateSelected, setIsStateSelected] = useState(false);
  const [projectionConfig, setProjectionConfig] = useState<ProjectionConfig>({
    center: [94, 27],
    scale: Math.min(width, height) * 1.6,
  });
  const [zoom, setZoom] = useState(1); // scale multiplier
  const [translate, setTranslate] = useState({ x: 0, y: 0 });
  const [currentStateName, setCurrentStateName] = useState<string | null>(null);
  const DEFAULT_COLOR = '#f8f8f8ff';

  // Store initial projections for India and states
  const initialProjectionsRef = useRef<{
    [mapName: string]: ProjectionConfig;
  }>({
    India: { center: [82.5, 22], scale: Math.min(width, height) * 1.6 },
  });

  useEffect(() => {
    rootElem.current as HTMLElement;
  });

  const columnsValue = useMemo(
    () => columns.filter((item: any) => !quarterNames.includes(item)),
    [columns, quarterNames],
  );

  let newFormData = { ...rawFormData, cols: [columns[0]] };

  const processItems = useCallback((selectedItems: any[], dataValue: any[]) => {
    if (!selectedItems.length) return dataValue;

    const selectedMap = new Map(
      selectedItems.map(item => [item.key, item.value]),
    );

    return dataValue.reduce((acc: any[], item: any) => {
      let match = true;
      for (const [key, value] of selectedMap) {
        if (item[key] !== value) {
          match = false;
          break;
        }
      }
      if (match) {
        const newItem = { ...item };
        selectedItems.forEach(({ key }) => delete newItem[key]);
        acc.push(newItem);
      }
      return acc;
    }, []);
  }, []);

  const handleMetrics = useCallback(
    (childData: any) => {
      if (!showChartFilter) return newFormData;

      const isMetricMatched = rawFormData?.metrics?.filter((item: any) =>
        item?.label !== undefined
          ? item.label === childData
          : item === childData,
      );

      if (childData !== 'All Indicators') {
        newFormData = {
          ...newFormData,
          metrics: isMetricMatched,
        };
      } else {
        newFormData = { ...rawFormData, cols: [columns[0]] };
      }

      return newFormData;
    },
    [showChartFilter, rawFormData, columns],
  );

  const handleApiCalling = useCallback(
    (newFormData: any, selectedItems: any, columnValue: any) => {
      if (newFormData?.cols !== undefined) {
        if (selectedMetric !== 'All Indicators') {
          handleMetrics(selectedMetric);
        }

        setIsLoading(true);

        getChartDataRequest({ formData: newFormData })
          .then(({ json }: any) => {
            const datavalue = json?.result[0]?.data;

            const newData = datavalue?.map((item: any) => {
              const newObj = { ...item };
              for (const key in newObj) {
                const value = newObj[key];
                if (typeof value === 'object' && value?.c) {
                  newObj[key] = value.c[0];
                }
                if (value === null) {
                  newObj[key] = null;
                }
              }
              return newObj;
            });

            if (selectedItems.length > 0) {
              const updated = processItems(selectedItems, newData);
              const col = columnValue[columnValue.length - 1];

              updated.sort((a: any, b: any) =>
                String(a[col] || '').localeCompare(String(b[col] || '')),
              );

              setDataValue(updated);
              setConvertedData(updated);
            } else {
              newData.sort((a: any, b: any) =>
                String(a[columns[0]] || '').localeCompare(
                  String(b[columns[0]] || ''),
                ),
              );

              setDataValue(newData);
              setConvertedData(newData);
            }
          })
          .catch((error: Response) => {
            addWarningToast(JSON.stringify(error));
          })
          .finally(() => {
            setIsLoading(false);
          });
      }
    },
    [selectedMetric, processItems, columns, handleMetrics, addWarningToast],
  );

  const handleDefaultMap = () => {
    if (mapOptions === 'India') {
      setGeoData(INDIA_TOPO_JSON);
      setProjectionConfig(initialProjectionsRef.current.India);
    } else if (mapOptions === 'North East Region') {
      setGeoData(NORTH_EAST);
      setZoom(1.6);
      setProjectionConfig({
        center: [113, 19],
        scale: Math.min(width, height) * 1.6,
      });
    }
  };

  const onMouseLeave = useCallback(() => {
    setTooltipContent(null);
  }, []);

  const elementClicked = useCallback(
    (key: any, value: any) => {
      const atLevel = columnsValue.indexOf(key);
      const newArr = columnsValue.slice(0, atLevel + 2);

      setColumnValue(newArr);
      newFormData.cols = newArr;

      if (atLevel < columnsValue.length - 1) {
        const newItem: any = { value, key };
        const a = [...selectedItems, newItem];

        handleApiCalling(newFormData, a, newArr);
        setSelectedItems(a);
      }
    },
    [columnsValue, selectedItems, handleApiCalling],
  );

  const resetMapPosition = () => {
    setZoom(1);
    setTranslate({ x: 0, y: 0 });

    setProjectionConfig(prev => {
      // Determine which map's projection to reset
      const mapKey =
        isStateSelected && currentStateName ? currentStateName : 'India';
      return {
        ...prev,
        ...initialProjectionsRef.current[mapKey], // use correct center/scale
      };
    });
    setIsDragging(false);
    setStartDrag({ x: 0, y: 0 });
  };

  const handleClick = (geo: any) => {
    const stateName = geo?.properties?.name;
    const canonicalKey = resolveKey(stateName); // USE UNIVERSAL RESOLVER
    const districtGeoData = districtFiles[canonicalKey];
    // Update the projection configuration
    dataValue.forEach((item: any) => {
      const key = Object.keys(item);
      key.forEach(val => {
        const itemKey = resolveKey(item[val]);
        if (canonicalKey === itemKey) {
          const itemValue1 = item[val];
          if (typeof itemValue1 === 'string') {
            if (canonicalKey === itemKey) {
              elementClicked(val, item[val]);
              setGeoData(districtGeoData);
              setIsStateSelected(true);

              // ---- GET DISTRICT GEOJSON FEATURES ----
              const objectKey = Object.keys(districtGeoData?.objects)[0];
              const districtFeature = topojson.feature(
                districtGeoData,
                districtGeoData.objects[objectKey],
              );

              // ---- FIND DISTRICT CENTER USING BOUNDS ----
              const bounds = geoBounds(districtFeature);
              const centerLon = (bounds[0][0] + bounds[1][0]) / 2;
              const centerLat = (bounds[0][1] + bounds[1][1]) / 2;

              // size
              const districtWidthDeg = Math.abs(bounds[1][0] - bounds[0][0]);
              const districtHeightDeg = Math.abs(bounds[1][1] - bounds[0][1]);

              const maxDistrictDeg = Math.max(
                districtWidthDeg,
                districtHeightDeg,
              );

              let districtScale; // default
              if (maxDistrictDeg < 1)
                districtScale = 12000; // very small districts
              else if (maxDistrictDeg < 2) districtScale = 9000;
              else if (maxDistrictDeg < 3) districtScale = 7000;
              else if (maxDistrictDeg < 4) districtScale = 6000;
              else if (maxDistrictDeg < 6) districtScale = 4000;
              else if (maxDistrictDeg < 8) districtScale = 3000;
              else districtScale = 2000;

              const newCenter: [number, number] = [centerLon, centerLat];
              // ---- APPLY NEW CENTER + SCALE ----
              const stateProjection: ProjectionConfig = {
                center: newCenter,
                scale: districtScale,
              };
              setProjectionConfig(stateProjection);

              // ---- SAVE INITIAL PROJECTION FOR THIS STATE ----
              initialProjectionsRef.current[canonicalKey] = stateProjection;

              // Mark that a state is selected
              setIsStateSelected(true);
              setCurrentStateName(canonicalKey);
              // ---- RESET MAP DRAG + ZOOM SO DISTRICT IS CENTERED ON SCREEN ----
              setTranslate({ x: 0, y: 0 });
              setStartDrag({ x: 0, y: 0 });
              setZoom(1);
            }
          }
        }
      });
    });
  };

  const handleBack = () => {
    if (selectedItems.length > 1) {
      const previousSelectedIndex = selectedItems.length - 1;
      const newArr = columnsValue.slice(0, previousSelectedIndex + 1);
      setColumnValue(newArr);
      newFormData.cols = newArr;

      const newSelectedItems = selectedItems.slice(0, previousSelectedIndex);
      setSelectedItems(newSelectedItems);
      handleApiCalling(newFormData, selectedItems, newArr);
    } else if (selectedItems.length === 1) {
      setSelectedItems([]);
      const newArr = columnsValue.slice(0, 1);
      setColumnValue(newArr);
      newFormData = {
        ...rawFormData,
        cols: [columns[0]],
      };

      handleApiCalling(newFormData, [], newArr);
    }

    // Reset to India map
    setIsStateSelected(false);
    setCurrentStateName(null);
    setGeoData(INDIA_TOPO_JSON);
    setZoom(1);
    setTranslate({ x: 0, y: 0 });

    setProjectionConfig(initialProjectionsRef.current.India);
    setIsDragging(false);
    setStartDrag({ x: 0, y: 0 });
  };

  const metricKey = useMemo(() => {
    if (!dataValue.length) return undefined;

    return Object.keys(dataValue[0]).find(
      key => typeof dataValue[0][key] === 'number',
    );
  }, [dataValue]);

  const { min, max, linearColorScale } = useMemo(() => {
    if (!metricKey || !dataValue.length) {
      return {
        min: 0,
        max: 0,
        linearColorScale: () => DEFAULT_COLOR,
      };
    }

    const values = dataValue
      .map((d: { [x: string]: any }) => d[metricKey])
      .filter((v: any): v is number => typeof v === 'number');

    const min = Math.min(...values);
    const max = Math.max(...values);

    const scheme = getSequentialSchemeRegistry()?.get(linearColorScheme);

    return {
      min,
      max,
      linearColorScale:
        scheme?.createLinearScale([min, max]) ?? (() => DEFAULT_COLOR),
    };
  }, [dataValue, metricKey, linearColorScheme]);

  const getTextColor = (bgColor: string) => {
    if (!bgColor) return '#000000';

    // Create a dummy element to let browser parse the color
    const temp = document.createElement('div');
    temp.style.color = bgColor;
    document.body.appendChild(temp);

    const computedColor = getComputedStyle(temp).color;
    document.body.removeChild(temp);

    // computedColor will always be in rgb(...) format now
    const match = computedColor.match(/\d+/g);
    if (!match) return '#000000';

    const [r, g, b] = match.map(Number);

    const brightness = (r * 299 + g * 587 + b * 114) / 1000;

    return brightness < 125 ? '#ffffff' : '#000000';
  };

  const getSelectedMatricValue = (childData: any) => {
    setSelectedMetric(childData);
  };

  const gradientSteps = 10;
  const gradientColors = Array.from({ length: gradientSteps }, (_, i) => {
    const val = min + ((max - min) * i) / (gradientSteps - 1);
    return linearColorScale(val);
  });

  const legendBoxSize = Math.max(10, Math.floor(width * 0.015)); // 1.5% of width, min 10px
  const fontSize = Math.max(8, Math.floor(width * 0.012)); // Adjust font size
  const legendRight = Math.floor(width * 0.03); // 5% from right
  const legendBottom = Math.floor(height * 0.05); // 5% from bottom
  const key = useMemo(() => columnValue[columnValue.length - 1], [columnValue]);

  const dataLookup = useMemo(() => {
    const map: Record<string, any> = {};

    dataValue.forEach((item: { [x: string]: any }) => {
      const val = item[key];
      if (!val) return;

      const canonicalKey = resolveKey(val);
      map[canonicalKey] = item;
    });

    return map;
  }, [dataValue, columnValue]);

  const handleMouseEnter = (geo: any) => {
    const stateName = geo?.properties?.name;
    const canonicalKey = resolveKey(stateName);
    const match = dataLookup[canonicalKey];

    const tooltipObject = match ?? {
      [columnValue?.[0] || 'name']: stateName,
      ...(metricKey ? { [metricKey]: 0 } : {}),
    };

    setTooltipContent([tooltipObject]);
  };

  const getShapePixelWidth = (
    geo: any,
    pathGenerator: { bounds: (arg0: any) => any },
  ) => {
    const bounds = pathGenerator.bounds(geo); // pixel bounds
    return bounds[1][0] - bounds[0][0]; // width in px
  };

  const getResponsiveFontSize = (
    geo: any,
    zoom: number,
    textLength: number,
    pathGenerator: { bounds: (arg0: any) => any },
  ) => {
    const pixelWidth = getShapePixelWidth(geo, pathGenerator);

    if (!pixelWidth || pixelWidth <= 0) return 0;

    // --- 1️⃣ If shape is extremely small, hide text ---
    if (pixelWidth < 20) return 0; // label too small to display safely

    // --- 2️⃣ Maximum text width allowed ---
    const maxTextWidth = pixelWidth * 0.75; // leave padding

    // Each character approx ≈ 7px per 1em font
    let fontSize = maxTextWidth / (textLength * 7);

    // Apply zoom
    fontSize *= zoom;

    // --- 3️⃣ Clamp font size ---
    fontSize = Math.max(6, Math.min(fontSize, 16));

    return fontSize;
  };

  const handleString = (string: string) => {
    const underscorRemove = removeUnderscor(string);
    return convertStringFormate(underscorRemove);
  };

  useEffect(() => {
    handleApiCalling(newFormData, selectedItems, columnValue);
  }, [currentQuarter, showChartFilter]);

  useEffect(() => {
    newFormData = { ...rawFormData, cols: [columns[0]] };

    setSelectedItems([]);
    setColumnValue([columns[0]]);
    handleApiCalling(newFormData, [], [columns[0]]);
  }, [selectedMetric]);

  useEffect(() => {
    let animationFrame: number;

    const handleWheel = (e: WheelEvent) => {
      if (!mapRef.current || !containerRef.current) return;
      if (!mapRef.current.contains(e.target as Node)) return;

      e.preventDefault();

      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => {
        const zoomDelta = -e.deltaY * 0.001;
        const newZoom = Math.min(Math.max(zoom + zoomDelta, 1), 10);

        const containerRect = containerRef.current!.getBoundingClientRect();
        const mouseX = e.clientX - containerRect.left;
        const mouseY = e.clientY - containerRect.top;

        const scaleRatio = newZoom / zoom;

        const newTranslateX =
          translate.x - (mouseX - translate.x) * (scaleRatio - 1);
        const newTranslateY =
          translate.y - (mouseY - translate.y) * (scaleRatio - 1);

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

      setTranslate(prev => ({
        x: prev.x + dx,
        y: prev.y + dy,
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

  useEffect(() => {
    handleDefaultMap();
  }, [mapOptions]);

  const isDefaultZoom = zoom === 1;
  const isValueSelected = selectedItems[0];
  const isDragged = startDrag.x !== 0 || startDrag.y !== 0;

  return (
    <Styles
      ref={rootElem}
      boldText={props.boldText}
      headerFontSize={props.headerFontSize}
      height={height}
      width={width}
    >
      <CustomTooltip
        tooltipContent={tooltipContent}
        newFormData={newFormData}
        numberFormatter={numberFormatter}
        getNumberFormatter={getNumberFormatter}
        convertStringFormate={convertStringFormate}
        removeUnderscor={removeUnderscor}
      />

      <MapHeader
        isStateSelected={isStateSelected}
        columnValue={columnValue}
        selectedItems={selectedItems}
        isValueSelected={isValueSelected}
        handleBack={handleBack}
        resetMapPosition={resetMapPosition}
        fontSize={14}
        isDefaultZoom={isDefaultZoom}
        isDragged={isDragged}
        handleString={handleString}
      />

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
      {!isLoading && dataValue.length > 0 ? (
        <>
          <MapLegend
            gradientColors={gradientColors}
            fontSize={fontSize}
            legendBoxSize={legendBoxSize}
            legendBottom={legendBottom}
            legendRight={legendRight}
          />

          <GeoMapContainer isStateSelected={isStateSelected}>
            <GeoMapContainerRef ref={containerRef}>
              <GeoMap
                ref={mapRef}
                geoData={geoData}
                dataLookup={dataLookup}
                metricKey={metricKey}
                linearColorScale={linearColorScale}
                DEFAULT_COLOR={DEFAULT_COLOR}
                showValue={showValue}
                columns={columns}
                isStateSelected={isStateSelected}
                translate={translate}
                zoom={zoom}
                isDragging={isDragging}
                width={width}
                height={height}
                getTextColor={getTextColor}
                getResponsiveFontSize={getResponsiveFontSize}
                handleMouseEnter={handleMouseEnter}
                onMouseLeave={onMouseLeave}
                handleClick={handleClick}
                projectionConfig={projectionConfig}
                formData={formData}
              />
            </GeoMapContainerRef>
          </GeoMapContainer>
        </>
      ) : (
        <Loader />
      )}
    </Styles>
  );
}
