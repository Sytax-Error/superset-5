/* eslint-disable import/no-extraneous-dependencies */
// eslint-disable-next-line no-restricted-syntax
import React from 'react';
import { styled, t } from '@superset-ui/core';
import LOADING_GIF from 'src/assets/images/loading.gif';

export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 30;

const LoaderContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
`;

const StyledLoader = styled.div`
  max-width: 50%;
  width: ${LOADER_WIDTH}px;
  justify-content: center;
  align-items: center;
  display: flex;
  flex-direction: column;
  img {
    width: ${SPINNER_WIDTH}px;
  }
`;
const Loader: React.FC = () => (
  <LoaderContainer>
    <StyledLoader>
      <img alt={ALT_LOADING} src={LOADING_GIF} />
      <text style={{ marginTop: '10px', color: '#004594' }}>{REFRESHING}</text>
    </StyledLoader>
  </LoaderContainer>
);
export default Loader;
