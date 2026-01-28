/* eslint-disable import/extensions */
/* eslint-disable react/button-has-type */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable import/no-extraneous-dependencies */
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
// eslint-disable-next-line no-restricted-syntax
import React, { Suspense, useEffect, useState } from 'react';
import { hot } from 'react-hot-loader/root';
import {
  BrowserRouter as Router,
  Switch,
  Route,
  useLocation,
} from 'react-router-dom';
import { bindActionCreators } from 'redux';
import { GlobalStyles } from 'src/GlobalStyles';
import ErrorBoundary from 'src/components/ErrorBoundary';
import Loading from 'src/components/Loading';
import Menu from 'src/features/home/Menu';
import getBootstrapData from 'src/utils/getBootstrapData';
import ToastContainer from 'src/components/MessageToasts/ToastContainer';
import setupApp from 'src/setup/setupApp';
import setupPlugins from 'src/setup/setupPlugins';
import { routes, isFrontendRoute } from 'src/views/routes';
import { Logger, LOG_ACTIONS_SPA_NAVIGATION } from 'src/logger/LogUtils';
import setupExtensions from 'src/setup/setupExtensions';
import { logEvent } from 'src/logger/actions';
import { store } from 'src/views/store';
import { useIdle } from 'react-use';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import Chatbot from 'react-chatbot-kit';
import '../../node_modules/bootstrap/dist/css/bootstrap.min.css';
import IConfig from 'react-chatbot-kit/build/src/interfaces/IConfig';
import Lottie from 'lottie-react';

import './App.css';
import './main.css';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
  BarElement,
  ArcElement,
  registerables,
} from 'chart.js';
import { ScrollToTop } from './ScrollToTop';
import ActionProvider from './ActionProvider';
import MessageParser from './MessageParser';
import { RootContextProviders } from './RootContextProviders';
import Config from './Config';
import Animation from './Animation.json';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Filler,
  Legend,
  ...registerables,
);

setupApp();
setupPlugins();
setupExtensions();

const bootstrapData = getBootstrapData();

let lastLocationPathname: string;

const boundActions = bindActionCreators({ logEvent }, store.dispatch);

const LocationPathnameLogger = () => {
  const location = useLocation();
  useEffect(() => {
    // This will log client side route changes for single page app user navigation
    boundActions.logEvent(LOG_ACTIONS_SPA_NAVIGATION, {
      path: location.pathname,
    });
    // reset performance logger timer start point to avoid soft navigation
    // cause dashboard perf measurement problem
    if (lastLocationPathname && lastLocationPathname !== location.pathname) {
      Logger.markTimeOrigin();
    }
    lastLocationPathname = location.pathname;
  }, [location.pathname]);
  return <></>;
};

function disableDevtool() {
  document.addEventListener('contextmenu', e => e.preventDefault());
  function ctrlShiftKey(e: KeyboardEvent, key: KeyboardEvent['key']) {
    return e.ctrlKey && e.shiftKey && e.key === key;
  }

  document.addEventListener('keydown', e => {
    if (
      e.key === 'F12' ||
      ctrlShiftKey(e, 'i') ||
      ctrlShiftKey(e, 'I') ||
      ctrlShiftKey(e, 'j') ||
      ctrlShiftKey(e, 'J') ||
      ctrlShiftKey(e, 'c') ||
      ctrlShiftKey(e, 'C') ||
      (e.ctrlKey && e.key === 'u')
    ) {
      e.preventDefault();
    }
  });
}
export function RenderChatBotView() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleChatbot = () => {
    setIsOpen(!isOpen);
  };

  return (
    <div className="floating-chatbot">
      {!isOpen && (
        <div onClick={toggleChatbot}>
          <Lottie
            animationData={Animation}
            loop
            autoplay
            className="player"
            style={{
              height: '80px',
              width: '80px',
            }}
          />
        </div>
      )}

      {isOpen && (
        <button
          className="btn btn-secondary"
          style={{
            position: 'absolute',
            top: '0px',
            right: '0px',
            zIndex: 9999,
            backgroundColor: '#318cd5',
            height: '40px',
            color: 'white',
          }}
          onClick={toggleChatbot}
        >
          <FontAwesomeIcon icon={faTimes} />
        </button>
      )}

      {/* Chatbot component */}
      {isOpen && (
        <Chatbot
          config={Config as IConfig}
          messageParser={MessageParser}
          actionProvider={ActionProvider}
        />
      )}
    </div>
  );
}

const App = () => {
  const isIdle = useIdle(3600000); // User is considered idle after 1 Hour return (
  const user = bootstrapData?.user;
  const roles = user?.roles || [];
  const isViewer = Object.keys(roles).some(
    item => item === 'Viewer' || item === 'Public',
  );

  if (isIdle) {
    localStorage.removeItem('tooltip_data');
    localStorage.removeItem('formDataValue');
    localStorage.removeItem('quarterOnTab');
    localStorage.removeItem('userInput');
    localStorage.removeItem('last_tab_id');
    localStorage.removeItem('redux');
    window.location.href = '/logout/';
  }

  disableDevtool();

  return (
    <Router>
      {!isViewer && RenderChatBotView()}
      <ScrollToTop />
      <LocationPathnameLogger />
      <RootContextProviders>
        <GlobalStyles />
        <Menu
          data={bootstrapData.common.menu_data}
          isFrontendRoute={isFrontendRoute}
        />
        <Switch>
          {routes.map(({ path, Component, props = {}, Fallback = Loading }) => (
            <Route path={path} key={path}>
              <Suspense fallback={<Fallback />}>
                <ErrorBoundary>
                  <Component user={bootstrapData.user} {...props} />
                </ErrorBoundary>
              </Suspense>
            </Route>
          ))}
        </Switch>
        <ToastContainer />
      </RootContextProviders>
    </Router>
  );
};

export default hot(App);
