// eslint-disable-next-line no-restricted-syntax
import React from 'react';
import { styled } from '@superset-ui/core';

const BackButton = styled.div`
  color: 'blue';
  padding-right: 10px;
  border-radius: 5px;
  cursor: pointer;
  font-size: 12px;
  background-color: #004594;
  padding: 5px;
  border: 1px solid #bebebe;
  z-index: 1;
  transition: background-color 0.3s ease;
  &:hover {
    color: #ffffff; /* Light color on hover */
    opacity: 0.7; /* Adjust opacity on hover */
  }
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  position: relative;
`;

const TextContainer = styled.div`
  margin-top: 8px;
  margin-left: 6px;
  margin-right: 6px;
  font-size: ${(props: { fontSize: number }) => props.fontSize};
  span {
    font-weight: bold;
    font-size: ${(props: { fontSize: number }) => props.fontSize};
    text-decoration: underline;
    margin-left: 4px;
  }
`;

const ButtonContainer = styled.div`
  position: absolute;
  right: 10px;
  top: 10px;
  display: flex;
  gap: 4px;
`;

interface MapHeaderProps {
  isStateSelected: boolean;
  columnValue: string[];
  selectedItems: any[];
  isValueSelected: boolean;
  handleBack: () => void;
  resetMapPosition: () => void;
  fontSize: number;
  isDefaultZoom: boolean;
  isDragged: boolean;
  handleString: (val: string) => string;
}

const MapHeader: React.FC<MapHeaderProps> = ({
  isStateSelected,
  columnValue,
  selectedItems,
  isValueSelected,
  handleBack,
  resetMapPosition,
  fontSize,
  isDefaultZoom,
  isDragged,
  handleString,
}) => {
  const getButtonStyle = (active: boolean) => ({
    fontSize,
    marginRight: 4,
    backgroundColor: active ? '#004594' : '#eceef2',
    color: active ? '#fff' : '#002E66',
    cursor: active ? 'pointer' : 'default',
  });

  return (
    <Header>
      {isStateSelected && (
        <TextContainer fontSize={fontSize}>
          {handleString(columnValue[columnValue.length - 2])}:
          <span>{selectedItems[0]?.value}</span>
        </TextContainer>
      )}

      <ButtonContainer>
        {isValueSelected && (
          <BackButton
            style={getButtonStyle(isValueSelected)}
            onClick={() => isValueSelected && handleBack()}
          >
            Back
          </BackButton>
        )}
        {(!isDefaultZoom || isDragged) && (
          <BackButton
            style={getButtonStyle(!isDefaultZoom || isDragged)}
            onClick={() => (!isDefaultZoom || isDragged) && resetMapPosition()}
          >
            Recenter
          </BackButton>
        )}
      </ButtonContainer>
    </Header>
  );
};

export default MapHeader;
