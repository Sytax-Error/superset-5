/* eslint-disable react-hooks/rules-of-hooks */
import { useEffect, useState } from 'react';
import { convertStringFormate, removeParenthesesFromString } from './methods';

const columnsDropdown = ({
  formData,
  showChartFilter,
  getSelectedColumnValue,
  bgColor,
  textColor,
  fontSize,
}: any) => {
  const [selectedColumn, setSelectedColumn] = useState(formData?.cols[0]);

  const handleSelectedValue = (e: any) => {
    const { value } = e.target;
    setSelectedColumn(value);
  };

  useEffect(() => {
    getSelectedColumnValue(selectedColumn);
  }, [selectedColumn]);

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
              // border: 'none',
              width: '90%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              border: 'solid 1px #c1c1c1',
              fontSize,
              backgroundColor: bgColor,
              color: textColor,
            }}
            value={selectedColumn}
          >
            {formData?.cols?.map((item: any, i: any) => {
              // if (item?.column?.column_name !== undefined) {
              const a = removeParenthesesFromString(item);
              const cleanedString = convertStringFormate(a);
              // const cleanedString = item?.column?.column_name.replace(
              //   /_/g,
              //   '',
              // );
              // console.log('cleanedString', cleanedString);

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
              // }
            })}
          </select>
        </div>
      ) : null}
    </>
  );
};

export default columnsDropdown;
