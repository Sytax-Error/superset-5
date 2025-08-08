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
            onClick={props.actionProvider.Chart}
          >
            Yes
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.CSV}
          >
            No
          </text>
        </li>
      </ul>
    </>
  );
};
export default CSV1;
