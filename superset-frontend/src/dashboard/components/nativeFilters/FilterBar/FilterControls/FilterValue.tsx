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
import {
  FC,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import {
  ChartDataResponseResult,
  Behavior,
  DataMask,
  isFeatureEnabled,
  FeatureFlag,
  getChartMetadataRegistry,
  JsonObject,
  QueryFormData,
  styled,
  SuperChart,
  t,
  ClientErrorObject,
  getClientErrorObject,
  css,
} from '@superset-ui/core';
import { useDispatch, useSelector } from 'react-redux';
import { isEqual, isEqualWith } from 'lodash';
import { getChartDataRequest } from 'src/components/Chart/chartAction';
import Loading from 'src/components/Loading';
import ErrorMessageWithStackTrace from 'src/components/ErrorMessage/ErrorMessageWithStackTrace';
import { waitForAsyncData } from 'src/middleware/asyncEvent';
import { FilterBarOrientation, RootState } from 'src/dashboard/types';
import {
  onFiltersRefreshSuccess,
  setDirectPathToChild,
} from 'src/dashboard/actions/dashboardState';
import { FAST_DEBOUNCE } from 'src/constants';
import ErrorAlert from 'src/components/ErrorMessage/ErrorAlert';
import { dispatchHoverAction, dispatchFocusAction } from './utils';
import { FilterControlProps } from './types';
import { getFormData } from '../../utils';
import { useFilterDependencies } from './state';
import { useFilterOutlined } from '../useFilterOutlined';
import { useAtomValue, useSetAtom } from 'jotai';
import { dashboardFilterSelected, onSelectionIsActiv } from 'src/views/atoms';
import { updateDataMask } from 'src/dataMask/actions';
import { filtersQuarterSorting } from 'plugins/helpingMethoads/methods';
import { Input } from 'src/components/Input';
import { useToasts } from 'src/components/MessageToasts/withToasts';

// Overrides superset-ui height with min-height
const StyledDiv = styled.div`
  & > div {
    height: auto !important;
    min-height: auto !important;
  }
`;

const FilterCardStyle = styled.div<FilterCardStyleProps>`
  display: ${({ Display }: any) => Display};
`;
export interface FilterCardStyleProps {
  Display: any;
}

const queriesDataPlaceholder = [{ data: [{}] }];
const behaviors = [Behavior.NativeFilter];

const useShouldFilterRefresh = () => {
  const isDashboardRefreshing = useSelector<RootState, boolean>(
    state => state.dashboardState.isRefreshing,
  );
  const isFilterRefreshing = useSelector<RootState, boolean>(
    state => state.dashboardState.isFiltersRefreshing,
  );

  // trigger filter requests only after charts requests were triggered
  return !isDashboardRefreshing && isFilterRefreshing;
};

const FilterValue: FC<FilterControlProps> = ({
  dataMaskSelected,
  filter,
  onFilterSelectionChange,
  inView = true,
  showOverflow,
  parentRef,
  setFilterActive,
  orientation = FilterBarOrientation.Horizontal,
  overflow = true,
  validateStatus,
}) => {
  const { id, targets, filterType, adhoc_filters, time_range } = filter;
  const onSelection = useAtomValue(onSelectionIsActiv);
  const metadata = getChartMetadataRegistry().get(filterType);
  const dependencies = useFilterDependencies(id, dataMaskSelected);
  const shouldRefresh = useShouldFilterRefresh();
  const [state, setState] = useState<ChartDataResponseResult[]>([]);
  const dashboardId = useSelector<RootState, number>(
    state => state.dashboardInfo.id,
  );
  const [stateDataCopy, setStateDataCopy] = useState<ChartDataResponseResult[]>(
    [],
  );
  const [error, setError] = useState<ClientErrorObject>();
  const [formData, setFormData] = useState<Partial<QueryFormData>>({
    inView: false,
  });
  const [ownState, setOwnState] = useState<JsonObject>({});
  const [inViewFirstTime, setInViewFirstTime] = useState(inView);
  const inputRef = useRef<HTMLInputElement>(null);
  const [target] = targets;
  const {
    datasetId,
    column = {},
  }: Partial<{ datasetId: number; column: { name?: string } }> = target;
  const { name: groupby } = column;
  const hasDataSource = !!datasetId;
  const [isLoading, setIsLoading] = useState<boolean>(hasDataSource);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const dispatch = useDispatch();

  const { outlinedFilterId, lastUpdated } = useFilterOutlined();

  // Nicsi code
  const { addWarningToast } = useToasts();
  const [dataLength, setDataLength] = useState<any>(0);
  const [userInput, setUserInput] = useState<any>();
  const [isSortEnable, setIsSortEnable] = useState('relative');
  //

  const handleFilterLoadFinish = useCallback(() => {
    setIsRefreshing(false);
    setIsLoading(false);
    if (shouldRefresh) {
      dispatch(onFiltersRefreshSuccess());
    }
  }, [dispatch, shouldRefresh]);

  useEffect(() => {
    if (!inViewFirstTime && inView) {
      setInViewFirstTime(true);
    }
  }, [inView, inViewFirstTime, setInViewFirstTime]);

  useEffect(() => {
    if (!inViewFirstTime) {
      return;
    }
    const newFormData = getFormData({
      ...filter,
      datasetId,
      dependencies,
      groupby,
      adhoc_filters,
      time_range,
      dashboardId,
    });
    const filterOwnState = filter.dataMask?.ownState || {};
    // TODO: We should try to improve our useEffect hooks to depend more on
    // granular information instead of big objects that require deep comparison.
    const customizer = (
      objValue: Partial<QueryFormData>,
      othValue: Partial<QueryFormData>,
      key: string,
    ) => (key === 'url_params' ? true : undefined);
    if (
      !isRefreshing &&
      (!isEqualWith(formData, newFormData, customizer) ||
        !isEqual(ownState, filterOwnState) ||
        shouldRefresh)
    ) {
      setFormData(newFormData);
      setOwnState(filterOwnState);
      if (!hasDataSource) {
        return;
      }
      setIsRefreshing(true);
      getChartDataRequest({
        formData: newFormData,
        force: shouldRefresh,
        ownState: filterOwnState,
      })
        .then(({ response, json }) => {
          if (isFeatureEnabled(FeatureFlag.GlobalAsyncQueries)) {
            // deal with getChartDataRequest transforming the response data
            const result = 'result' in json ? json.result[0] : json;
            if (response.status === 200) {
              setState([result]);
              handleFilterLoadFinish();
            } else if (response.status === 202) {
              waitForAsyncData(result)
                .then((asyncResult: ChartDataResponseResult[]) => {
                  setState(asyncResult);
                  handleFilterLoadFinish();
                })
                .catch((error: Response) => {
                  getClientErrorObject(error).then(clientErrorObject => {
                    setError(clientErrorObject);
                    handleFilterLoadFinish();
                  });
                });
            } else {
              throw new Error(
                `Received unexpected response status (${response.status}) while fetching chart data`,
              );
            }
          } else {
            setState(json.result);
            setStateDataCopy(json.result);
            setDataLength(json.result[0]?.data.length);
            setError(undefined);
            handleFilterLoadFinish();
          }
        })
        .catch((error: Response) => {
          getClientErrorObject(error).then(clientErrorObject => {
            setError(clientErrorObject);
            handleFilterLoadFinish();
          });
        });
    }
  }, [
    inViewFirstTime,
    dependencies,
    datasetId,
    groupby,
    handleFilterLoadFinish,
    JSON.stringify(filter),
    hasDataSource,
    isRefreshing,
    shouldRefresh,
  ]);

  useEffect(() => {
    if (outlinedFilterId && outlinedFilterId === filter.id) {
      setTimeout(
        () => {
          inputRef?.current?.focus();
        },
        overflow ? FAST_DEBOUNCE : 0,
      );
    }
  }, [inputRef, outlinedFilterId, lastUpdated, filter.id, overflow]);

  const setDataMask = useCallback(
    (dataMask: DataMask) => onFilterSelectionChange(filter, dataMask),
    [filter, onFilterSelectionChange],
  );

  const setFocusedFilter = useCallback(() => {
    // don't highlight charts in scope if filter was focused programmatically
    if (outlinedFilterId !== id) {
      dispatchFocusAction(dispatch, id);
    }
  }, [dispatch, id, outlinedFilterId]);

  const unsetFocusedFilter = useCallback(() => {
    dispatchFocusAction(dispatch);
    if (outlinedFilterId === id) {
      dispatch(setDirectPathToChild([]));
    }
  }, [dispatch, id, outlinedFilterId]);

  const setHoveredFilter = useCallback(
    () => dispatchHoverAction(dispatch, id),
    [dispatch, id],
  );
  const unsetHoveredFilter = useCallback(
    () => dispatchHoverAction(dispatch),
    [dispatch],
  );

  const hooks = useMemo(
    () => ({
      setDataMask,
      setHoveredFilter,
      unsetHoveredFilter,
      setFocusedFilter,
      unsetFocusedFilter,
      setFilterActive,
    }),
    [
      setDataMask,
      setFilterActive,
      setHoveredFilter,
      unsetHoveredFilter,
      setFocusedFilter,
      unsetFocusedFilter,
    ],
  );

  const filterState = useMemo(
    () => ({
      ...filter.dataMask?.filterState,
      validateStatus,
    }),
    [filter.dataMask?.filterState, validateStatus],
  );

  const displaySettings = useMemo(
    () => ({
      filterBarOrientation: orientation,
      isOverflowingFilterBar: overflow,
    }),
    [orientation, overflow],
  );

  if (error) {
    return (
      <ErrorMessageWithStackTrace
        error={error.errors?.[0]}
        compact
        fallback={
          <ErrorAlert
            errorType={t('Network error')}
            message={t('Network error while attempting to fetch resource')}
            type="error"
            compact
          />
        }
      />
    );
  }

  // Retrieve the sortAscending value from sessionStorage and convert it back to a boolean nicsi_custom_code
  const isQuarterOnTab = localStorage.getItem('quarterOnTab');
  const setDashboardFilterSelected = useSetAtom(dashboardFilterSelected);

  if (isQuarterOnTab) {
    if (
      isQuarterOnTab &&
      filterState?.value !== null &&
      filterState?.value !== undefined
    ) {
      if (isQuarterOnTab === 'true') {
        setDashboardFilterSelected(true);
      } else {
        setDashboardFilterSelected(false);
      }
    }
    if (!isQuarterOnTab) {
      setDashboardFilterSelected(false);
    }
  }

  if (isQuarterOnTab === 'false' || isQuarterOnTab === null) {
    if (filterState?.value !== null && filterState?.value !== undefined) {
      setDashboardFilterSelected(true);
    } else {
      setDashboardFilterSelected(false);
    }
  }

  // sorting the filter values for quarter years
  const isQuarterSelected = state[0]?.colnames[0]?.includes('quarter');
  if (isQuarterSelected) {
    filtersQuarterSorting(state[0]?.data);
  }
  const [updatedFilterState, setUpdatedFilterState] = useState<any>({
    value: [],
    label: '',
    validateStatus: undefined,
  });

  const handleInputChange = (e: any) => {
    setUserInput(e.target.value);
  };
  const handleStateData = () => {
    if (userInput) {
      if (userInput <= dataLength) {
        const result = state[0]?.data.slice(0, userInput);
        const columnsName = state[0]?.colnames[0];
        const result1 = {
          value: result.map(item => item[columnsName]),
          label: result.map(item => item[columnsName]).join(', '),
          validateStatus: undefined,
        };
        setUpdatedFilterState(result1);
        setState(prevData =>
          prevData.map(item => ({
            ...item,
            data: result,
          })),
        );
      } else {
        addWarningToast(t(`you have only  ${dataLength} results.`));
        setUserInput(null);
      }
    } else {
      setState(stateDataCopy);
      setUpdatedFilterState(filterState);
    }
  };

  useEffect(() => {
    if (formData?.sortAscending !== undefined) {
      setIsSortEnable('none');
    } else {
      setUserInput(null);
      setIsSortEnable('relative');
    }
  }, [formData]);

  return (
    <StyledDiv data-test="form-item-value">
      {isLoading ? (
        <Loading position="inline-centered" />
      ) : (
        <>
          {/* // nicsi_custom_code starts taking input from the user nth values they want to see on the chart. */}
          {formData?.sortMetric !== undefined &&
            formData?.sortMetric !== null && (
              <Input
                onChange={e => handleInputChange(e)}
                onBlur={handleStateData}
                placeholder={t('Enter nth no.')}
                value={userInput}
                allowClear
                css={css`
                  width: auto;
                  max-width: 100%;
                  box-shadow: none;
                  margin-bottom: 4px;
                `}
              />
            )}
          {/* // nicsi_custom_code ends */}
          <FilterCardStyle Display={isSortEnable}>
            <SuperChart
              height="auto"
              width="100%"
              showOverflow={showOverflow}
              formData={formData}
              displaySettings={displaySettings}
              parentRef={parentRef}
              inputRef={inputRef}
              // For charts that don't have datasource we need workaround for empty placeholder
              queriesData={hasDataSource ? state : queriesDataPlaceholder}
              chartType={filterType}
              behaviors={behaviors}
              filterState={updatedFilterState}
              ownState={filter.dataMask?.ownState}
              enableNoResults={metadata?.enableNoResults}
              isRefreshing={isRefreshing}
              hooks={hooks}
            />
          </FilterCardStyle>
        </>
      )}
    </StyledDiv>
  );
};
export default memo(FilterValue);
