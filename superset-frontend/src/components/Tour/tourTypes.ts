
export interface TourStep {
    element: string;
    intro: string;
    position?: any; // Use TooltipPosition instead of string
  }
  
  export interface TourProps {
    tourSteps: TourStep[];
    storageKey: string;
  }
  