/* eslint-disable no-restricted-syntax */
import React from 'react';
import { Annotation } from 'react-simple-maps';
import { styled } from '@superset-ui/core';

interface AnnotationTextProps {
  fontSize: number;
  fill: string;
}

const StyledAnnotationText = styled.text<AnnotationTextProps>`
  cursor: default;
  pointer-events: auto;
  user-select: none;
  font-size: ${({ fontSize }: any) => fontSize}px;
  fill: ${({ fill }: any) => fill};
`;

interface MapAnnotationProps {
  centroid: [number, number];
  fillColor: string;
  size: number;
  name: string;
  showValue: boolean;
  isStateSelected: boolean;
  columns: any[];
  handleMouseEnter: (geo: any) => void;
  onMouseLeave: () => void;
  handleClick: (geo: any) => void;
  geo: any;
  getTextColor: (color: string) => string;
}

const MapAnnotation: React.FC<MapAnnotationProps> = ({
  centroid,
  fillColor,
  size,
  name,
  showValue,
  isStateSelected,
  columns,
  handleMouseEnter,
  onMouseLeave,
  handleClick,
  geo,
  getTextColor,
}) => {
  if (!centroid || !showValue) return null;

  return (
    <Annotation
      subject={centroid}
      dx={0}
      dy={0}
      connectorProps={{ stroke: 'none' }}
    >
      <StyledAnnotationText
        data-tooltip-id="my-tooltip"
        textAnchor="middle"
        alignmentBaseline="middle"
        fontSize={size}
        fill={getTextColor(fillColor)}
        onMouseEnter={() => handleMouseEnter(geo)}
        onMouseLeave={onMouseLeave}
        onClick={() =>
          !isStateSelected && columns.length > 1 && handleClick(geo)
        }
      >
        <tspan x="0" dy="0">
          {name}
        </tspan>
      </StyledAnnotationText>
    </Annotation>
  );
};

export default MapAnnotation;
