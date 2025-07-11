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
    return `${float2PointFormatter(value / 100000)}`;
  } 
  else if (absoluteValue >= 1000000) {
    return `${float2PointFormatter(value / 100000)}`;
  }
  else if (absoluteValue >= 100000 && absoluteValue <1000000) {
    return `${float2PointFormatter(value / 100000)}`;
  } 
  else if (absoluteValue >= 1000 && absoluteValue < 10000) {
    return `${float2PointFormatter(value / 100000)}`;
  } 
  else if (absoluteValue < 999) {
    return `${float3PointFormatter(value/100000)}`;
  }
  return `${float4PointFormatter(value / 100000)}`;
}

export default function createsmartnolakhFormatter(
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
      if (Math.abs(value) < 999) {
        return `${getSign(value)}${formatValue(value)} L`;
      }
      return `${getSign(value)}${formatValue(value)} L`;
    },
    id:
      id || signed
        ? NumberFormats.SMART_NUMBER_SIGNED
        : NumberFormats.SMART_NUMBER_L,
    label: label ?? 'Adaptive formatter',
  });
}
