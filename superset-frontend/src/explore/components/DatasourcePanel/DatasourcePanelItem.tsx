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
import { CSSProperties, FC } from 'react';

import { css, Metric, styled, t, useTheme } from '@superset-ui/core';

import Icons from 'src/components/Icons';
import DatasourcePanelDragOption from './DatasourcePanelDragOption';
import { DndItemType } from '../DndItemType';
import { DndItemValue } from './types';

export type DataSourcePanelColumn = {
  is_dttm?: boolean | null;
  description?: string | null;
  expression?: string | null;
  is_certified?: number | null;
  column_name?: string | null;
  name?: string | null;
  type?: string;
};

type Props = {
  index: number;
  style: CSSProperties;
  data: {
    metricSlice: Metric[];
    columnSlice: DataSourcePanelColumn[];
    totalMetrics: number;
    totalColumns: number;
    width: number;
    showAllMetrics: boolean;
    onShowAllMetricsChange: (showAll: boolean) => void;
    showAllColumns: boolean;
    onShowAllColumnsChange: (showAll: boolean) => void;
    collapseMetrics: boolean;
    onCollapseMetricsChange: (collapse: boolean) => void;
    collapseColumns: boolean;
    onCollapseColumnsChange: (collapse: boolean) => void;
    hiddenMetricCount: number;
    hiddenColumnCount: number;
    newMetricSlice: DataSourcePanelColumn[];
    totalNewMetrics: number;
    collapseNewMetrics: boolean;
    onCollapseNewMetricsChange: (collapse: boolean) => void;
    showAllNewMetrics: boolean;
    onShowAllNewMetricsChange: (showAll: boolean) => void;
  };
};

export const DEFAULT_MAX_COLUMNS_LENGTH = 50;
export const DEFAULT_MAX_METRICS_LENGTH = 50;
export const ITEM_HEIGHT = 30;

const Button = styled.button`
  background: none;
  border: none;
  text-decoration: underline;
  color: ${({ theme }) => theme.colors.primary.dark1};
`;

const ButtonContainer = styled.div`
  text-align: center;
  padding-top: 2px;
`;

const LabelWrapper = styled.div`
  ${({ theme }) => css`
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: ${theme.typography.sizes.s}px;
    background-color: ${theme.colors.grayscale.light4};
    margin: ${theme.gridUnit * 2}px 0;
    border-radius: 4px;
    padding: 0 ${theme.gridUnit}px;

    &:first-of-type {
      margin-top: 0;
    }
    &:last-of-type {
      margin-bottom: 0;
    }

    padding: 0;
    cursor: pointer;
    &:hover {
      background-color: ${theme.colors.grayscale.light3};
    }

    & > span {
      white-space: nowrap;
    }

    .option-label {
      display: inline;
    }

    .metric-option {
      & > svg {
        min-width: ${theme.gridUnit * 4}px;
      }
      & > .option-label {
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  `}
`;

const SectionHeaderButton = styled.button`
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: none;
  background: transparent;
  width: 100%;
  padding-inline: 0px;
`;

const SectionHeader = styled.span`
  ${({ theme }) => `
    font-size: ${theme.typography.sizes.m}px;
    line-height: 1.3;
  `}
`;

const Box = styled.div`
  ${({ theme }) => `
    border: 1px ${theme.colors.grayscale.light4} solid;
    border-radius: ${theme.gridUnit}px;
    font-size: ${theme.typography.sizes.s}px;
    padding: ${theme.gridUnit}px;
    color: ${theme.colors.grayscale.light1};
    text-overflow: ellipsis;
    white-space: nowrap;
    overflow: hidden;
  `}
`;

const DatasourcePanelItem: FC<Props> = ({ index, style, data }) => {
  const {
    metricSlice: _metricSlice,
    columnSlice,
    newMetricSlice,
    totalMetrics,
    totalColumns,
    totalNewMetrics,
    width,
    showAllMetrics,
    onShowAllMetricsChange,
    showAllColumns,
    onShowAllColumnsChange,
    showAllNewMetrics,
    onShowAllNewMetricsChange,
    collapseMetrics,
    onCollapseMetricsChange,
    collapseColumns,
    onCollapseColumnsChange,
    collapseNewMetrics,
    onCollapseNewMetricsChange,
    hiddenMetricCount,
    hiddenColumnCount,
  } = data;

  const metricSlice = collapseMetrics ? [] : _metricSlice;

  const metricCount = collapseMetrics ? 0 : metricSlice.length;
  const columnCount = collapseColumns ? 0 : columnSlice.length;
  const newMetricCount = collapseNewMetrics ? 0 : newMetricSlice.length;

  // header + subtitle line indices
  const headerLines = [0, metricCount + 2, metricCount + columnCount + 4];
  const subtitleLines = [1, metricCount + 3, metricCount + columnCount + 5];
  const bottomLines = [
    metricCount + 2,
    metricCount + columnCount + 4,
    metricCount + columnCount + newMetricCount + 6,
  ];

  // Determine current section based on index
  let currentSection = '';
  let headerLine = 0;
  let subtitleLine = 0;
  let bottomLine = 0;

  if (index < headerLines[1]) {
    currentSection = 'metric';
    headerLine = headerLines[0];
    subtitleLine = subtitleLines[0];
    bottomLine = bottomLines[0];
  } else if (index < headerLines[2]) {
    currentSection = 'column';
    headerLine = headerLines[1];
    subtitleLine = subtitleLines[1];
    bottomLine = bottomLines[1];
  } else {
    currentSection = 'newMetric';
    headerLine = headerLines[2];
    subtitleLine = subtitleLines[2];
    bottomLine = bottomLines[2];
  }

  const items =
    currentSection === 'metric'
      ? metricSlice
      : currentSection === 'column'
        ? columnSlice
        : newMetricSlice;

  const totalItems =
    currentSection === 'metric'
      ? totalMetrics
      : currentSection === 'column'
        ? totalColumns
        : totalNewMetrics;

  const collapsed =
    currentSection === 'metric'
      ? collapseMetrics
      : currentSection === 'column'
        ? collapseColumns
        : collapseNewMetrics;

  const showAll =
    currentSection === 'metric'
      ? showAllMetrics
      : currentSection === 'column'
        ? showAllColumns
        : showAllNewMetrics;

  const setShowAll =
    currentSection === 'metric'
      ? onShowAllMetricsChange
      : currentSection === 'column'
        ? onShowAllColumnsChange
        : onShowAllNewMetricsChange;

  const hiddenCount =
    currentSection === 'metric'
      ? hiddenMetricCount
      : currentSection === 'column'
        ? hiddenColumnCount
        : 0; // For newMetric

  const theme = useTheme();

  return (
    <div
      style={style}
      css={css`
        padding: 0 ${theme.gridUnit * 4}px;
      `}
    >
      {index === headerLines[0] && (
        <div
          style={{
            backgroundColor: '#ecf4fa',
            padding: '2px 6px',
            marginTop: `${theme.gridUnit * 4}px`,
          }}
        >
          <SectionHeaderButton
            onClick={() => onCollapseMetricsChange(!collapseMetrics)}
          >
            <SectionHeader>{t('Metrics')}</SectionHeader>
            {collapseMetrics ? (
              <Icons.DownOutlined iconSize="s" />
            ) : (
              <Icons.UpOutlined iconSize="s" />
            )}
          </SectionHeaderButton>
        </div>
      )}
      {index === headerLines[1] && (
        <div
          style={{
            backgroundColor: '#ecf4fa',
            padding: '2px 6px',
            marginTop: `${theme.gridUnit * 4}px`,
          }}
        >
          <SectionHeaderButton
            onClick={() => onCollapseColumnsChange(!collapseColumns)}
          >
            <SectionHeader>{t('Columns')}</SectionHeader>
            {collapseColumns ? (
              <Icons.DownOutlined iconSize="s" />
            ) : (
              <Icons.UpOutlined iconSize="s" />
            )}
          </SectionHeaderButton>
        </div>
      )}
      {index === headerLines[2] && (
        <div
          style={{
            backgroundColor: '#ecf4fa',
            padding: '2px 6px',
            marginTop: `${theme.gridUnit * 4}px`,
          }}
        >
          <SectionHeaderButton
            onClick={() => onCollapseNewMetricsChange(!collapseNewMetrics)}
          >
            <SectionHeader>{t('New Metrics')}</SectionHeader>
            {collapseNewMetrics ? (
              <Icons.DownOutlined iconSize="s" />
            ) : (
              <Icons.UpOutlined iconSize="s" />
            )}
          </SectionHeaderButton>
        </div>
      )}

      {/* Subtitle line: show item count and hidden count */}
      {index === subtitleLine && !collapsed && (
        <div
          css={css`
            display: flex;
            gap: ${theme.gridUnit * 2}px;
            justify-content: space-between;
            align-items: baseline;
            margin-top: ${theme.gridUnit * 3}px;
            background-color: #ecf4fa;
            padding: 2px 6px;
          `}
        >
          <div
            className="field-length"
            css={css`
              flex-shrink: 0;
              color: red;
              font-size: ${theme.typography.sizes.xs}px !important;
            `}
          >
            {t(`Showing %s of %s`, items?.length ?? 0, totalItems)}
          </div>
          {hiddenCount > 0 && (
            <Box>{t(`%s ineligible item(s) are hidden`, hiddenCount)}</Box>
          )}
        </div>
      )}

      {/* List item rendering */}
      {index > subtitleLine && index < bottomLine && (
        <div
          style={{
            backgroundColor: '#ecf4fa',
            padding: '2px 6px',
          }}
        >
          <LabelWrapper
            key={
              ((currentSection === 'metric'
                ? metricSlice[index - subtitleLine - 1]?.metric_name
                : columnSlice[index - subtitleLine - 1]?.column_name) ??
                'newMetric') + String(width)
            }
            className="column"
          >
            <DatasourcePanelDragOption
              value={
                currentSection === 'metric'
                  ? metricSlice[index - subtitleLine - 1]
                  : currentSection === 'column'
                    ? (columnSlice[index - subtitleLine - 1] as DndItemValue)
                    : (newMetricSlice[index - subtitleLine - 1] as DndItemValue)
              }
              type={
                currentSection === 'metric'
                  ? DndItemType.Metric
                  : DndItemType.Column
              }
            />
          </LabelWrapper>
        </div>
      )}

      {/* Show All / Show Less Button */}
      {index === bottomLine &&
        !collapsed &&
        totalItems > DEFAULT_MAX_METRICS_LENGTH && (
          <>
            <ButtonContainer>
              <Button onClick={() => setShowAll(!showAll)}>
                {showAll ? t('Show less...') : t('Show all...')}
              </Button>
            </ButtonContainer>
          </>
        )}
    </div>
  );
};

export default DatasourcePanelItem;
