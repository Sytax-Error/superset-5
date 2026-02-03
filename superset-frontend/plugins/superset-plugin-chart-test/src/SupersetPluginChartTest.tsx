/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */
import React, { useEffect, createRef, useMemo, useState, useRef } from 'react';
import { styled } from '@superset-ui/core';
import {
  SupersetPluginChartTestProps,
  SupersetPluginChartTestStylesProps,
} from './types';

import { quarterAndYear } from '../../helpingMethoads/methods';
import { getChartDataRequest } from '../../../src/components/Chart/chartAction';

const Styles = styled.div<SupersetPluginChartTestStylesProps>`
  background-color: ${({ theme }) => theme.colors.secondary.light2};
  padding: ${({ theme }) => theme.gridUnit * 4}px;
  border-radius: ${({ theme }) => theme.gridUnit * 2}px;
  height: ${({ height }) => height}px;
  width: ${({ width }) => width}px;
  display: flex;
  flex-direction: column;
  h3 {
    /* You can use your props to control CSS! */
    margin-top: 0;
    margin-bottom: ${({ theme }) => theme.gridUnit * 3}px;
    font-size: ${({ theme, headerFontSize }) =>
      theme.typography.sizes[headerFontSize]}px;
    font-weight: ${({ theme, boldText }) =>
      theme.typography.weights[boldText ? 'bold' : 'normal']};
  }

  pre {
    height: ${({ theme, headerFontSize, height }) =>
      height - theme.gridUnit * 12 - theme.typography.sizes[headerFontSize]}px;
  }
`;

export default function SupersetPluginChartTest(
  props: SupersetPluginChartTestProps,
) {
  // height and width are the height and width of the DOM element as it exists in the dashboard.
  // There is also a `data` prop, which is, of course, your DATA 🎉
  const { data, height, width, rawFormData } = props;

  const rootElem = createRef<HTMLDivElement>();
  const [columnValue, setColumnValue] = useState([rawFormData.cols[0]]);
  const [selectedItems, setSelectedItems] = useState<any>([]);
  const [dataValue, setDataValue] = useState<any>([]);

  // Calculation start from here
  const columnsValue = rawFormData?.cols.filter(
    (item: any) => !quarterAndYear.includes(item),
  );

  useEffect(() => {
    setDataValue(data);
  }, [data]);

  const getDrillFormData = (
    formData: any,
    clickedValue: string,
    newArr: any,
    key: string,
  ) => ({
    ...formData,
    groupby: newArr, // full cols
    adhoc_filters: [
      {
        clause: 'WHERE',
        subject: key,
        operator: '==',
        comparator: clickedValue,
        expressionType: 'SIMPLE',
      },
    ],
  });

  const dimensionKey = useMemo(
    () => columnValue[columnValue.length - 1],
    [columnValue],
  );
  const drillCache = useRef<Record<string, any[]>>({});

  const onBarClick = (value: string, newArr: any, key: string) => {
    if (drillCache.current[value]) {
      setDataValue(drillCache.current[value]);
      return;
    }

    const drillFormData = getDrillFormData(rawFormData, value, newArr, key);

    getChartDataRequest({ rawFormData: drillFormData }).then(({ json }) => {
      drillCache.current[value] = json.result[0].data;

      setDataValue(json.result[0].data);
    });
  };

  const elementClicked = (key: any, value: any) => {
    const a = rawFormData?.cols?.includes(key);
    const b = selectedItems?.length;

    const c = columnsValue?.length - 1;
    if (a && c !== b) {
      const atLevel = columnsValue.indexOf(key);

      const newArr = columnsValue.slice(0, atLevel + 2);

      setColumnValue(newArr);

      if (atLevel < columnsValue.length - 1) {
        const newItem: any = { value, key };

        const a = [...selectedItems, newItem];

        // Use reduce to consolidate unique entries
        const result = a.reduce((acc, curr) => {
          if (
            !acc.some(
              (item: any) =>
                item.value.trim() === curr.value.trim() &&
                item.key === curr.key,
            )
          ) {
            acc.push(curr);
          }
          return acc;
        }, []);

        onBarClick(value, newArr, key);
        setSelectedItems(result);
      }
    }
  };

  return (
    <Styles
      ref={rootElem}
      boldText={props.boldText}
      headerFontSize={props.headerFontSize}
      height={height}
      width={width}
    >
      <h3>{props.headerText}</h3>
      {dataValue?.map((item, i) => (
        <div key={i} style={{ backgroundColor: 'red', marginBottom: 4 }}>
          <text
            onClick={() => elementClicked(dimensionKey, item[dimensionKey])}
          >
            {item[dimensionKey]}
          </text>
        </div>
      ))}
    </Styles>
  );
}
