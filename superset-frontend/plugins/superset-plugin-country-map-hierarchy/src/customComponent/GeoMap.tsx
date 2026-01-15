/* eslint-disable import/no-extraneous-dependencies */
// eslint-disable-next-line no-restricted-syntax
import React, { forwardRef } from 'react';
import { geoCentroid } from 'd3-geo';
import { ComposableMap, Geographies } from 'react-simple-maps';
import { styled } from '@superset-ui/core';
import MapAnnotation from './MapComponent/MapAnnotation';
import MapGeography from './MapComponent/MapGeography';
import { resolveKey } from '../geoKey';

interface ContainerProps {
  translate: any;
  zoom: number;
  isDragging: boolean;
}

const Container = styled.div<ContainerProps>`
  position: absolute;
  top: 0;
  left: 0;
  user-select: none;
  width: 100%;
  height: 100%;
  transform-origin: 0 0;
  transform: ${(props: ContainerProps) =>
    `translate(${props.translate.x}px, ${props.translate.y}px) scale(${props.zoom})`};

  cursor: ${(props: ContainerProps) =>
    props.isDragging ? 'grabbing' : 'grab'};
`;

interface GeoMapProps {
  geoData: any;
  dataLookup: Record<string, any>;
  metricKey?: string;
  linearColorScale: any;
  DEFAULT_COLOR: string;
  showValue: boolean;
  columns: any[];
  isStateSelected: boolean;
  translate: any;
  zoom: number;
  isDragging: boolean;
  width: number;
  height: number;
  projectionConfig: any;
  formData: any;
  getTextColor: (color: string) => string;
  getResponsiveFontSize: (
    geo: any,
    zoom: number,
    nameLength: number,
    path: any,
  ) => number;
  handleMouseEnter: (geo: any) => void;
  onMouseLeave: () => void;
  handleClick: (geo: any) => void;
}

const toTransparentColor = (color: string, alpha = 0.5) => {
  if (!color) return `rgba(0,0,0,${alpha})`;

  const temp = document.createElement('div');
  temp.style.color = color;
  document.body.appendChild(temp);

  const computed = getComputedStyle(temp).color;
  document.body.removeChild(temp);

  // rgb(...) or rgba(...)
  const match = computed.match(/\d+/g);
  if (!match || match.length < 3) {
    return `rgba(0,0,0,${alpha})`;
  }

  const [r, g, b] = match.map(Number);

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const GeoMap = forwardRef<HTMLDivElement, GeoMapProps>(
  (
    {
      geoData,
      dataLookup,
      metricKey,
      linearColorScale,
      DEFAULT_COLOR,
      showValue,
      columns,
      isStateSelected,
      translate,
      zoom,
      isDragging,
      projectionConfig,
      width,
      height,
      formData,
      getTextColor,
      getResponsiveFontSize,
      handleMouseEnter,
      onMouseLeave,
      handleClick,
    },
    ref,
  ) => (
    <Container
      ref={ref}
      translate={translate}
      zoom={zoom}
      isDragging={isDragging}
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
          {({ geographies, path }) =>
            geographies.map((geo: any) => {
              const { name } = geo.properties;
              const centroid = geoCentroid(geo);
              const canonicalKey = resolveKey(name);
              const current = dataLookup[canonicalKey];
              const value =
                metricKey && current ? current[metricKey] : undefined;
              const fillColor =
                value != null ? linearColorScale(value) : DEFAULT_COLOR;
              const a = formData.labelColors?.[name];
              const transparentColor = toTransparentColor(fillColor, 0.5);
              const size = getResponsiveFontSize(geo, zoom, name?.length, path);

              return (
                <React.Fragment key={geo.rsmKey}>
                  <MapGeography
                    geo={geo}
                    fillColor={a || fillColor}
                    handleMouseEnter={handleMouseEnter}
                    onMouseLeave={onMouseLeave}
                    isStateSelected={isStateSelected}
                    columns={columns}
                    handleClick={handleClick}
                    current={current}
                    transparentColor={transparentColor}
                    DEFAULT_COLOR={DEFAULT_COLOR}
                  />

                  {centroid && showValue && (
                    <MapAnnotation
                      centroid={centroid}
                      fillColor={a || fillColor}
                      size={size}
                      name={name}
                      showValue={showValue}
                      isStateSelected={isStateSelected}
                      columns={columns}
                      handleMouseEnter={handleMouseEnter}
                      onMouseLeave={onMouseLeave}
                      handleClick={handleClick}
                      geo={geo}
                      getTextColor={getTextColor}
                    />
                  )}
                </React.Fragment>
              );
            })
          }
        </Geographies>
      </ComposableMap>
    </Container>
  ),
);

export default GeoMap;
