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
import { useEffect, useState } from 'react';
import { extendedDayjs } from 'src/utils/dates';
import { styled, t, SupersetClient } from '@superset-ui/core';
import { setItem, LocalStorageKeys } from 'src/utils/localStorageHelpers';
import { Link } from 'react-router-dom';
import ListViewCard from 'src/components/ListViewCard';
import { Dashboard, SavedQueryObject, TableTab } from 'src/views/CRUD/types';
import { ActivityData, LoadingCards } from 'src/pages/Home';
import {
  CardContainer,
  CardStyles,
  getEditedObjects,
} from 'src/views/CRUD/utils';
import { Chart } from 'src/types/Chart';
import Icons from 'src/components/Icons';
import LOADING_GIF from 'src/assets/images/loading.gif';
import SubMenu from './SubMenu';
import EmptyState from './EmptyState';
import { WelcomeTable } from './types';
import Sectorimage from '../../assets/images/sectors.png'; // import the image
import Ministryimage from '../../assets/images/min_dept.png'; // import the image
import Schemesimage from '../../assets/images/schemes.png'; // import the image
import Kpisimage from '../../assets/images/kpis.png'; // import the image
import Dashboardimage from '../../assets/images/dashboard.png'; // import the image
import Publicimage from '../../assets/images/publicicon.png'; // import the image
import draftimage from '../../assets/images/draft.png'; // import the image
import 'bootstrap/dist/css/bootstrap.css';

/**
 * Return result from /api/v1/log/recent_activity/
 */
interface RecentActivity {
  action: string;
  item_type: 'slice' | 'dashboard';
  item_url: string;
  item_title: string;
  time: number;
  time_delta_humanized?: string;
}
export const ALT_LOADING = t('Loading');
export const LOADING = t('Loading...');

const StyledLoader = styled.div`
  ${({ theme }) => `
  max-width: 1000%;
  width: auto;
  display:flex;
  align-items: center;
    margin-top: 6px;
  div {
    width: 100%;
    font-weight: ${theme.typography.weights.normal};
    color: ${theme.colors.grayscale.light1};
    margin-left:4px;
  }
  `}
`;

interface RecentSlice extends RecentActivity {
  item_type: 'slice';
}

interface RecentDashboard extends RecentActivity {
  item_type: 'dashboard';
}

/**
 * Recent activity objects fetched by `getRecentActivityObjs`.
 */
type ActivityObject =
  | RecentSlice
  | RecentDashboard
  | Chart
  | Dashboard
  | SavedQueryObject;

interface ActivityProps {
  user: {
    userId: string | number;
  };
  activeChild: string;
  setActiveChild: (arg0: string) => void;
  activityData: ActivityData | any;
  isFetchingActivityData: boolean;
  headerTitle: any;
  count: any;
}

const Styles = styled.div`
  .recentCards {
    max-height: none;
    grid-gap: ${({ theme }) => `${theme.gridUnit * 4}px`};
  }
`;

const SVGSpan = styled.span`
  font-size: 14px;
  align-self: center;
  align-items: center;
`;
const SVGSpan1 = styled.span`
  .anticon {
    color: inherit;
    display: inline-block;
    font-style: normal;
    line-height: 0;
    text-align: center;
    text-rendering: optimizeLegibility;
    text-transform: none;
    vertical-align: -0.125em;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
  &.css-19hqxr {
    color: rgb(32, 167, 201);
    font-size: 24px;
    float: right;
    margin-left: auto;
  }
`;

const UNTITLED = t('[Untitled]');
const UNKNOWN_TIME = t('Unknown');

const getEntityTitle = (entity: ActivityObject) => {
  if ('dashboard_title' in entity) return entity.dashboard_title || UNTITLED;
  if ('slice_name' in entity) return entity.slice_name || UNTITLED;
  if ('label' in entity) return entity.label || UNTITLED;
  return entity.item_title || UNTITLED;
};

const getEntityIcon = (entity: ActivityObject) => {
  if ('sql' in entity) return <Icons.Sql />;
  const url = 'item_url' in entity ? entity.item_url : entity.url;
  if (url?.includes('dashboard')) {
    return <Icons.NavDashboard />;
  }
  if (url?.includes('explore')) {
    return <Icons.NavCharts />;
  }
  return null;
};

const getEntityUrl = (entity: ActivityObject) => {
  if ('sql' in entity) return `/sqllab?savedQueryId=${entity.id}`;
  if ('url' in entity) return entity.url;
  return entity.item_url;
};

const getEntityLastActionOn = (entity: ActivityObject) => {
  if ('time' in entity) {
    return t('Viewed %s', extendedDayjs(entity.time).fromNow());
  }

  let time: number | string | undefined | null;
  if ('changed_on' in entity) time = entity.changed_on;
  if ('changed_on_utc' in entity) time = entity.changed_on_utc;
  return t(
    'Modified %s',
    time == null ? UNKNOWN_TIME : extendedDayjs(time).fromNow(),
  );
};

export default function ActivityTable({
  activeChild,
  setActiveChild,
  activityData,
  user,
  isFetchingActivityData,
  headerTitle,
}: ActivityProps) {
  const [editedCards, setEditedCards] = useState<ActivityData[]>();
  const [isFetchingEditedCards, setIsFetchingEditedCards] = useState(false);
  const [dashboardCount, setDashboardCount] = useState(0);
  const [chartCount, setChartCount] = useState(0);
  const [publishedCount, setPublishedCount] = useState(0);
  const [draftCount, setDraftCount] = useState(0);
  const [MinistryCount, setMinistryCount] = useState(0);
  const [DepartmentCount, setDepartmentCount] = useState(0);
  const [SectorCount, setSectorCount] = useState(0);
  const [totalSchemeCount, settotalSchemeCount] = useState(0);
  const [totalKpiCount, settotalKpiCount] = useState(0);

  const [sectorLoading, setSectorLoading] = useState(false);
  const [deptLoading, setDeptLoading] = useState(false);
  const [schemeLoading, setSchemeLoading] = useState(false);
  const [pDashboardsLoading, settPashboardsLoading] = useState(false);
  const [tChartsLoading, setTChartsLoading] = useState(false);

  const getEditedCards = () => {
    setIsFetchingEditedCards(true);
    getEditedObjects(user.userId).then(r => {
      setEditedCards([...r.editedChart, ...r.editedDash]);
      setIsFetchingEditedCards(false);
    });
  };
  const handleDashboardCount = async () => {
    settPashboardsLoading(true);
    const { json = {} } = await SupersetClient.get({
      endpoint: `/api/v1/dashboard/`,
    });
    setDashboardCount(json?.count);
    const results = json?.result || [];
    let published = 0;
    let draft = 0;
    results.forEach((item: { status: any }) => {
      const status = item?.status;
      if (status === 'published') {
        published += 1;
      } else if (status === 'draft') {
        draft += 1;
      }
    });
    setPublishedCount(published);
    setDraftCount(draft);
    settPashboardsLoading(false);
  };

  const handleCharCount = async () => {
    setTChartsLoading(true);
    const { json = {} } = await SupersetClient.get({
      endpoint: `/api/v1/chart/`,
    });
    setChartCount(json?.count);
    setTChartsLoading(false);
  };

  const handleMinistry = async () => {
    setDeptLoading(true);
    try {
      const response = await fetch(
        'https://pragyan.nic.in/pragyan/allMinistry',
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        },
      );

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setMinistryCount(data?.length);
      setDeptLoading(false);
    } catch (error) {
      setDeptLoading(false);
      setMinistryCount(0);
    }
  };
  const handleDepartment = async () => {
    try {
      const response = await fetch(
        'https://pragyan.nic.in/pragyan/allDepartment',
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setDepartmentCount(data?.length);
    } catch (error) {
      setDepartmentCount(0);
    }
  };
  const handleSector = async () => {
    setSectorLoading(true);
    try {
      const response = await fetch('https://pragyan.nic.in/pragyan/allSector', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Network response was not ok');
      }
      const data = await response.json();
      setSectorCount(data?.length);
      setSectorLoading(false);
    } catch (error) {
      setSectorCount(0);
      setSectorLoading(false);
    }
  };
  const handleKPi = () => {
    setSchemeLoading(true);
    fetch('https://pragyan.nic.in/pragyan/displayDataCountInQuarterWise', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then(response => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        return response.json();
      })
      .then(data => {
        // Create a Set to store unique scheme names
        const uniqueSchemeNames = new Set();
        let totalKpiCount = 0;

        // Create an object to track counted schemes and their KPIs
        const countedSchemes: any = {};

        data.forEach((item: any) => {
          // Add unique scheme names to the set
          uniqueSchemeNames.add(item.schemeName);

          // Check if the scheme has already been counted for totalKpis
          if (!countedSchemes[item.projectCode]) {
            countedSchemes[item.projectCode] = true;
            totalKpiCount += item.totalKpis;
          }
        });

        // Get the count of unique schemes
        const totalSchemeCount = uniqueSchemeNames.size;
        settotalSchemeCount(totalSchemeCount);
        settotalKpiCount(totalKpiCount);
        setSchemeLoading(false);
      })
      .catch(() => {
        settotalKpiCount(0);
        settotalSchemeCount(0);
      });
  };
  // '7193bd'
  // 1px solid #678fb757 !important
  useEffect(() => {
    handleDashboardCount();
    handleCharCount();
    handleMinistry();
    handleDepartment();
    handleSector();
    handleKPi();
  }, []);

  useEffect(() => {
    if (activeChild === TableTab.Edited) {
      getEditedCards();
    }
  }, [activeChild]);

  const tabs = [
    {
      name: TableTab.Edited,
      label: t('Edited'),
      onClick: () => {
        setActiveChild(TableTab.Edited);
        setItem(LocalStorageKeys.HomepageActivityFilter, TableTab.Edited);
      },
    },
    {
      name: TableTab.Created,
      label: t('Created'),
      onClick: () => {
        setActiveChild(TableTab.Created);
        setItem(LocalStorageKeys.HomepageActivityFilter, TableTab.Created);
      },
    },
  ];

  if (activityData?.[TableTab.Viewed]) {
    tabs.unshift({
      name: TableTab.Viewed,
      label: t('Viewed'),
      onClick: () => {
        setActiveChild(TableTab.Viewed);
        setItem(LocalStorageKeys.HomepageActivityFilter, TableTab.Viewed);
      },
    });
  }
  const renderActivity = () => {
    const activities =
      (activeChild === TableTab.Edited
        ? editedCards
        : activityData[activeChild as keyof ActivityData]) ?? [];
    return activities.map((entity: ActivityObject) => {
      const url = getEntityUrl(entity);
      const lastActionOn = getEntityLastActionOn(entity);
      return (
        <CardStyles key={url}>
          <Link to={url}>
            <ListViewCard
              cover={<></>}
              url={url}
              title={getEntityTitle(entity)}
              description={lastActionOn}
              avatar={getEntityIcon(entity)}
              actions={null}
            />
          </Link>
        </CardStyles>
      );
    });
  };

  if ((isFetchingEditedCards && !editedCards) || isFetchingActivityData) {
    return <LoadingCards />;
  }

  const customstyle2: any = {
    padding: '15px',
    borderRadius: '5px',
    FontSize: '20px',
    maxWidth: '300px',
    /* margin: 10px; */
    width: '300px',
    height: '120px',
    display: 'flex',
    alignitem: 'center',
    justifyContent: 'space-between',
    position: 'relative',
    flexDirection: 'row',
    /* border-bottom: 3px solid rgba(0, 0, 0, 0.5); */
    boxShadow: '0px 0px 27px rgb(27 59 136 / 13%)',
    border: '1px solid #c1c1c1',
    borderTop: '4px solid #0859ad',
    cursor: 'default',
  };

  const customTopStyle: any = {
    borderRadius: '180px',
    width: '300px',
    height: '70px',
    maxWidth: '300px',
    display: 'flex',
    marginBottom: '10px',
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
    overflow: 'visible',
    paddingLeft: '65px',
    border: '2px solid', // base border style without color
    cursor: 'default',
  };
  const customiconStyle: any = {
    backgroundSize: 'contain',
    backgroundRepeat: 'no-repeat',
    width: '120px', // Width to enable 50% overlap on left
    height: '120px', // Height for full display without cutting
    position: 'absolute',
    left: '-20px', // Move 50% of width to the left
    top: '-25px', // base border style without color
  };
  const customtextStyle: any = {
    fontSize: '18px',
    padding: 0,
    margin: '5px 0 0 0',
    fontWeight: 'bold', // base border style without color
  };

  const renderLoader = () => (
    <StyledLoader>
      <img width="20px" alt={ALT_LOADING} src={LOADING_GIF} />
      <div style={{ fontSize: '12px' }}>{LOADING}</div>
    </StyledLoader>
  );

  const renderSmLoader = () => (
    <StyledLoader>
      <img width="18px" alt={ALT_LOADING} src={LOADING_GIF} />
      <div style={{ fontSize: '10px' }}>{LOADING}</div>
    </StyledLoader>
  );

  return (
    <Styles>
      {
        // superset/dashboard/9/
        headerTitle === 'overview' ? (
          <>
            <>
              <CardContainer
                className="recentCards"
                style={{ justifyContent: 'space-around', padding: '10px' }}
              >
                <CardStyles
                  className="sectorCard"
                  style={{
                    ...customTopStyle,
                    borderColor: '#f66289', // inline style to add specific border color
                  }}
                >
                  <div
                    style={{
                      ...customiconStyle,
                      backgroundImage: `url(${Sectorimage})`, // replace with your image path
                      // Adjust to center vertically without cutting
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginLeft: '40px',
                      // Ensure text is on top of the image
                    }}
                  >
                    {sectorLoading ? (
                      renderSmLoader()
                    ) : (
                      <h4 style={{ ...customtextStyle, color: '#f66289' }}>
                        {SectorCount}
                      </h4>
                    )}
                    <p
                      style={{
                        fontSize: '14px',
                        margin: 0,
                        fontWeight: 'bold',
                      }}
                    >
                      Total Sector
                    </p>
                  </div>
                </CardStyles>
                <CardStyles
                  className="ministryCard"
                  style={{
                    ...customTopStyle,
                    borderColor: '#faa106', // inline style to add specific border color
                  }}
                >
                  <div
                    style={{
                      backgroundImage: `url(${Ministryimage})`, // replace with your image path
                      ...customiconStyle,
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginLeft: '40px',
                    }}
                  >
                    {deptLoading ? (
                      renderSmLoader()
                    ) : (
                      <h4 style={{ ...customtextStyle, color: '#faa106' }}>
                        {MinistryCount + DepartmentCount}
                      </h4>
                    )}
                    <p
                      style={{
                        fontSize: '14px',
                        margin: 0,
                        fontWeight: 'bold',
                      }}
                    >
                      Min. & Dept
                    </p>
                  </div>
                </CardStyles>
                <CardStyles
                  className="schemesCard"
                  style={{
                    ...customTopStyle,
                    border: '2px solid #07cb99',
                  }}
                >
                  <div
                    style={{
                      backgroundImage: `url(${Schemesimage})`, // replace with your image path
                      ...customiconStyle,
                      // Adjust to center vertically without cutting
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginLeft: '40px',
                    }}
                  >
                    {schemeLoading ? (
                      renderSmLoader()
                    ) : (
                      <h4 style={{ ...customtextStyle, color: '#07cb99' }}>
                        {totalSchemeCount}
                      </h4>
                    )}
                    <p
                      style={{
                        fontSize: '14px',
                        margin: 0,
                        fontWeight: 'bold',
                      }}
                    >
                      Schemes
                    </p>
                  </div>
                </CardStyles>
                <CardStyles
                  className="kpiCard"
                  style={{
                    ...customTopStyle,
                    border: '2px solid #017cc0',
                  }}
                >
                  <div
                    style={{
                      backgroundImage: `url(${Kpisimage})`, // replace with your image path
                      ...customiconStyle,
                      // Adjust to center vertically without cutting
                    }}
                  />

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginLeft: '40px',
                    }}
                  >
                    {schemeLoading ? (
                      renderSmLoader()
                    ) : (
                      <h4 style={{ ...customtextStyle, color: '#017cc0' }}>
                        {totalKpiCount}
                      </h4>
                    )}
                    <p
                      style={{
                        fontSize: '14px',
                        margin: 0,
                        fontWeight: 'bold',
                      }}
                    >
                      indicators
                    </p>
                  </div>
                </CardStyles>
              </CardContainer>

              <CardContainer
                className="recentCards"
                style={{
                  justifyContent: 'space-around',
                  // border: '1px solid',
                  padding: '0px',
                  marginTop: '10px',
                }}
              >
                <CardStyles
                  className="totalDashboardsCard"
                  style={{
                    ...customstyle2,
                  }}
                >
                  <div style={{ alignSelf: 'center' }}>
                    {pDashboardsLoading ? (
                      renderLoader()
                    ) : (
                      <h4
                        style={{
                          fontSize: '32px',
                          alignSelf: 'center',
                          margin: 0,
                          color: '#0859ad', // Adjust to center vertically without cutting
                        }}
                      >
                        {dashboardCount}
                      </h4>
                    )}
                    <p style={{ fontSize: '18px' }}>Total Dashboards</p>
                  </div>
                  <div
                    style={{
                      alignSelf: 'center',
                      backgroundImage: `url(${Dashboardimage})`, // replace with your image path
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      width: '70px', // Width to enable 50% overlap on left
                      height: '70px', // Height for full display without cutting
                      opacity: 0.6,
                    }}
                  />
                </CardStyles>

                <CardStyles
                  className="publishedDashboardsCard"
                  style={{
                    ...customstyle2,
                  }}
                >
                  <div style={{ alignSelf: 'center' }}>
                    {pDashboardsLoading ? (
                      renderLoader()
                    ) : (
                      <h4
                        style={{
                          fontSize: '32px',
                          alignSelf: 'center',
                          margin: 0,
                          color: '#0859ad', // Adjust to center vertically without cutting
                        }}
                      >
                        {publishedCount}
                      </h4>
                    )}
                    <p style={{ fontSize: '18px' }}>Published Dashboards</p>
                  </div>
                  <div
                    style={{
                      backgroundImage: `url(${Publicimage})`, // replace with your image path
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      width: '65px', // Width to enable 50% overlap on left
                      height: '65px', // Height for full display without cutting
                      opacity: 0.6,
                      // Adjust to center vertically without cutting
                    }}
                  />
                </CardStyles>
                <CardStyles
                  className="draftDashboardsCard"
                  style={{
                    ...customstyle2,
                  }}
                >
                  <div style={{ alignSelf: 'center' }}>
                    {pDashboardsLoading ? (
                      renderLoader()
                    ) : (
                      <h4
                        style={{
                          fontSize: '32px',
                          alignSelf: 'center',
                          margin: 0,
                          color: '#0859ad', // Adjust to center vertically without cutting
                        }}
                      >
                        {draftCount}
                      </h4>
                    )}

                    <p style={{ fontSize: '18px' }}>Draft Dashboards</p>
                  </div>
                  <div
                    style={{
                      backgroundImage: `url(${draftimage})`, // replace with your image path
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      width: '65px', // Width to enable 50% overlap on left
                      height: '65px', // Height for full display without cutting
                      opacity: 0.6,
                      // Adjust to center vertically without cutting
                    }}
                  />
                </CardStyles>
                <CardStyles
                  className="totalChartsCard"
                  style={{
                    ...customstyle2,
                  }}
                >
                  <div style={{ alignSelf: 'center' }}>
                    {tChartsLoading ? (
                      renderLoader()
                    ) : (
                      <h4
                        style={{
                          fontSize: '32px',
                          alignSelf: 'center',
                          margin: 0,
                          color: '#0859ad', // Adjust to center vertically without cutting
                        }}
                      >
                        {chartCount}
                      </h4>
                    )}
                    <p style={{ fontSize: '18px' }}>Total Charts</p>
                  </div>
                  <div
                    style={{
                      backgroundImage: `url(${Dashboardimage})`, // replace with your image path
                      backgroundSize: 'contain',
                      backgroundRepeat: 'no-repeat',
                      width: '70px', // Width to enable 50% overlap on left
                      height: '70px', // Height for full display without cutting
                      opacity: 0.6,
                    }}
                  />
                </CardStyles>
              </CardContainer>
            </>
          </>
        ) : headerTitle === 'workspace' ? (
          <>
            {activityData[activeChild]?.length > 0 ||
            (activeChild === TableTab.Edited && editedCards?.length) ? (
              <CardContainer className="recentCards">
                <CardStyles
                  style={{
                    backgroundColor: '#fff',
                    borderRadius: '5px',
                    padding: '15px',
                    fontSize: '15px',
                  }}
                >
                  <a
                    href="http://localhost:8088/users/list/"
                    target="_blank"
                    style={{ color: '#318cd5', fontWeight: 'bolder' }}
                    rel="noreferrer"
                  >
                    1. Total Users
                  </a>
                  <SVGSpan
                    role="img"
                    aria-label="caret-right"
                    className="anticon css-tp6bb2"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      fill="#318cd5"
                      aria-hidden="true"
                      focusable="false"
                      className=""
                      viewBox="0 0 20 20"
                    >
                      <path
                        fill="#318cd5"
                        fill-rule="evenodd"
                        d="m14.83 11.29-4.24-4.24a1 1 0 1 0-1.42 1.41L12.71 12l-3.54 3.54a1 1 0 0 0 0 1.41 1 1 0 0 0 .71.29 1 1 0 0 0 .71-.29l4.24-4.24a1 1 0 0 0 0-1.42"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </SVGSpan>

                  <SVGSpan1
                    role="img"
                    aria-label="circle-check_solid"
                    className="anticon css-19hqxr"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="1em"
                      height="1em"
                      fill="#318cd5"
                      aria-hidden="true"
                      focusable="false"
                      viewBox="0 0 24 24"
                    >
                      <path
                        fill="#318cd5"
                        fill-rule="evenodd"
                        d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10A10 10 0 0 0 12 2"
                        clip-rule="evenodd"
                      />
                      <path
                        fill="#fff"
                        fill-rule="evenodd"
                        d="m14.72 8.79-4.29 4.3-1.65-1.65a1 1 0 1 0-1.41 1.41l2.35 2.36a1 1 0 0 0 1.41 0l5-5a1 1 0 1 0-1.41-1.42"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </SVGSpan1>
                </CardStyles>
                <CardStyles
                  style={{
                    backgroundColor: 'white',
                    padding: '15px',
                    borderRadius: '5px',
                    fontSize: '15px',
                  }}
                >
                  <a
                    href="http://localhost:8088/tablemodelview/list/?pageIndex=0&sortColumn=changed_on_delta_humanized&sortOrder=desc"
                    target="_blank"
                    style={{ color: '#096177', fontWeight: 'bolder' }}
                    rel="noreferrer"
                  >
                    2. Connect your data
                  </a>
                </CardStyles>
                <CardStyles
                  style={{
                    backgroundColor: 'white',
                    padding: '15px',
                    borderRadius: '5px',
                    fontSize: '15px',
                  }}
                >
                  <a
                    href="http://localhost:8088/chart/add"
                    target="_blank"
                    style={{ color: '#096177', fontWeight: 'bolder' }}
                    rel="noreferrer"
                  >
                    3. Create a chart
                  </a>
                </CardStyles>
                <CardStyles
                  style={{
                    backgroundColor: 'white',
                    padding: '15px',
                    borderRadius: '5px',
                    fontSize: '15px',
                  }}
                >
                  <a
                    href="http://localhost:8088/superset/dashboard/19/?edit=true"
                    target="_blank"
                    style={{ color: '#096177', fontWeight: 'bolder' }}
                    rel="noreferrer"
                  >
                    4. Create a dashboard
                  </a>
                </CardStyles>
                <CardStyles
                  style={{
                    backgroundColor: 'white',
                    padding: '15px',
                    borderRadius: '5px',
                    fontSize: '15px',
                  }}
                >
                  <a
                    href="http://localhost:8088/profile/"
                    target="_blank"
                    style={{ color: '#096177', fontWeight: 'bolder' }}
                    rel="noreferrer"
                  >
                    5. User Profile
                  </a>
                </CardStyles>
              </CardContainer>
            ) : (
              <EmptyState tableName={WelcomeTable.Recents} tab={activeChild} />
            )}
          </>
        ) : (
          <>
            <SubMenu activeChild={activeChild} tabs={tabs} />
            {Number(activityData[activeChild as keyof ActivityData]?.length) >
              0 ||
            (activeChild === TableTab.Edited && editedCards?.length) ? (
              <CardContainer className="recentCards">
                {renderActivity()}
              </CardContainer>
            ) : (
              <EmptyState tableName={WelcomeTable.Recents} tab={activeChild} />
            )}
          </>
        )
      }
    </Styles>
  );
}
