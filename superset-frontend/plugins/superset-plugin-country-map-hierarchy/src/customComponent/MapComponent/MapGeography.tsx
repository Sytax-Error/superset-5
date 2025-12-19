// eslint-disable-next-line no-restricted-syntax
import React from 'react';
import { Geography } from 'react-simple-maps';

interface MapGeographyProps {
  geo: any;
  fillColor: string;
  current: any;
  transparentColor: string;
  DEFAULT_COLOR: string;
  handleMouseEnter: (geo: any) => void;
  onMouseLeave: () => void;
  handleClick: (geo: any) => void;
  isStateSelected: boolean;
  columns: any[];
}
const getGeographyStyle = (
  current: any,
  transparentColor: string,
  DEFAULT_COLOR: string,
) => ({
  default: {
    stroke: '#577380ff',
    strokeWidth: 1,
    outline: 'none',
  },
  hover: {
    fill: current ? transparentColor : DEFAULT_COLOR,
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
});

const MapGeography: React.FC<MapGeographyProps> = ({
  geo,
  fillColor,
  handleMouseEnter,
  onMouseLeave,
  isStateSelected,
  columns,
  handleClick,
  current,
  transparentColor,
  DEFAULT_COLOR,
}) => (
  <Geography
    data-tooltip-id="my-tooltip"
    geography={geo}
    fill={fillColor}
    onMouseEnter={() => handleMouseEnter(geo)}
    onMouseLeave={onMouseLeave}
    onClick={() => !isStateSelected && columns.length > 1 && handleClick(geo)}
    style={getGeographyStyle(current, transparentColor, DEFAULT_COLOR)}
  />
);

export default MapGeography;
