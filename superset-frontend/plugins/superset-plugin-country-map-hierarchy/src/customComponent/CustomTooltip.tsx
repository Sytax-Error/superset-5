// eslint-disable-next-line no-restricted-syntax
import React, { memo, useMemo } from 'react';
import { styled } from '@superset-ui/core';
import { Tooltip } from 'react-tooltip';

const TooltipText = styled.div`
  display: flex;
  margin-bottom: 6px;
  font-weight: 500;
  color: #444;
  span:first-child {
    margin-right: 4px;
  }
`;
const tooltipStyle: React.CSSProperties = {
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
};

interface CustomTooltipProps {
  tooltipContent: any[];
  newFormData: any;
  numberFormatter: (val: any) => string;
  getNumberFormatter: (format: string) => (val: any) => string;
  convertStringFormate: (str: string) => string;
  removeUnderscor: (str: string) => string;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  tooltipContent,
  newFormData,
  numberFormatter,
  getNumberFormatter,
  convertStringFormate,
  removeUnderscor,
}) => {
  // Memoize formatted tooltip data to avoid recalculation on every render
  const formattedContent = useMemo(
    () =>
      tooltipContent?.map(item =>
        Object.keys(item).map(key => {
          const columnConfig = newFormData.columnConfig?.[key];
          const numberFormat = columnConfig?.d3NumberFormat || '';
          const formatter = numberFormat
            ? getNumberFormatter(numberFormat)
            : (val: any) => numberFormatter(val);

          const formattedKey = convertStringFormate(removeUnderscor(key));
          const rawValue = item[key];
          const formattedValue =
            typeof rawValue === 'number' ? formatter(rawValue) : rawValue;

          return {
            key: formattedKey,
            value: formattedValue,
          };
        }),
      ),
    [
      tooltipContent,
      newFormData,
      numberFormatter,
      getNumberFormatter,
      convertStringFormate,
      removeUnderscor,
    ],
  );

  return (
    <Tooltip id="my-tooltip" style={tooltipStyle}>
      {formattedContent?.map((row, idx) => (
        <div key={idx}>
          {row.map(({ key, value }) => (
            <TooltipText key={key}>
              <span>{key}:</span>
              <span>{value}</span>
            </TooltipText>
          ))}
        </div>
      ))}
    </Tooltip>
  );
};

export default memo(CustomTooltip);
