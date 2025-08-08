import React from "react";

const CSV1 = (props) => {
  return (
    <>
      <ul>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Excel}
          >
            Yes
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.DatabaseConnectivity}
          >
            No
          </text>
        </li>
      </ul>
    </>
  );
};
export default CSV1;
