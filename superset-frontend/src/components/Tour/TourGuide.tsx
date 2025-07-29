/* eslint-disable no-param-reassign */
/* eslint-disable react/button-has-type */
import { useState, useEffect, useCallback, useRef } from 'react';
import introJs from 'intro.js';
import 'intro.js/introjs.css';
import { styled } from '@superset-ui/core';
import { useSelector } from 'react-redux';
import { UserWithPermissionsAndRoles } from 'src/types/bootstrapTypes';

interface Chart {
  chartId: string; // or any other appropriate type instead of 'any'
  chartName: string;
  descTooltip: string;
}

interface DashboardData {
  dashboardName: any;
  dashboardId: any;
  dashboardDesc: string;
  chartData: Chart[]; // Array of Chart objects
  username: string;
  email: string;
}

interface TourGuideProps {
  page: string; // 'page' is a string that will determine the current page
}

const TourGuideButtonsWrapper = styled.div`
  ${({ theme }) => `
  display: flex;
  gap: ${theme.gridUnit * 2}px;
  flex-wrap: nowrap;
  overflow: hidden;

  button {
    padding: ${theme.gridUnit * 1}px ${theme.gridUnit * 3}px;
    color: white;
    border: none;
    border-radius: ${theme.borderRadius}px;
    cursor: pointer;
    flex: 1 1 auto;
    max-width: 100%; /* Ensure button takes up the available space */
    white-space: nowrap; /* Prevent text wrapping */
    overflow: hidden; /* Hide overflow content */
    text-overflow: ellipsis; /* Add ellipsis when text overflows */
    &:nth-child(1) {
      background-color: #007BFF; /* Blue */
    }
    &:nth-child(2) {
      background-color: #17a2b8; /* Cyan */
    }
    &:nth-child(3) {
      background-color: #28a745; /* Green */
    }
    span {
      display: inline-block;
      max-width: 100%;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }

  /* Responsive behavior for hiding buttons */
  @media (max-width: 800px) {
    button:nth-child(3) {
      display: none;
    }
    .ellipsis {
      display: inline; /* Show ellipsis */
      font-size:24px
    }
  }

  @media (max-width: 650px) {
    button:nth-child(2) {
      display: none;
    }
    .ellipsis {
      display: inline; /* Show ellipsis */
      font-size:24px
    }
  }
  @media (min-width:800px){

    .ellipsis {
      display:none
    }    
  }
  `}
`;
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
`;

const ModalContent = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  width: 85%;
  max-height: 85%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
`;
const ModalContent1 = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  width: 100%;
  max-height: 85%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
`;

const CloseButton = styled.button`
  align-self: flex-end;
  background-color: transparent;
  border: none;
  font-size: 18px;
  cursor: pointer;
`;

const ModalHeader = styled.h2`
  margin: 0 0 10px 0;
`;

const ModalParagraph = styled.p`
  margin: 0;
`;

const TourModalSaveButton = styled.button`
  padding: 10px 20px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  margin-top: 20px;
  margin-right: 10px;
`;

const TourModalFooter = styled.div`
  margin-top: 20px;
  text-align: center;
`;
const ModalError = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
`;

// Modal Content Styles
const ModalErrorContent = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  width: 80%;
  max-height: 80%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
`;
const Label = styled.label`
  margin-right: 10px;
  font-weight: bold;
  width: 150px;
`;

// Styled component for the textarea
const TextArea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
  resize: none; /* Prevent manual resizing */
  transition:
    border-color 0.3s ease,
    min-height 0.3s ease;
  overflow: hidden;

  &:focus {
    border-color: #007bff;
    min-height: 200px; /* Expand when focused */
  }
`;

// Styled component for the container around each chart description
const ChartWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: calc(33% - 20px); // 3 inputs per row
`;

// Styled component for the flex container of chart inputs
const ChartContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: center;
`;

// Styled component for the main container of the dashboard description
const DashboardDescriptionWrapper = styled.div`
  margin-bottom: 20px;
  display: flex;
  align-items: flex-start;
  flex-direction: column;
`;
const TourGuide: React.FC<TourGuideProps> = () => {
  const [isTourCompleted, setIsTourCompleted] = useState<boolean>(false);
  const [dynamicTourSteps, setDynamicTourSteps] = useState<any[]>([]);
  const [tourDetails, setTourDetails] = useState<any>({
    chartData: [],
  });

  const [dashboardDesc, setDashboardDesc] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDashboardInfoModalOpen, setIsDashboardInfoModalOpen] =
    useState(false); // New state for dashboard info modal
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const user: UserWithPermissionsAndRoles = useSelector<
    any,
    UserWithPermissionsAndRoles
  >(state => state.user);

  const dashboardId = useSelector<any>(
    ({ dashboardInfo }: any) => `${dashboardInfo?.id}`,
  );

  const dashboardName = useSelector<any>(
    ({ dashboardInfo }: any) => `${dashboardInfo?.dashboard_title}`,
  );

  const canEdit = useSelector<any>(
    ({ dashboardInfo }: any) => dashboardInfo.dash_edit_perm,
  );

  const waitForChartElements = (): Promise<NodeList> =>
    new Promise(resolve => {
      const checkElements = () => {
        const chartElements = document.querySelectorAll(
          '[data-test="dashboard-component-chart-holder"]',
        );
        if (chartElements.length > 0) {
          resolve(chartElements);
        } else {
          setTimeout(checkElements, 100); // Check again after 100ms
        }
      };
      checkElements();
    });

  const fetchTourData = async (): Promise<void> => {
    setIsLoading(true); // Set loading to true when starting to fetch data
    setIsLoading(false); // Set loading to false after fetching is complete

    let apiData: DashboardData | null = null;
    try {
      const response = await fetch(
        `http://10.23.124.233:9696/viewTooltipRecord?username=${user?.username}&dashboardId=${dashboardId}`,
      );
      if (!response.ok) {
        throw new Error(
          `Failed to fetch API data. Status: ${response.status}, Message: ${response.statusText}`,
        );
      }

      apiData = await response.json();
    } catch (apiError) {
      /* empty */
    }
    if (!apiData) {
      setTourDetails({ dashboardName: '', dashboardId: '', chartData: [] }); // Reset tour details
      setDashboardDesc(''); // Reset the description

      return; // Exit early if API fetch fails
    }

    if (
      dashboardName === apiData.dashboardName &&
      dashboardId === apiData.dashboardId
    ) {
      setDashboardDesc(apiData.dashboardDesc);
      const chartElements = await waitForChartElements();

      const updatedCharts = Array.from(chartElements).map(
        (chart: any, index) => {
          const chartIdMatch = chart.className.match(
            /dashboard-chart-id-(\d+)/,
          );
          const chartId = chartIdMatch ? chartIdMatch[1] : `chart_${index}`;
          const matchingChart = apiData?.chartData?.find(
            dummyChart => dummyChart.chartId === chartId,
          );
          const chartTitleElement = chart.querySelector(
            '[data-test="editable-title-input"]',
          ) as HTMLElement;
          const chartTitle =
            chartTitleElement?.innerText || `Chart ${index + 1}`;
          return {
            chartId,
            chartName: chartTitle,
            descTooltip: matchingChart?.descTooltip,
          };
        },
      );

      // Update tour details with the matching charts and descriptions
      setTourDetails({
        ...apiData,
        chartData: updatedCharts,
      });
    } else {
      setDashboardDesc(''); // Reset description or leave it unchanged based on your logic
    }
    // setTourDetails(dummyData);
  };

  const rebuildTourSteps = useCallback(() => {
    const steps: any[] = [];
    const chartElements = document.querySelectorAll(
      '[data-test="dashboard-component-chart-holder"]',
    );

    if (tourDetails && Object.keys(tourDetails).length > 0) {
      chartElements.forEach((chart: any, index: any) => {
        if (tourDetails.chartData[index]?.descTooltip) {
          steps.push({
            element: chart,
            intro: tourDetails.chartData[index]?.descTooltip,
            position: 'right',
          });
        }
      });
    }

    setDynamicTourSteps(steps);
  }, [tourDetails]);

  const startTour = async () => {
    rebuildTourSteps();

    if (dynamicTourSteps.length === 0) {
      // eslint-disable-next-line no-alert
      alert('No steps available for the tour!');
      return;
    }
    const tour = introJs();
    tour.setOptions({
      steps: dynamicTourSteps,
      showProgress: true,
      showBullets: false,
      exitOnOverlayClick: true,
      showStepNumbers: true,
    });
    tour.oncomplete(() => {
      // localStorage.setItem(TOUR_STORAGE_KEY, 'true');
      setIsTourCompleted(true);
    });
    tour.start();
  };

  const handleDetailChange = (index: number, value: string) => {
    const updatedChartData: any[] = [...tourDetails.chartData];
    updatedChartData[index] = {
      ...updatedChartData[index],
      descTooltip: value,
    };
    setTourDetails({
      ...tourDetails,
      chartData: updatedChartData,
    });
  };

  const textAreaRef = useRef<HTMLTextAreaElement | null>(null);
  const minHeight = 100; // Default height when not focused
  const maxHeight = 500; // Max height before scroll
  const chartRefs = useRef<(HTMLTextAreaElement | null)[]>([]); // Store refs for charts

  const handleFocus = (textArea: HTMLTextAreaElement | null) => {
    if (textArea) {
      textArea.style.height = `${maxHeight}px`;
      textArea.style.width = '100%'; // Expand width to match modal
      textArea.style.transition =
        'width 0.3s ease-in-out, height 0.3s ease-in-out';
      textArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleInput = (textArea: HTMLTextAreaElement | null) => {
    if (textArea) {
      const newHeight = textArea.scrollHeight;
      if (newHeight > maxHeight) {
        textArea.style.height = `${maxHeight}px`;
        textArea.style.overflowY = 'auto';
      } else {
        textArea.style.height = `${newHeight}px`;
        textArea.style.overflowY = 'hidden';
      }
    }
  };

  const handleBlur = (textArea: HTMLTextAreaElement | null) => {
    if (textArea) {
      textArea.style.height = `${minHeight}px`;
      textArea.style.width = '80%'; // Adjust width when unfocused
      textArea.style.overflowY = 'hidden';
    }
  };

  const renderTourInputs = () => {
    const chartElements = document.querySelectorAll(
      '[data-test="dashboard-component-chart-holder"]',
    );

    return (
      <>
        <DashboardDescriptionWrapper>
          <Label>Dashboard:</Label>
          <TextArea
            ref={textAreaRef}
            value={dashboardDesc}
            onChange={e => {
              setDashboardDesc(e.target.value);
              handleInput(textAreaRef.current);
            }}
            onFocus={() => handleFocus(textAreaRef.current)}
            onBlur={() => handleBlur(textAreaRef.current)}
            placeholder="Add dashboard description here..."
          />
        </DashboardDescriptionWrapper>
        <ChartContainer>
          {Array.from(chartElements).map((_, index) => {
            const chartTitleElement = chartElements[index].querySelector(
              '[data-test="editable-title-input"]',
            ) as HTMLElement;
            const chartTitle =
              chartTitleElement?.innerText || `Chart ${index + 1}`;
            return (
              <ChartWrapper key={index}>
                <Label>{chartTitle}:</Label>
                <TextArea
                  // eslint-disable-next-line no-return-assign
                  ref={el => (chartRefs.current[index] = el)}
                  onFocus={() => handleFocus(chartRefs.current[index])}
                  onBlur={() => handleBlur(chartRefs.current[index])}
                  value={tourDetails.chartData[index]?.descTooltip || ''}
                  onChange={e => {
                    handleDetailChange(index, e.target.value);
                    handleInput(chartRefs.current[index]);
                  }}
                  placeholder={`Add description for ${chartTitle}`}
                />
              </ChartWrapper>
            );
          })}
        </ChartContainer>
      </>
    );
  };
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const showSuccessModal = () => {
    setIsSuccessModalOpen(true);
    setTimeout(() => setIsSuccessModalOpen(false), 3000); // Auto-close after 3 seconds
  };

  const showErrorModal = (message: string) => {
    setErrorMessage(message);
    setIsErrorModalOpen(true);
    setTimeout(() => setIsErrorModalOpen(false), 3000); // Auto-close after 3 seconds
  };

  const saveTourDetails = async () => {
    const chartElements = document.querySelectorAll(
      '[data-test="dashboard-component-chart-holder"]',
    );
    const chartDetails = Array.from(chartElements).map((chart, index) => {
      const chartTitleElement = chart.querySelector(
        '[data-test="editable-title-input"]',
      ) as HTMLElement;
      const chartTitle = chartTitleElement?.innerText || `Chart ${index + 1}`;
      // const chartId = chart.id || `chart_${index}`;
      const chartIdMatch = chart.className.match(/dashboard-chart-id-(\d+)/);
      const chartId = chartIdMatch ? chartIdMatch[1] : `chart_${index}`;
      return {
        chartId,
        chartName: chartTitle,
        descTooltip: tourDetails.chartData[index]?.descTooltip || '',
      };
    });

    const payload = {
      dashboardName,
      dashboardId,
      dashboardDesc,
      chartData: chartDetails,
      username: user?.username,
      email: user?.email,
    };

    try {
      const response = await fetch('http://10.23.124.233:9696/pragyanTooltip', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      // Parse response
      if (response.ok) {
        const rawResponse = await response.text();

        if (rawResponse === 'Success') {
          // console.log('Tour details saved successfully!');
          showSuccessModal();
          setIsModalOpen(false);
          fetchTourData();
        } else {
          showErrorModal('Unexpected response from the server.');
        }
      } else {
        showErrorModal(`API request failed with status: ${response.status}`);
      }
    } catch (error) {
      showErrorModal('Error occurred while saving tour details.');
    }
  };

  useEffect(() => {
    fetchTourData();
  }, []);

  useEffect(() => {
    rebuildTourSteps();
  }, [rebuildTourSteps]);

  return (
    <div style={{ padding: '20px' }}>
      {isLoading ? (
        <>
          <div>Loading tour data...</div>
          {isTourCompleted && <p>Tour is completed!</p>}
        </>
      ) : (
        <>
          <TourGuideButtonsWrapper>
            <button
              onClick={() => {
                if (!dashboardDesc) {
                  // eslint-disable-next-line no-alert
                  alert('No steps available for the tour!');
                  return;
                }
                setIsDashboardInfoModalOpen(true);
              }}
            >
              Dashboard Info
            </button>
            <button onClick={startTour}>Start Tour</button>
            {canEdit && (
              <button onClick={() => setIsModalOpen(true)}>
                Edit Tour Details
              </button>
            )}
            {/* If any button is hidden, replace it with ellipsis */}
            <span className="ellipsis">...</span>
          </TourGuideButtonsWrapper>

          {/* Dashboard Info Modal */}
          {isDashboardInfoModalOpen && (
            <ModalOverlay>
              <ModalContent>
                <CloseButton onClick={() => setIsDashboardInfoModalOpen(false)}>
                  &times;
                </CloseButton>
                <ModalHeader>Dashboard Info</ModalHeader>
                <ModalParagraph>{dashboardDesc}</ModalParagraph>
              </ModalContent>
            </ModalOverlay>
          )}

          {/* Edit Tour Details Modal */}
          {isModalOpen && (
            <ModalOverlay>
              <ModalContent>
                <CloseButton
                  onClick={() => {
                    setIsModalOpen(false);
                    fetchTourData();
                  }}
                >
                  &times;
                </CloseButton>
                <ModalHeader>Tour Details</ModalHeader>
                <ModalContent1>{renderTourInputs()}</ModalContent1>

                <TourModalFooter>
                  <TourModalSaveButton
                    onClick={() => {
                      setIsModalOpen(false);
                      fetchTourData();
                    }}
                  >
                    Cancel Tour Details
                  </TourModalSaveButton>
                  <TourModalSaveButton onClick={saveTourDetails}>
                    Save Tour Details
                  </TourModalSaveButton>
                </TourModalFooter>
              </ModalContent>
            </ModalOverlay>
          )}

          {/* Success Modal */}
          {isSuccessModalOpen && (
            <ModalError>
              <ModalErrorContent>
                <h2>Success!</h2>
                <p>Tour details saved successfully.</p>
              </ModalErrorContent>
            </ModalError>
          )}

          {/* Error Modal */}
          {isErrorModalOpen && (
            <ModalError>
              <ModalErrorContent>
                <h2>Error!</h2>
                <p>{errorMessage}</p>
              </ModalErrorContent>
            </ModalError>
          )}
        </>
      )}
    </div>
  );
};

export default TourGuide;
