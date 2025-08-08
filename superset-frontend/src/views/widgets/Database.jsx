import React from "react";

const Database = (props) => {
  return (
    <>
      <ul>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.MySQL}
          >
            MySQL
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.PostgreSQL}
          >
            PostgreSQL
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.SQLite}
          >
            SQLite
          </text>
        </li>
        <li>
          <text
            className="my-1"
            variant="outlined"
            color="primary"
            onClick={props.actionProvider.Presto}
          >
            Presto
          </text>
        </li>
      </ul>
    </>
  );
};
export default Database;
