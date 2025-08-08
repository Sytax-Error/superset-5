import React from "react";

const Tools = (props) => {
  return (
    <>
      <ul>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Features}
          >
            Features of Pragyan
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Dashboard}
          >
            Steps to create Dashboard
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.CSV1}
          >
            Steps to upload CSV File
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Excel1}
          >
            Steps to upload Excel File
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Chart1}
          >
            Steps to Create Charts
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Database}
          >
            Steps to Connect Database
          </text>
        </li>
      </ul>
    </>
  );
};
export default Tools;
