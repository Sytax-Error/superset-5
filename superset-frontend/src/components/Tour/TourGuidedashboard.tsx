import React, { useEffect, useState } from 'react';
import introJs from 'intro.js';
import 'intro.js/introjs.css';
import { TourStep } from './tourTypes';
import { tourConfigs } from './tourConfig';
import getBootstrapData from 'src/utils/getBootstrapData';
import {
  setItem,
  getItem,
  LocalStorageKeys,
} from 'src/utils/localStorageHelpers';
import { styled, SupersetClient, } from '@superset-ui/core';
import Icons from '../Icons';
// import { UserWithPermissionsAndRoles } from 'src/types/bootstrapTypes';
// import { useSelector } from 'react-redux';

// const TOUR_STORAGE_KEY = 'tour_completed'; // Key to track if the tour was completed
interface TourGuideProps {
  page: string; // Dynamic page key for configuration
}

const customStyles = `
.introjs-tooltip {
    box-sizing: content-box;
    position: absolute;
    visibility: visible;
    // background-image: linear-gradient(to top, #20a7c900, #9fd3ff);
    background-image: linear-gradient(to bottom, #ffffff, #abc5e3);
     min-width: 250px; 
     max-width: 100%; 
    border-radius: 5px;
    // border: 2px solid #064c9d;
     box-shadow: 0 3px 30px rgba(33,33,33,.3);
    transition: opacity .1s ease-out;    // transition: opacity .1s ease-out;
    margin-left: 20px;
}
    .introjs-progress {
    box-sizing: content-box;
    overflow: hidden;
    height: 10px;
    margin: 10px;
    border-radius: 4px;
    background-color: #93c5ff;
}
    .introjs-tooltipbuttons {
    border-top: 1px solid #fff;
    padding: 10px;
    text-align: right;
    white-space: nowrap;
}
.introjs-helperNumberLayer {
    font-family: "Helvetica Neue", Inter, ui-sans-serif, "Apple Color Emoji", Helvetica, Arial, sans-serif;
    color: #103157;
    text-align: center;
    padding-top: 10px;
    padding-bottom: 10px;
}
    .introjs-progressbar {
    box-sizing: content-box;
    float: left;
    width: 0%;
    height: 100%;
    font-size: 10px;
    line-height: 10px;
    text-align: center;
    background-color: #064c9d;
}
    .introjs-skipbutton {
    position: absolute;
    top: 0;
    right: 0;
    display: inline-block;
    width: 45px;
    height: 45px;
    line-height: 45px;
    color: #064c9d;
    font-size: 22px;
    cursor: pointer;
    font-weight: 700;
    text-align: center;
    text-decoration: none;
}
 .introjs-button {
       box-sizing: content-box;
    position: relative;
    overflow: visible;
    padding: .5rem 1.5rem;
    border: 0px solid #ffffff;
    text-decoration: none;
    text-shadow: none;
    /* font-weight: 500; */
    font-size: 14px;
    color: #fff;
    white-space: nowrap;
    cursor: pointer;
    outline: 0;
    background-color: #043b8a;
    border-radius: 18px;
    zoom: 1;
    display: inline;

}
//     .introjs-tooltipbuttons {
//     border-top: 1px solid #e0e0e0;
//     padding: 10px;
//     text-align: center;
//     white-space: nowrap;
//     /* align-items: center; */
//     /* display: flex
// ; */
//     /* justify-content: space-between; */
//     /* align-content: flex-start; */
//     /* flex-direction: row; */
// }
//   .customTooltip * {
//     // color: green;

//     //  min-width: 250px; 
//     //  max-width: 800px; 
//     // font-size: 18px;
//     // width: 500px; /* Tooltip takes up full width of its container */
//   }
//   .customTooltip .introjs-tooltip-title {
//     color: #0a41c9;
//     font-size: 20px;
//         width: auto; /* Tooltip takes up full width of its container */

//   }
//   .customTooltip .introjs-tooltip-body {
//     width: auto; /* Tooltip body takes up full width */
//     background-color: #f0f0f0;
//     padding: 20px;
//   }
//   .customTooltip .introjs-tooltip-footer {
//     text-align: center;
//   }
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
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  width: 500px;

`;
const ModalContent1 = styled.div`
  display: flex;
  justify-content: space-between;
  margin:0;
  align-items:center;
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
    margin:0;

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
  width:70%;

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
  padding :0 10px;
  border-radius: 5px;
  cursor: pointer;
  font-weight: 600;
  
`;

const TourModalFooter = styled.div`
  padding-top: 10px;
  border-top: solid 1px #e1dfdf;
  text-align: center;
  flex-direction: row;
  display:flex;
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

  const TOUR_STORAGE_KEY = (page: string): LocalStorageKeys => {
    return `tour_completed_${page}` as LocalStorageKeys;
  };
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

  const fetchLoginData = async () => {

    const bootstrapData = getBootstrapData();
    const currentUsername = bootstrapData.user?.username;

    try {
      const endpoint = `/api/v1/security/users/`;

      const response = await SupersetClient.get({ endpoint }); // Await the SupersetClient call
      const data = response.json as { result: Array<{ username: string; login_count: number }> };

      // Find the user object with the matching username
      const currentUser = data.result.find(
        (user: { username: string }) => user.username === currentUsername,
      );
      console.log('login_count data', currentUser?.login_count)
      if (currentUser) {
        if (isTourDisabled) return;

        const hasCompletedTour = getItem(TOUR_STORAGE_KEY(page), 'false') === 'true';

        // console.log('TourCompleted', hasCompletedTour, checked)
        if (currentUser.login_count === 1 && !hasCompletedTour) {

          // console.log(`${currentUsername} is logging in for the first time.`);
          setItem(TOUR_STORAGE_KEY(page), 'true');
          // startTour();
          if (page == 'home') {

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

    // console.log('page', page)
    if (page == 'home' || page == 'Profile') {
      // console.log('page1',page)

      setTimeout(() => {
        fetchLoginData();
      }, 1500);
    } else {
      // console.log('page2', page)

      fetchLoginData();

    }
  }, [page]); // Include `isFirstVisit` to ensure it's considered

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
  
  // const clearLocalStorage = () => {
  //   // Object.keys(localStorage).forEach(key => {
  //   //   if (key.startsWith('tour_completed_')) {
  //   //     localStorage.removeItem(key);
  //   //   }
  //   // });
  //   localStorage.clear()
  //       console.log('LocalStorage cleared for tour keys.');
  // };

  const handleRestartTour = () => {
    // Reset the flag in localStorage and restart the tour
    // Object.keys(localStorage).forEach(key => {
    //   if (key.startsWith('tour_completed_')) {
    //     localStorage.removeItem(key);
    //   }
    // });
    //  setTourCompleted(false); // Reset the state
    startTour(); // Trigger the tour again
  };
  // console.log('sss',TourCompleted)
  return (
    <div style={{ marginLeft: '8px', display: 'inline-block', }}>
      {/* <button
        onClick={clearLocalStorage}
      >
        Clear LocalStorage
      </button> */}
      {/* {TourCompleted && ( */}
      <a 
      style={{display:'flex',}}
      onClick={handleRestartTour}>
          <Icons.InfoSolid iconSize="xl" />
      </a> 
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
                Please do not show the demo again. If checked, the demo will not automatically start on every page.
              </CheckboxLabel>
              <TourModalSaveButton onClick={() => {
                startTour(); setIsModalOpen(false);
                if (checked) {
                  setItem1(GLOBAL_TOUR_KEY, 'true');
                }
              }}>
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
