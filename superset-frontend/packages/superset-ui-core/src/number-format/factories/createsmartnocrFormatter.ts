import { format as d3Format } from 'd3-format';
import NumberFormatter from '../NumberFormatter';
import NumberFormats from '../NumberFormats';

const float3PointFormatter = d3Format(`.3~f`);
const float2PointFormatter = d3Format(`.2~f`);
const float4PointFormatter = d3Format(`.4~f`);


function formatValue(value: number) {
  if (value === 0) {
    return '0';
  }
  
  const absoluteValue = Math.abs(value);

  if (absoluteValue >= 10000000) {
    // Convert to crores (Cr) with 2 decimal points
    return `${float2PointFormatter(value / 10000000)}`;
  } 
  else if (absoluteValue >= 100000) {
    // Convert to lakhs with 2 decimal points
    return `${float2PointFormatter(value / 10000000)}`;
  } 
  else if (absoluteValue >= 999 && absoluteValue < 99999) {
    // Convert to lakhs with 3 decimal points
    return `${float3PointFormatter(value / 10000000)}`;
  } 
  else if (absoluteValue < 999) {
    return `${float4PointFormatter(value)}`;
  }
  return `${float4PointFormatter(value / 10000000)}`;
}

export default function createsmartnocrFormatter(
  config: {
    description?: string;
    signed?: boolean;
    id?: string;
    label?: string;
  } = {},
) {
  const { description, signed = false, id, label } = config;
  const getSign = signed ? (value: number) => (value > 0 ? '+' : '') : () => '';

  return new NumberFormatter({
    description,
    formatFunc: value => {
      // For values below 999, display without "Cr" suffix
      if (Math.abs(value) < 999) {
        return `${getSign(value)}${formatValue(value)}`;
      }
      // For all other values, add "Cr" suffix
      return `${getSign(value)}${formatValue(value)} Cr`;
    },
    id:
      id || signed
        ? NumberFormats.SMART_NUMBER_SIGNED
        : NumberFormats.SMART_NUMBER_CR,
    label: label ?? 'Adaptive formatter',
  });
}
