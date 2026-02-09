// Helper function to convert RGB to HSL hue

export const helpingMethoadsTable = (
  value: number,
  maxValue: number,
  key: any,
  colorScaleType: string,
  rawFormData: { metrics: any[] },
  colorScale: { colors: any[] },
) => {
  const getMetricsIndex = (childData: any) => {
    const index = rawFormData.metrics.findIndex((item: any) => {
      if (item.label !== undefined) {
        return item.label === childData;
      }
      return item === childData; // Handle metrics without a label
    });

    return index;
  };

  const rgbToHue = (r: number, g: number, b: number) => {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    let h = 0;

    if (max !== min) {
      const d = max - min;
      h =
        max === rNorm
          ? (gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)
          : max === gNorm
            ? (bNorm - rNorm) / d + 2
            : (rNorm - gNorm) / d + 4;
      h *= 60;
    }

    return Math.round(h);
  };

  // Function to reverse gradient: darker for higher values, lighter for lower values
  const getGradientColor1 = (
    value: number,
    maxValue: number,
    index: number,
  ) => {
    const baseColor = colorScale.colors[index]; // Pick the first color from the array
    const percentage = value / maxValue;
    const a = parseFloat(percentage.toFixed(4));
    // Parse the base color and adjust lightness
    const [r, g, b] = baseColor
      .replace('#', '')
      .match(/.{1,2}/g)!
      .map((hex: any) => parseInt(hex, 16));
    // Reverse lightness: 20% for low values, 80% for high values
    const lightness = 80 - a * 60; // Adjust the range if needed
    return `hsl(${rgbToHue(r, g, b)}, 70%, ${lightness}%)`;
  };

  const a = getMetricsIndex(key);
  const percentage = (value / maxValue) * 100;
  if (colorScaleType === 'Color Gradient') {
    return getGradientColor1(value, maxValue, a);
  }
  // Calculate the percentage of the value relative to the max value
  // Define color ranges based on the percentage
  if (percentage <= 30) {
    return '#ff0001b3'; // Red for 0-25%
  }
  if (percentage <= 70) {
    return '#ffb500b5'; // Orange for 25-50%
  }
  if (percentage > 70) {
    return '#58c84ad4'; // Green for 50-75%
  }

  return '#fff';
};
