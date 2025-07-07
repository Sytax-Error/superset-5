import React from 'react';
import { styled, t } from '@superset-ui/core';
import LOADING_GIF from 'src/assets/images/loading.gif';
export const ALT_LOADING = t('Loading');
export const REFRESHING = t('Updating Chart');

const LOADER_WIDTH = 200;
const SPINNER_WIDTH = 50;
const HALF = 0.5;
const MARGIN_MULTIPLIER = 3;

const LoaderContainer = styled.div`
  ${({ theme }: any) => `
  padding: ${theme.gridUnit * 8}px
    ${theme.gridUnit * 6}px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  `}
`;

const StyledLoader = styled.div`
  ${({ theme }: any) => `
  max-width: 50%;
  width: ${LOADER_WIDTH}px;
  img {
    width: ${SPINNER_WIDTH}px;
    margin-left: ${(LOADER_WIDTH - SPINNER_WIDTH) * HALF}px;
  }
  div {
    width: 100%;
    margin-top: ${theme.gridUnit * MARGIN_MULTIPLIER}px;
    text-align: center;
    font-weight: ${theme.typography.weights.normal};
    font-size: ${theme.typography.sizes.l}px;
    color: ${theme.colors.grayscale.light1};
  }
  `}
`;

export function ErrorMsgCard(errorMSG: any) {
  return (
    <div
      style={{
        backgroundColor: '#f3f3886e',
        border: 'solid #e6e60d',
        padding: '28px',
        justifyContent: 'center',
        alignItems: 'center',
        display: 'flex',
        fontSize: '20px',
        color: 'gray',
      }}
    >
      {errorMSG}
    </div>
  );
}

export function CustomLoader() {
  return (
    <LoaderContainer>
      <StyledLoader>
        <img alt={ALT_LOADING} src={LOADING_GIF} />
        <div>{REFRESHING}</div>
      </StyledLoader>
    </LoaderContainer>
  );
}
