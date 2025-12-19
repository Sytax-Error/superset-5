// eslint-disable-next-line no-restricted-syntax
import React, { memo } from 'react';
import { styled } from '@superset-ui/core';

interface BoxProps {
  legendBoxSize: number;
  color?: string;
}

interface ContainerProps {
  fontSize: number;
  legendBottom: number;
  legendRight: number;
}

const Box = styled.div<BoxProps>`
  width: ${({ legendBoxSize }: BoxProps) => legendBoxSize}px;
  height: ${({ legendBoxSize }: BoxProps) => legendBoxSize}px;
  background-color: ${({ color }: BoxProps) => color};
`;

const Container = styled.div<ContainerProps>`
  position: absolute;
  display: flex;
  font-size: ${({ fontSize }: ContainerProps) => fontSize}px;
  bottom: ${({ legendBottom }: ContainerProps) => legendBottom}px;
  right: ${({ legendRight }: ContainerProps) => legendRight}px;
  align-items: center;
  justify-content: center;
  flex-direction: column;
`;

interface MapLegendProps {
  gradientColors: (string | undefined)[];
  fontSize: number;
  legendBoxSize: number;
  legendBottom: number;
  legendRight: number;
}

const MapLegend: React.FC<MapLegendProps> = ({
  gradientColors,
  fontSize,
  legendBoxSize,
  legendBottom,
  legendRight,
}) => (
  <Container
    fontSize={fontSize}
    legendBottom={legendBottom}
    legendRight={legendRight}
  >
    <span>Low</span>

    {gradientColors.map((color, index) => (
      <Box key={index} legendBoxSize={legendBoxSize} color={color} />
    ))}

    <span>High</span>
  </Container>
);

export default memo(MapLegend);
