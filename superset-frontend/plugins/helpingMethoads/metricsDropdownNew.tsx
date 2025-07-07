import React, { useEffect, useState } from 'react';
import { convertStringFormate, removeParenthesesFromString } from './methods';

const metricsDropdown = ({
  formData,
  showChartFilter,
  getSelectedMatricValue,
  bgColor,
  textColor,
  fontSize,
  selectedMetricValue,
}: any) => {
  console.log('forma data value:', formData);

  const defaultValue = 'All Indicators';
  const [selectedMatric, setSelectedMatric] = useState(selectedMetricValue);

  const handleSelectedValue = (e: any) => {
    const value = e.target.value;
    setSelectedMatric(value);
  };

  useEffect(() => {
    getSelectedMatricValue(selectedMatric);
  }, [selectedMatric]);

  return (
    <>
      {showChartFilter !== undefined && showChartFilter ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            // flexDirection: 'column',
            position: 'relative',
            // marginLeft: '6px',
            // maxWidth: '30%',
            marginBottom: '6px',
          }}
        >
          <select
            className="form-select"
            onChange={e => handleSelectedValue(e)}
            style={{
              padding: '3px 3px',
              borderRadius: '6px',
              marginLeft: '10px',
              outline: 'none',
              border: 'solid 1px #c1c1c1',
              width: '90%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontSize: fontSize,
              backgroundColor: bgColor,
              color: textColor,
            }}
            value={selectedMatric}
          >
            {formData?.metrics?.map((item: any, i: any) => {
              if (item?.column?.column_name !== undefined) {
                const abc = removeParenthesesFromString(
                  item?.column?.column_name,
                );
                const cleanedString = convertStringFormate(abc);
                // const cleanedString = item?.column?.column_name.replace(
                //   /_/g,
                //   '',
                // );
                // console.log('cleanedString', cleanedString);

                return (
                  <option
                    key={i}
                    value={item.label}
                    style={{
                      whiteSpace: 'nowrap',
                      width: '100% border-bottom: 1px #ccc solid',
                    }}
                  >
                    {cleanedString}
                  </option>
                );
              } else {
                const cleanedString = convertStringFormate(item);

                return (
                  <option
                    key={i}
                    value={item}
                    style={{
                      whiteSpace: 'nowrap',
                      width: '100% border-bottom: 1px #ccc solid',
                    }}
                  >
                    {cleanedString}
                  </option>
                );
              }
            })}
            <option
              style={{
                whiteSpace: 'nowrap',
                width: '100% border-bottom: 1px #ccc solid',
              }}
            >
              {defaultValue}
            </option>
          </select>
        </div>
      ) : null}
    </>
  );
};

export default metricsDropdown;
