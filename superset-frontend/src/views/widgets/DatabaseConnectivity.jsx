import React from "react";

const DatabaseConnectivity = (props) => {
  return (
    <ul>
      <li>
        <h7>Go to Settings on the top menu</h7>
      </li>
      <li>
        <h7>Click on Database Connectivity</h7>
      </li>
      <li>
        <h7>Click on "Edit" option of Database named "Example"</h7>
      </li>
      <li>
        <h7>Go on "Advanced" setting</h7>
      </li>
      <li>
        <h7>Go to Security</h7>
      </li>
      <li>
        <h7>Select the option "Allow file uploads to database"</h7>
      </li>
      <li>
        <h7>Click on Finish</h7>
      </li>
      <li>
        <text
          className="my-1"
          variant="outlined"
          color="primary"
          onClick={props.actionProvider.CSV}
        >
          Upload CSV
        </text>
      </li>
      <li>
        <text
          className="my-1"
          variant="outlined"
          color="primary"
          onClick={props.actionProvider.Excel}
        >
          Upload Excel
        </text>
      </li>
    </ul>
  );
};
export default DatabaseConnectivity;
