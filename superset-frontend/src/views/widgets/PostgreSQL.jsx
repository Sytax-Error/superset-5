import React from 'react';

const PostgreSQL = () => (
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
      <h7>Select "PostgreSQL" database to connect</h7>
    </li>
    <li>
      <h7>
        For Host: <br />
        1.If you are working on Local host <br />
        then add the IP of your Local host <br />
        2. If you are working at Server add <br />
        the Ip Address of that server
      </h7>
    </li>
    <li>
      <h7>
        Copy the name of the database you are <br />
        trying to connect.
      </h7>
    </li>
    <li>
      <h7>Add the Port Number of your Database</h7>
    </li>
    <li>
      <h7>
        Add the Username and Password you <br />
        selected at the creation of database
      </h7>
    </li>
    <li>
      <h7>Click Connect</h7>
    </li>
  </ul>
);

export default PostgreSQL;
