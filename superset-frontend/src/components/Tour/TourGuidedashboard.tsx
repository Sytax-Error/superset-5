/* eslint-disable no-console */
import { useEffect, useState } from 'react';
import introJs from 'intro.js';
import 'intro.js/introjs.css';
import getBootstrapData from 'src/utils/getBootstrapData';
import {
  setItem,
  getItem,
  LocalStorageKeys,
} from 'src/utils/localStorageHelpers';
import { styled, SupersetClient } from '@superset-ui/core';
import { tourConfigs } from './tourConfig';
import { TourStep } from './tourTypes';
import Icons from '../Icons';
import Button from '../Button';
// import { UserWithPermissionsAndRoles } from 'src/types/bootstrapTypes';
// import { useSelector } from 'react-redux';

// const TOUR_STORAGE_KEY = 'tour_completed'; // Key to track if the tour was completed
interface TourGuideProps {
  page: string; // Dynamic page key for configuration
}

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
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  width: 500px;
`;
const ModalContent1 = styled.div`
  display: flex;
  justify-content: space-between;
  margin: 0;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: solid 1px #e1dfdf;
`;

const CloseButton = styled.button`
  border: none;
  font-size: 24px;
  cursor: pointer;
  font-weight: 600;
  background-color: gray;
  color: white;
  border-radius: 180px;
  width: 25px;
  height: 25px;
  display: flex;
  align-items: center;
`;

const ModalHeader = styled.h2`
  // margin: 0 0 10px 0;
  font-size: 18px;
  margin: 0;
`;
const StyledCheckbox = styled.input`
  width: 20px;
  height: 20px;
  cursor: pointer;
  margin-right: 18px;
`;

const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  cursor: pointer;
  line-height: normal;
  text-align: left;
  width: 70%;
`;

const ModalParagraph = styled.p`
  font-weight: 500;
  line-height: normal;
  font-size: 16px;
  margin: 50px 0;
`;

const TourModalSaveButton = styled.button`
  // padding: 5px 10px;
  background-color: #007bff;
  color: white;
  border: none;
  font-size: 16px;
  padding: 0 10px;
  border-radius: 5px;
  cursor: pointer;
  font-weight: 600;
`;

const TourModalFooter = styled.div`
  padding-top: 10px;
  border-top: solid 1px #e1dfdf;
  text-align: center;
  flex-direction: row;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

// const styleSheet = document.createElement("style");
// styleSheet.type = "text/css";
// styleSheet.innerText = customStyles;
// document.head.appendChild(styleSheet);

const TourGuidedashboard: React.FC<TourGuideProps> = ({ page }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const getItem1 = (key: any) => localStorage.getItem(key);

  // Function to set item in localStorage
  const setItem1 = (key: any, value: any) => localStorage.setItem(key, value);
  const GLOBAL_TOUR_KEY = 'tour_disabled';
  const isTourDisabled = getItem1(GLOBAL_TOUR_KEY) === 'true';

  const TOUR_STORAGE_KEY = (page: string): LocalStorageKeys =>
    `tour_completed_${page}` as LocalStorageKeys;
  // const hints: Partial<any>[] = [
  //   {
  //     element: '.ant-menu-item a[href="/superset/welcome/"]',
  //     hint: 'This is the Home button for navigation.',
  //     hintPosition: 'bottom-right',
  //   },
  //   {
  //     element: '.ant-menu-item a[href="/dashboard/list/"]',
  //     hint: 'Access your Dashboards here.',
  //     hintPosition: 'bottom-right',
  //   },
  //   {
  //     element: '.ant-menu-item a[href="/chart/list/"]',
  //     hint: 'Manage and create Charts.',
  //     hintPosition: 'bottom-right',
  //   },
  //   {
  //     element: '.ant-menu-item a[href="/tablemodelview/list/"]',
  //     hint: 'View and explore Datasets.',
  //     hintPosition: 'bottom-right',
  //   },
  // ];

  const tourSteps: TourStep[] = tourConfigs[page] || [];
  // const user: UserWithPermissionsAndRoles = useSelector<
  //     any,
  //     UserWithPermissionsAndRoles
  //   >((state:any) => state.user);

  const startTour = () => {
    const tour = introJs();
    tour.setOptions({
      tooltipClass: 'customTooltip',

      steps: tourSteps,
      // hints: hints,
      showProgress: true,
      showBullets: false,
      exitOnOverlayClick: false,
      showStepNumbers: true,
    });

    tour.start();
  };

  const fetchLoginData = async () => {
    const bootstrapData = getBootstrapData();
    const currentUsername = bootstrapData.user?.username;

    try {
      const endpoint = `/api/v1/security/users/`;

      const response = await SupersetClient.get({ endpoint }); // Await the SupersetClient call
      const data = response.json as {
        result: Array<{ username: string; login_count: number }>;
      };

      // Find the user object with the matching username
      const currentUser = data.result.find(
        (user: { username: string }) => user.username === currentUsername,
      );
      console.log('login_count data', currentUser?.login_count);
      if (currentUser) {
        if (isTourDisabled) return;

        const hasCompletedTour =
          getItem(TOUR_STORAGE_KEY(page), false) === true;

        // console.log('TourCompleted', hasCompletedTour, checked)
        if (currentUser.login_count === 1 && !hasCompletedTour) {
          // console.log(`${currentUsername} is logging in for the first time.`);
          setItem(TOUR_STORAGE_KEY(page), true);
          // startTour();
          if (page === 'home') {
            setIsModalOpen(true);
          } else {
            startTour();
          }
        } else {
          // console.log(`${currentUsername} has logged in before. Login count: ${currentUser.login_count}`);
        }
      } else {
        console.log(`User with username '${currentUsername}' not found.`);
      }
    } catch (error) {
      console.error('Error fetching login count:', error);
    }
  };
  useEffect(() => {
    if (page === 'home' || page === 'Profile') {
      setTimeout(() => {
        fetchLoginData();
      }, 1500);
    } else {
      fetchLoginData();
    }
  }, [page]); // Include `isFirstVisit` to ensure it's considered

  const handleRestartTour = () => {
    startTour(); // Trigger the tour again
  };
  return (
    <div style={{ marginLeft: '8px', display: 'inline-block' }}>
      <Button
        style={{ display: 'flex', background: 'transparent' }}
        onClick={handleRestartTour}
      >
        <Icons.InfoSolid iconSize="xl" />
      </Button>
      {isModalOpen && (
        <ModalOverlay>
          <ModalContent>
            <ModalContent1>
              <ModalHeader>Useful Tip</ModalHeader>
              <CloseButton
                onClick={() => {
                  setIsModalOpen(false);
                }}
              >
                &times;
              </CloseButton>
            </ModalContent1>
            <ModalParagraph>
              Take a tour of the web portal to explore its features.
            </ModalParagraph>
            <TourModalFooter>
              <CheckboxLabel>
                <StyledCheckbox
                  type="checkbox"
                  checked={checked}
                  onChange={() => setChecked(!checked)}
                  style={{ marginRight: '8px' }}
                />
                Please do not show the demo again. If checked, the demo will not
                automatically start on every page.
              </CheckboxLabel>
              <TourModalSaveButton
                onClick={() => {
                  startTour();
                  setIsModalOpen(false);
                  if (checked) {
                    setItem1(GLOBAL_TOUR_KEY, 'true');
                  }
                }}
              >
                Start Demo
              </TourModalSaveButton>
            </TourModalFooter>
          </ModalContent>
        </ModalOverlay>
      )}

      {/* )} */}
    </div>
  );
};

export default TourGuidedashboard;
