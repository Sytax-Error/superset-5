/* eslint-disable no-param-reassign */
/* eslint-disable array-callback-return */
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
import { memo } from 'react';
import cx from 'classnames';
import { TableInstance } from 'react-table';
import { styled } from '@superset-ui/core';
import Icons from 'src/components/Icons';

interface TableCollectionProps {
  getTableProps: (userProps?: any) => any;
  getTableBodyProps: (userProps?: any) => any;
  prepareRow: TableInstance['prepareRow'];
  headerGroups: TableInstance['headerGroups'];
  rows: TableInstance['rows'];
  columns: TableInstance['column'][];
  loading: boolean;
  highlightRowId?: number;
  columnsForWrapText?: string[];
  data?: any;
  apiId?: any;
  handleId?: any;
}

export const Table = styled.table`
  ${({ theme }) => `
    background-color: transprent;
    border-collapse: separate;
    border-radius: ${theme.borderRadius}px;

    thead > tr > th {
      border: 0;
    }

    tbody {
      tr:first-of-type > td {
        border-top: 0;
      }
    }
    th {
      background: transprent;
      position: sticky;
      top: 0;

      &:first-of-type {
        padding-left: ${theme.gridUnit * 4}px;
      }

      &.xs {
        min-width: 25px;
      }
      &.sm {
        min-width: 50px;
      }
      &.md {
        min-width: 75px;
      }
      &.lg {
        min-width: 100px;
      }
      &.xl {
        min-width: 150px;
      }
      &.xxl {
        min-width: 200px;
      }

      span {
        white-space: nowrap;
        display: flex;
        align-items: center;
        line-height: 2;
      }

      svg {
        display: inline-block;
        position: relative;
      }
    }

    td {
      &.xs {
        width: 25px;
      }
      &.sm {
        width: 50px;
      }
      &.md {
        width: 75px;
      }
      &.lg {
        width: 100px;
      }
      &.xl {
        width: 150px;
      }
      &.xxl {
        width: 200px;
      }
    }

    .table-cell-loader {
      position: relative;

      .loading-bar {
        background-color: ${theme.colors.secondary.light4};
        border-radius: 7px;

        span {
        color:#043b8a
          visibility: hidden;
        }
      }

      .empty-loading-bar {
        display: inline-block;
        width: 100%;
        height: 1.2em;
      }
    }

    .actions {
      white-space: nowrap;
      min-width: 100px;

      svg,
      i {
        margin-right: 8px;

        &:hover {
          path {
            fill: ${theme.colors.primary.base};
          }
        }
      }
    }

    .table-row {
      .actions {
        opacity: 0;
        font-size: ${theme.typography.sizes.xl}px;
        display: flex;
      }

      &:hover {
        background-color: ${theme.colors.primary.light4};

        .actions {
          opacity: 1;
          transition: opacity ease-in ${theme.transitionTiming}s;
        }
      }
    }

    .table-row-selected {
        background-color: ${theme.colors.primary.light3};

      &:hover {
        background-color: ${theme.colors.primary.light4};
      }
    }

    .table-cell {
      font-feature-settings: 'tnum' 1;
      text-overflow: ellipsis;
      overflow: hidden;
      max-width: 320px;
      line-height: 1;
      vertical-align: middle;
      &:first-of-type {
        padding-left: ${theme.gridUnit * 4}px;
      }
      &__wrap {
        white-space: normal;
      }
      &__nowrap {
        white-space: nowrap;
      }
    }

    @keyframes loading-shimmer {
      40% {
        background-position: 100% 0;
      }

      100% {
        background-position: 100% 0;
      }
    }
  `}
`;

Table.displayName = 'table';

export default memo(
  ({
    getTableProps,
    getTableBodyProps,
    prepareRow,
    headerGroups,
    columns,
    rows,
    loading,
    highlightRowId,
    columnsForWrapText,
  }: TableCollectionProps) => (
    <Table
      {...getTableProps()}
      className="table table-hover"
      data-test="listview-table"
    >
      <thead>
        {headerGroups.map(headerGroup => {
          const url = window.location.href;
          let isDashboardListPage = false;
          isDashboardListPage = url.includes('dashboard/list/');
          return (
            <tr {...headerGroup.getHeaderGroupProps()}>
              {isDashboardListPage ? (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    marginTop: 13,
                  }}
                >
                  <text
                    style={{
                      color: '#333333',
                      fontSize: 14,
                      fontWeight: 'bold',
                    }}
                  >
                    Indicator
                  </text>
                </div>
              ) : null}
              {headerGroup.headers.map(column => {
                let sortIcon = <Icons.Sort />;
                if (column.isSorted && column.isSortedDesc) {
                  sortIcon = <Icons.SortDesc />;
                } else if (column.isSorted && !column.isSortedDesc) {
                  sortIcon = <Icons.SortAsc />;
                }
                return column.hidden ? null : (
                  <th
                    {...column.getHeaderProps(
                      column.canSort ? column.getSortByToggleProps() : {},
                    )}
                    data-test="sort-header"
                    className={cx({
                      [column.size || '']: column.size,
                    })}
                  >
                    <span>
                      {column.render('Header')}
                      {column.canSort && sortIcon}
                    </span>
                  </th>
                );
              })}
            </tr>
          );
        })}
      </thead>
      <tbody {...getTableBodyProps()}>
        {loading &&
          rows.length === 0 &&
          [...new Array(12)].map((_, i) => (
            <tr key={i}>
              {columns.map((column, i2) => {
                if (column.hidden) return null;
                return (
                  <>
                    <td
                      key={i2}
                      className={cx('table-cell', {
                        'table-cell-loader': loading,
                      })}
                    >
                      <span
                        className="loading-bar empty-loading-bar"
                        role="progressbar"
                        aria-label="loading"
                      />
                    </td>
                  </>
                );
              })}
            </tr>
          ))}
        {rows.length > 0 &&
          rows.map((row, i) => {
            prepareRow(row);
            // @ts-ignore
            const rowId = row?.original?.id;
            const url = window.location.href;
            let isDashboardListPage = false;
            isDashboardListPage = url.includes('dashboard/list/');
            const xyz = row?.cells?.filter((cell: any) => {
              if (cell.column.Header === 'Name') {
                const originalString = cell.value;
                const lowerString = originalString?.toLowerCase();
                const searchString = 'api';
                const c = lowerString?.includes(searchString);
                return c;
              }
              return false;
            });

            return (
              <tr
                data-test="table-row"
                {...row.getRowProps()}
                className={cx('table-row', {
                  'table-row-selected':
                    row.isSelected ||
                    (typeof rowId !== 'undefined' && rowId === highlightRowId),
                })}
                key={i}
              >
                {isDashboardListPage ? (
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      alignItems: 'center',
                      padding: '12px 0px',
                      cursor: 'default',
                    }}
                  >
                    <div
                      style={{
                        width: '44px',
                        backgroundColor: xyz?.length
                          ? '#008000b0'
                          : '#ffa900ed',
                        padding: '4px 0',
                        justifyContent: 'center',
                        alignItems: 'center',
                        display: 'flex',
                        borderRadius: '4px',
                      }}
                    >
                      <text
                        style={{
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '11px',
                          lineHeight: '15px',
                        }}
                      >
                        {xyz?.length ? 'API' : 'CSV'}
                      </text>
                    </div>
                  </div>
                ) : null}
                {row?.cells?.map((cell: any, i) => {
                  let baseString;
                  let urlValue;
                  if (cell.column.hidden) return null;
                  const columnCellProps = cell.column.cellProps || {};
                  const isWrapText = columnsForWrapText?.includes(
                    cell.column.Header as string,
                  );

                  if (cell.column.Header === 'Name') {
                    const originalString = cell.value;
                    const lowerString = cell.value.toLowerCase();
                    const searchString = 'api';
                    const isDashboardListPage =
                      lowerString.includes(searchString);
                    if (isDashboardListPage) {
                      const index = lowerString.indexOf(searchString);
                      baseString = originalString.slice(0, index);
                      if (cell.row.original.id === rowId) {
                        // cell.row.original.dashboard_title = baseString;
                        urlValue = cell.row.original.url;
                      }
                    }
                  }

                  return (
                    <td
                      data-test="table-row-cell"
                      className={cx(
                        `table-cell table-cell__${
                          isWrapText ? 'wrap' : 'nowrap'
                        }`,
                        {
                          'table-cell-loader': loading,
                          [cell.column.size || '']: cell.column.size,
                        },
                      )}
                      {...cell.getCellProps()}
                      {...columnCellProps}
                      key={i}
                    >
                      <span
                        className={cx({ 'loading-bar': loading })}
                        role={loading ? 'progressbar' : undefined}
                      >
                        {baseString ? (
                          <span data-test="cell-text">
                            <a href={urlValue}>{baseString}</a>
                          </span>
                        ) : (
                          <span data-test="cell-text">
                            {cell.render('Cell')}
                          </span>
                        )}
                      </span>
                    </td>
                  );
                })}
                {/* {row.cells.map(cell => {
                  if (cell.column.hidden) return null;
                  const columnCellProps = cell.column.cellProps || {};
                  const isWrapText = columnsForWrapText?.includes(
                    cell.column.Header as string,
                  );
                  // console.log("cell",cell)
                  return (
                    <td
                      data-test="table-row-cell"
                      className={cx(
                        `table-cell table-cell__${
                          isWrapText ? 'wrap' : 'nowrap'
                        }`,
                        {
                          'table-cell-loader': loading,
                          [cell.column.size || '']: cell.column.size,
                        },
                      )}
                      {...cell.getCellProps()}
                      {...columnCellProps}
                    >
                      <span
                        className={cx({ 'loading-bar': loading })}
                        role={loading ? 'progressbar' : undefined}
                      >
                        <span data-test="cell-text">{cell.render('Cell')}</span>
                      </span>
                    </td>
                  );
                })} */}
              </tr>
            );
          })}
      </tbody>
    </Table>
  ),
);
