// Realated to all chart which having drill down feature with combined Column.
// Bar, Pie charts.
const processItems = (selectedItems: any, dataValue: any) =>
  dataValue
    .filter((item: any) =>
      selectedItems.every(({ key, value }: any) => item[key] === value),
    )
    .map((item: any) => {
      const newItem = { ...item };
      selectedItems.forEach(({ key }: any) => {
        delete newItem[key]; // remove the keys that are already drilled into
      });
      return newItem;
    });

const getLatestQuarter = (data: any[], quarterKey: string) => {
  // Sort quarters by year descending, quarter descending
  const sorted = [...data].sort((a, b) => {
    const getYear = (str: string) => str?.split(' ')[1] || '';
    const getQuarter = (str: string) => str?.split('Q')[1]?.split('(')[0] || '';

    const yearA = getYear(a[quarterKey]);
    const yearB = getYear(b[quarterKey]);
    const quarterA = getQuarter(a[quarterKey]);
    const quarterB = getQuarter(b[quarterKey]);

    if (yearA && yearB) {
      if (yearA === yearB) {
        return quarterB.localeCompare(quarterA);
      }
      return yearB.localeCompare(yearA);
    }
    return 0;
  });

  // Return the quarter string of the first (latest) item
  return sorted.length > 0 ? sorted[0][quarterKey] : null;
};

const getManageQuarters = (
  updatedMatchedItems: any[],
  columns: string | any[],
  currentQuarter: boolean,
  combinedColumn: any,
) => {
  let result = updatedMatchedItems;
  const colsLength = columns.length;

  if (colsLength > 1 && currentQuarter && combinedColumn) {
    const quarterKey = combinedColumn;

    const isQuarterAvailable = result.every(
      (item: { [x: string]: any }) => quarterKey in item && item[quarterKey],
    );

    if (isQuarterAvailable) {
      const quarterToFilter =
        currentQuarter === true
          ? getLatestQuarter(result, quarterKey)
          : currentQuarter;

      const sortedData = [...result].sort((a, b) => {
        const getYear = (str: string) => str?.split(' ')[1] || '';
        const getQuarter = (str: string) =>
          str?.split('Q')[1]?.split('(')[0] || '';

        const yearA = getYear(a[quarterKey]);
        const yearB = getYear(b[quarterKey]);
        const quarterA = getQuarter(a[quarterKey]);
        const quarterB = getQuarter(b[quarterKey]);

        if (yearA && yearB) {
          if (yearA === yearB) return quarterB.localeCompare(quarterA);
          return yearB.localeCompare(yearA);
        }
        return 0;
      });

      result = quarterToFilter
        ? sortedData.filter(item => item[quarterKey] === quarterToFilter)
        : sortedData;
    }
  }

  return result;
};

const getCalculatedMetrics = (
  newFormData: any,
  rawFormData: { metrics: any[] },
  showChartFilter: any,
  childData: string,
  columns: any[],
  combinedColumn: any,
) => {
  let updatedFormData = { ...newFormData };

  const isMetricMatched = rawFormData?.metrics.filter((item: any) => {
    if (showChartFilter) {
      return item?.label ? item.label === childData : item === childData;
    }
    return false;
  });

  if (showChartFilter) {
    if (childData !== 'All Indicators') {
      updatedFormData.metrics = isMetricMatched;
    } else {
      updatedFormData = { ...rawFormData, cols: [columns[0]] };
    }
  }

  if (combinedColumn) {
    const quarterColumn = combinedColumn;

    const isDuplicate = updatedFormData.cols.some((col: any) =>
      typeof col === 'string'
        ? col === quarterColumn
        : col?.column_name === quarterColumn?.column_name,
    );

    if (!isDuplicate) {
      updatedFormData.cols = [...updatedFormData.cols, quarterColumn];
    }
  }

  return updatedFormData;
};

const transformApiData = (datavalue: any[]) =>
  datavalue.map((item: any) => {
    const newObj = { ...item };

    for (const key in newObj) {
      if (!Object.prototype.hasOwnProperty.call(newObj, key)) continue;

      const value = newObj[key];

      if (value !== null && typeof value === 'object' && value?.c) {
        newObj[key] = value.c[0];
      } else if (value === null) {
        newObj[key] = null;
      }
    }

    return newObj;
  });

const handleDuplicate = (quarterColumn: any, newFormData: { cols: any[] }) =>
  newFormData?.cols.some(
    (col: any) =>
      (typeof col === 'string' && col === quarterColumn) ||
      (typeof col === 'object' &&
        col?.column_name === quarterColumn?.column_name) ||
      (typeof quarterColumn === 'string' && col === quarterColumn), // if quarterColumn is string
  );

export {
  processItems,
  getLatestQuarter,
  getManageQuarters,
  getCalculatedMetrics,
  transformApiData,
  handleDuplicate,
};
