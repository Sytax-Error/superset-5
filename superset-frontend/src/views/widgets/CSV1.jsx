import React from "react";

//defination  of Tools widget
//all the mathod define in actionprovider and all states of widget are passed in props
//you can use all fuunction and state with the help of props
const CSV1 = (props) => {
  return (
    <>
      <ul>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.CSV}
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
