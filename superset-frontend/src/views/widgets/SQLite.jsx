import React from 'react';

const SQLite = () => (
  <ul>
    <li>
      <h7>
        Go to settings on the right of <br />
        top menu{' '}
      </h7>
    </li>
    <li>
      <h7>Select Database Connections </h7>
    </li>
    <li>
      <h7>
        Click on "+DATABASE" on the right <br />
        side below settings
      </h7>
    </li>
    <li>
      <h7>Select "SQLITE" database to connect</h7>
    </li>
    <li>
      <h7>
        SQLALCHEMY URI:
        <br />
        "presto://username:password@hostname:
        <br />
        port/database,key=value"
      </h7>
    </li>
    <li>
      <h7>
        For Example:
        <br />
        "mysql://scott:tiger@hostname/dbname",
        <br />
        encoding='latin1', echo=True
      </h7>
    </li>
    <li>
      <h7>Click Connect</h7>
    </li>
  </ul>
);
export default SQLite;
