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
import { useEffect, useMemo, useState } from 'react';
import {
  isFeatureEnabled,
  FeatureFlag,
  getExtensionsRegistry,
  JsonObject,
  styled,
  t,
} from '@superset-ui/core';
import rison from 'rison';
import Collapse from 'src/components/Collapse';
import { User } from 'src/types/bootstrapTypes';
import { reject } from 'lodash';
import {
  dangerouslyGetItemDoNotUse,
  dangerouslySetItemDoNotUse,
  getItem,
  LocalStorageKeys,
  setItem,
} from 'src/utils/localStorageHelpers';
import ListViewCard from 'src/components/ListViewCard';
import withToasts from 'src/components/MessageToasts/withToasts';
import {
  CardContainer,
  createErrorHandler,
  getRecentActivityObjs,
  getUserOwnedObjects,
  loadingCardCount,
  mq,
} from 'src/views/CRUD/utils';
import { Switch } from 'src/components/Switch';
import getBootstrapData from 'src/utils/getBootstrapData';
import { TableTab } from 'src/views/CRUD/types';
import SubMenu, { SubMenuProps } from 'src/features/home/SubMenu';
import { userHasPermission } from 'src/dashboard/util/permissionUtils';
import { WelcomePageLastTab } from 'src/features/home/types';
import ActivityTable from 'src/features/home/ActivityTable';
import ChartTable from 'src/features/home/ChartTable';
import SavedQueries from 'src/features/home/SavedQueries';
import DashboardTable from 'src/features/home/DashboardTable';

const extensionsRegistry = getExtensionsRegistry();
import TourGuidedashboard from 'src/components/Tour/TourGuidedashboard';

interface WelcomeProps {
  user: User;
  addDangerToast: (arg0: string) => void;
}

export interface ActivityData {
  [TableTab.Created]?: JsonObject[];
  [TableTab.Edited]?: JsonObject[];
  [TableTab.Viewed]?: JsonObject[];
  [TableTab.Other]?: JsonObject[];
}

interface LoadingProps {
  cover?: boolean;
}

const DEFAULT_TAB_ARR = ['1', '2'];

const WelcomeContainer = styled.div`
  //  background-color: rgba(102, 188, 254, 0.1) ;
  // background-color:rgba(216,235,255,255) ;
  // background-image: linear-gradient(to right, #c4ecfe, #9fd3ff);

  // background-color: ${({ theme }) => theme.colors.grayscale.light4};
  .ant-row.menu {
    margin-top: -10px;
    // background-color: ${({ theme }) => theme.colors.grayscale.light4};
    &:after {
      content: '';
      display: block;
      // '7193bd'

      border-bottom: 1px solid #678fb757 !important;
      // margin: 0px ${({ theme }) => theme.gridUnit * 6}px;
      position: relative;
      width: 100%;
      ${mq[1]} {
        // margin-top: 5px;
        // margin: 0px 2px;
      }
    }
    .ant-menu.ant-menu-light.ant-menu-root.ant-menu-horizontal {
      // padding-left: ${({ theme }) => theme.gridUnit * 8}px;
    }
    button {
      padding: 3px 21px;
    }
  }
  // .ant-card-meta-description {
  //   // margin-top: ${({ theme }) => theme.gridUnit}px;
  // }
  // .ant-card.ant-card-bordered {
  //   // border: 1px solid ${({ theme }) => theme.colors.grayscale.light2};
  // }
  // .ant-collapse-item .ant-collapse-content {
  //   // margin-bottom: ${({ theme }) => theme.gridUnit * -6}px;
  // }
  // div.ant-collapse-item:last-child.ant-collapse-item-active
  //   .ant-collapse-header {
  //   padding-bottom: ${({ theme }) => theme.gridUnit * 3}px;
  // }
  // div.ant-collapse-item:last-child .ant-collapse-header {
  //   padding-bottom: ${({ theme }) => theme.gridUnit * 4}px;
  // }
  // .loading-cards {
  //   margin-top: ${({ theme }) => theme.gridUnit * 8}px;
  //   .ant-card-cover > div {
  //     height: 168px;
  //   }
  // }
`;

const WelcomeNav = styled.div`
  ${({ theme }) => `
    .switch {
      display: flex;
      flex-direction: row;
      margin: ${theme.gridUnit * 4}px;
      span {
        display: block;
        margin: ${theme.gridUnit}px;
        line-height: ${theme.gridUnit * 3.5}px;
      }
    }
  `}
`;
const StyledCollapse = styled(Collapse)`
  // .ant-collapse-item:nth-of-type(1) .ant-collapse-header {
  //   display: flex; /* Flexbox for header content alignment */
  //   color: #fff; /* Change arrow color */
  // }

  // .ant-collapse-item:nth-of-type(1) .ant-collapse-arrow svg {
  //   // color: white; /* Change arrow color */
  //   font-size: 18px; /* Adjust arrow size if needed */
  //   position: absolute; /* Position arrow */

  .ant-collapse-item:nth-of-type(1) .ant-collapse-header {
    // color: white; /* Change arrow color */
    display: none; /* Flexbox for header content alignment */
  }
  //       .ant-collapse-item:nth-of-type(0) .ant-collapse-header {
  //   // color: white; /* Change arrow color */
  //   display: none; /* Flexbox for header content alignment */
  // }
  // .ant-collapse-item:nth-of-type(2) .ant-collapse-header {
  //   // color: white; /* Change arrow color */
  //   display: none; /* Flexbox for header content alignment */
  // }
`;

const bootstrapData = getBootstrapData();

export const LoadingCards = ({ cover }: LoadingProps) => (
  <CardContainer showThumbnails={cover} className="loading-cards">
    {[...new Array(loadingCardCount)].map((_, index) => (
      <ListViewCard
        key={index}
        cover={cover ? false : <></>}
        description=""
        loading
      />
    ))}
  </CardContainer>
);

function Welcome({ user, addDangerToast }: WelcomeProps) {
  const canReadSavedQueries = userHasPermission(user, 'SavedQuery', 'can_read');
  const userid = user.userId;
  const id = userid!.toString(); // confident that user is not a guest user
  const params = rison.encode({ page_size: 24, distinct: false });
  const recent = `/api/v1/log/recent_activity/?q=${params}`;
  const [activeChild, setActiveChild] = useState('Loading');
  const userKey = dangerouslyGetItemDoNotUse(id, null);
  let defaultChecked = false;
  const isThumbnailsEnabled = isFeatureEnabled(FeatureFlag.Thumbnails);
  if (isThumbnailsEnabled) {
    defaultChecked =
      userKey?.thumbnails === undefined ? true : userKey?.thumbnails;
  }
  const [checked, setChecked] = useState(defaultChecked);
  const [activityData, setActivityData] = useState<ActivityData | null>(null);
  const [chartData, setChartData] = useState<Array<object> | null>(null);
  const [queryData, setQueryData] = useState<Array<object> | null>(null);
  const [dashboardData, setDashboardData] = useState<Array<object> | null>(
    null,
  );
  const [isFetchingActivityData, setIsFetchingActivityData] = useState(true);

  const collapseState = getItem(LocalStorageKeys.HomepageCollapseState, []);
  const [activeState, setActiveState] = useState<Array<string>>(collapseState);

  const handleCollapse = (state: Array<string>) => {
    setActiveState(state);
    setItem(LocalStorageKeys.HomepageCollapseState, state);
  };

  const SubmenuExtension = extensionsRegistry.get('home.submenu');
  const WelcomeMessageExtension = extensionsRegistry.get('welcome.message');
  const WelcomeTopExtension = extensionsRegistry.get('welcome.banner');
  const WelcomeMainExtension = extensionsRegistry.get(
    'welcome.main.replacement',
  );

  const [otherTabTitle, otherTabFilters] = useMemo(() => {
    const lastTab = bootstrapData.common?.conf
      .WELCOME_PAGE_LAST_TAB as WelcomePageLastTab;
    const [customTitle, customFilter] = Array.isArray(lastTab)
      ? lastTab
      : [undefined, undefined];
    if (customTitle && customFilter) {
      return [t(customTitle), customFilter];
    }
    if (lastTab === 'all') {
      return [t('All'), []];
    }
    return [
      t('Examples'),
      [
        {
          col: 'created_by',
          opr: 'rel_o_m',
          value: 0,
        },
      ],
    ];
  }, []);

  useEffect(() => {
    if (!otherTabFilters || WelcomeMainExtension) {
      return;
    }
    const activeTab = getItem(LocalStorageKeys.HomepageActivityFilter, null);
    setActiveState(collapseState.length > 0 ? collapseState : DEFAULT_TAB_ARR);
    getRecentActivityObjs(user.userId!, recent, addDangerToast, otherTabFilters)
      .then(res => {
        const data: ActivityData | null = {};
        data[TableTab.Other] = res.other;
        if (res.viewed) {
          const filtered = reject(res.viewed, ['item_url', null]).map(r => r);
          data[TableTab.Viewed] = filtered;
          if (!activeTab && data[TableTab.Viewed]) {
            setActiveChild(TableTab.Viewed);
          } else if (!activeTab && !data[TableTab.Viewed]) {
            setActiveChild(TableTab.Created);
          } else setActiveChild(activeTab || TableTab.Created);
        } else if (!activeTab) setActiveChild(TableTab.Created);
        else setActiveChild(activeTab);
        setActivityData(activityData => ({ ...activityData, ...data }));
      })
      .catch(
        createErrorHandler((errMsg: unknown) => {
          setActivityData(activityData => ({
            ...activityData,
            [TableTab.Viewed]: [],
          }));
          addDangerToast(
            t('There was an issue fetching your recent activity: %s', errMsg),
          );
        }),
      );

    // Sets other activity data in parallel with recents api call
    const ownSavedQueryFilters = [
      {
        col: 'created_by',
        opr: 'rel_o_m',
        value: `${id}`,
      },
    ];
    Promise.all([
      getUserOwnedObjects(id, 'dashboard')
        .then(r => {
          setDashboardData(r);
          return Promise.resolve();
        })
        .catch((err: unknown) => {
          setDashboardData([]);
          addDangerToast(
            t('There was an issue fetching your dashboards: %s', err),
          );
          return Promise.resolve();
        }),
      getUserOwnedObjects(id, 'chart')
        .then(r => {
          setChartData(r);
          return Promise.resolve();
        })
        .catch((err: unknown) => {
          setChartData([]);
          addDangerToast(t('There was an issue fetching your chart: %s', err));
          return Promise.resolve();
        }),
      canReadSavedQueries
        ? getUserOwnedObjects(id, 'saved_query', ownSavedQueryFilters)
            .then(r => {
              setQueryData(r);
              return Promise.resolve();
            })
            .catch((err: unknown) => {
              setQueryData([]);
              addDangerToast(
                t('There was an issue fetching your saved queries: %s', err),
              );
              return Promise.resolve();
            })
        : Promise.resolve(),
    ]).then(() => {
      setIsFetchingActivityData(false);
    });
  }, [otherTabFilters]);

  const handleToggle = () => {
    setChecked(!checked);
    dangerouslySetItemDoNotUse(id, { thumbnails: !checked });
  };

  useEffect(() => {
    if (!collapseState && queryData?.length) {
      setActiveState(activeState => [...activeState, '4']);
    }
    setActivityData(activityData => ({
      ...activityData,
      Created: [
        ...(chartData?.slice(0, 3) || []),
        ...(dashboardData?.slice(0, 3) || []),
        ...(queryData?.slice(0, 3) || []),
      ],
    }));
  }, [chartData, queryData, dashboardData]);

  useEffect(() => {
    if (!collapseState && activityData?.[TableTab.Viewed]?.length) {
      setActiveState(activeState => ['1', ...activeState]);
    }
  }, [activityData]);

  const isRecentActivityLoading =
    !activityData?.[TableTab.Other] && !activityData?.[TableTab.Viewed];
    const currentUsername = bootstrapData.user?.username;

  const menuData: SubMenuProps = {
    activeChild: 'Home',
    name: (
      <div style={{ alignItems:'center',display:'flex'}}>
        {t('Welcome')} {currentUsername}
        <TourGuidedashboard
          page="home"
        />
      </div>
    ),
  };

  if (isThumbnailsEnabled) {
    menuData.buttons = [
      {
        name: (
          <WelcomeNav>
            <div className="switch">
              <Switch checked={checked} onClick={handleToggle} />
              <span>{t('Thumbnails')}</span>
            </div>
          </WelcomeNav>
        ),
        onClick: handleToggle,
        buttonStyle: 'link',
      },
    ];
  }

  return (
    <>
      <SubMenu {...menuData} />
      <WelcomeContainer>
        {WelcomeMessageExtension && <WelcomeMessageExtension />}
        {WelcomeTopExtension && <WelcomeTopExtension />}
        {WelcomeMainExtension && <WelcomeMainExtension />}
        {(!WelcomeTopExtension || !WelcomeMainExtension) && (
          <>
            <StyledCollapse
              // style={{ backgroundColor: 'rgb(255, 255, 255)' }}
              activeKey={activeState}
              onChange={handleCollapse}
              ghost
              bigger
            >
              {/* <Collapse.Panel
                style={{
                  backgroundColor: '#007bf1',
                  // background: 'linear-gradient(to bottom right, #007bf1 20% , #fff )'
                  // boxShadow:'0px 0px 17px rgba(0, 0, 0, 0.11), 0px -0px 17px rgba(0, 0, 0, 0.11)', // Top and bottom shadow
                  // marginBottom: '2rem', // Bottom margin
                  // marginTop: '2rem', // Top margin  // Add shadow effect here
                }}
                header={t('Workspace Setup Guide')}
                showArrow={true}
                key="0"
              >
                {activityData &&
                (activityData[TableTab.Viewed] ||
                  activityData[TableTab.Other] ||
                  activityData[TableTab.Created]) &&
                activeChild !== 'Loading' ? (
                  <ActivityTable
                    user={{ userId: user.userId! }} // user is definitely not a guest user on this page
                    activeChild={activeChild}
                    setActiveChild={setActiveChild}
                    activityData={activityData}
                    isFetchingActivityData={isFetchingActivityData}
                    headerTitle="workspace"
                    count={undefined}
                  />
                ) : (
                  <LoadingCards />
                )}
              </Collapse.Panel> */}

              <Collapse.Panel
                className="collapse-panel-info"
                style={{
                  background: 'transparent',
                  boxShadow: 'none',
                }}
                header={t('Info')}
                key="1"
              >
                {activityData &&
                (activityData[TableTab.Viewed] ||
                  activityData[TableTab.Other] ||
                  activityData[TableTab.Created]) &&
                activeChild !== 'Loading' ? (
                  <ActivityTable
                    user={{ userId: user.userId! }} // user is definitely not a guest user on this page
                    activeChild={activeChild}
                    setActiveChild={setActiveChild}
                    activityData={activityData}
                    isFetchingActivityData={isFetchingActivityData}
                    headerTitle="overview"
                    count={undefined}
                  />
                ) : (
                  <LoadingCards />
                )}
              </Collapse.Panel>
              {/* original code */}

              {/* <Collapse.Panel 
                      style={{
                        // backgroundColor: '#fff',
                        // margin:'10px',
                        // background: 'rgb(255, 255, 255)',
                        border: '1px solid rgb(224, 224, 224)',
                        borderRadius: '4px',
                        margin: '16px 16px',
                        // paddingTop: '16px',
                        overflow: 'hidden',
                      }}
                header={t('Recents')} key="2">
                {activityData &&
                (activityData[TableTab.Viewed] ||
                  activityData[TableTab.Other] ||
                  activityData[TableTab.Created]) &&
                activeChild !== 'Loading' ? (
                  <ActivityTable                    user={{ userId: user.userId! }} // user is definitely not a guest user on this page
                    activeChild={activeChild}
                    setActiveChild={setActiveChild}
                    activityData={activityData}
                    isFetchingActivityData={isFetchingActivityData}
                    headerTitle="Recents"
                  />
                ) : (
                  <LoadingCards />
                )}
              </Collapse.Panel> */}
              <Collapse.Panel
                className="collapse-panel-dashboards"
                style={{
                  overflow: 'hidden',
                  // boxShadow: 'none',
                }}
                header={t('Dashboards')}
                key="2"
              >
                {!dashboardData || isRecentActivityLoading ? (
                  <LoadingCards cover={checked} />
                ) : (
                  <DashboardTable
                    user={user}
                    mine={dashboardData}
                    showThumbnails={checked}
                    otherTabData={activityData?.[TableTab.Other]}
                    otherTabFilters={otherTabFilters}
                    otherTabTitle={otherTabTitle}
                  />
                )}
              </Collapse.Panel>
              <Collapse.Panel
                className="collapse-panel-charts"
                style={{
                  // backgroundImage:'linear-gradient(to right, rgba(117,180,255,255), rgb(176,221,251))',
                  overflow: 'hidden',
                }}
                header={t('Charts')}
                key="3"
              >
                {!chartData || isRecentActivityLoading ? (
                  <LoadingCards cover={checked} />
                ) : (
                  <ChartTable
                    showThumbnails={checked}
                    user={user}
                    mine={chartData}
                    otherTabData={activityData?.[TableTab.Other]}
                    otherTabFilters={otherTabFilters}
                    otherTabTitle={otherTabTitle}
                  />
                )}
              </Collapse.Panel>
              {canReadSavedQueries && (
                <Collapse.Panel
                  className="collapse-panel-queries"
                  style={{
                    // backgroundImage:'linear-gradient(to right, rgba(117,180,255,255), rgb(176,221,251))',
                    // background: 'transparent',

                    // background: 'rgb(255, 255, 255)',
                    // border: '1px solid rgb(224, 224, 224)',
                    // borderRadius: '4px',
                    // margin: '16px 16px',
                    // paddingTop: '10px',
                    overflow: 'hidden',
                    // boxShadow: 'none',
                  }}
                  header={t('Queries')}
                  key="4"
                >
                  {!chartData || isRecentActivityLoading ? (
                    <LoadingCards cover={checked} />
                  ) : (
                    <ChartTable
                      showThumbnails={checked}
                      user={user}
                      mine={chartData}
                      otherTabData={activityData?.[TableTab.Other]}
                      otherTabFilters={otherTabFilters}
                      otherTabTitle={otherTabTitle}
                    />
                  )}
                </Collapse.Panel>
              )}
            </StyledCollapse>
          </>
        )}
      </WelcomeContainer>
    </>
  );
}

export default withToasts(Welcome);
