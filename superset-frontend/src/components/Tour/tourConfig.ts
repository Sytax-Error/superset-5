import { TourStep } from './tourTypes';

// Define steps for each page
export const tourConfigs: Record<string, TourStep[]> = {
  home: [
    // ....... header menu sections
    // {
    //   element: '.ant-menu',
    //   intro: 'This is the main navigation menu for quick access to features.',
    // },

    {
      element:
        '.ant-menu-item.ant-menu-item-only-child a[href="/superset/welcome/"]',
      intro:
        'The "Home" provides a centralized view of your dashboards, charts, and Queries.',
    },
    {
      element:
        '.ant-menu-item.ant-menu-item-only-child a[href="/dashboard/list/"]',
      intro:
        'Navigate to <strong>"Dashboards section"</strong>, To view and manage Dashboards.',
    },
    {
      element: '.ant-menu-item.ant-menu-item-only-child a[href="/chart/list/"]',
      intro:
        'Navigate to <strong>"Charts section"</strong>, To create and manage Charts.',
    },
    {
      element:
        '.ant-menu-item.ant-menu-item-only-child a[href="/tablemodelview/list/"]',
      intro:
        'Navigate to <strong>"Datasets section"</strong>, To explore and manage datasets.',
    },

    {
      element: '.ant-menu-submenu.css-1hb74ry',
      intro:
        'Navigate to <strong>"SQL section"</strong> for quick access of SQL Queries.',
    },

    // {
    //   element: '.css-pyvf21',
    //   intro:
    //     'This is the "Right menu option" sql qurey options" menu to configure application preferences.',
    // },

    {
      element: "[data-test='new-dropdown']",
      intro: ` Navigate to + for
      <ul>
      <li><strong>Select Data:</strong> To Create Dataset , Upload flat files i.e CSV, Columnar (Json), Excel</li>
        <li><strong>Select SQL QUERY :</strong>To create and manage SQL queries.</li>
        <li><strong>Select Chart:</strong> To Create New Charts</li>
        <li><strong>Select Dashboard:</strong> To Create New Dashboards</li>

      </ul>
      `,
    },

    {
      element: '.css-1hb74ry:nth-child(4) > .ant-menu-submenu-title',
      intro: 'Navigate "Settings" menu to View/Change settings.',
    },
    {
      element: '.css-1hb74ry:nth-child(6) > .ant-menu-submenu-title',
      intro: 'Change "Language" button to Switch the language.',
    },
    // {
    //   element: '.css-1svo0ps-Label-RightMenu',
    //   intro: 'This label displays the current application version.',
    // },

    // ......home page sections
    // {
    //   element: '.ant-row.menu .header', // Header section containing "Charts"
    //   intro: 'This section contains options related to the charts you are viewing or managing.',
    // },
    {
      element: '.recentCards',
      intro: 'Onboarded Section',
    },

    {
      element: '.sectorCard', // Adjust class targeting for Sector
      intro: 'Display "Total Sector" Onboarded Count.',
    },

    {
      element: '.recentCards .ministryCard', // Adjust class targeting for Ministry
      intro: 'Display "Ministry & Department" Onboarded Count.',
    },
    {
      element: '.recentCards .schemesCard', // Adjust class targeting for Schemes
      intro: 'Display "Schemes" Onboarded Count..',
    },
    {
      element: '.recentCards .kpiCard', // Adjust class targeting for KPIs
      intro: 'Display "Schemes Indicator" Onboarded Count.',
    },
    // {
    //   element: '.recentCards:nth-of-type(2)', // Recent Cards container
    //   intro:
    //     'These cards display key metrics related to Sectors, Ministries, Schemes, and Indicators.',
    // },
    {
      element: '.recentCards .totalDashboardsCard', // Target Total Dashboards
      intro: 'Display the "Total Dashboards" Summary.',
    },
    {
      element: '.recentCards .publishedDashboardsCard', // Target Published Dashboards
      intro: 'Display the "Total Published Dashboards" Summary.',
    },
    {
      element: '.recentCards .draftDashboardsCard', // Target Draft Dashboards
      intro: 'Display the "Total Draft Dashboards" Summary.',
    },
    {
      element: '.recentCards .totalChartsCard', // Target Total Charts
      intro: 'Display the "Total Charts" Summary.',
    },

    {
      element: '.collapse-panel-dashboards',
      intro:
        'Navigate  Recent, Edited, Created,Your, Favorite & All Dashboards.Add New Dashboard or Click "View All" to list available Dashboards.',
    },
    {
      element: '.collapse-panel-charts',
      intro:
        'Navigate Favorite Chart, Your Chart & All Charts.Add New Charts or Click "View All" to list available Chart.',
    },
    {
      element: '.collapse-panel-queries',
      intro:
        'Navigate Favorite Queries, Your Queries & All Queries.Add New Queries or Click "View All" to list available Queries.',
    },
  ],
  dashboardList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Dashboards you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your dashboards using this menu.
      <ul>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple Dashboards Selection at once for Delete/Export bulk actions.</li>
        <li><strong>+ Dashboard:</strong> Use this Option to create a new Dashboard.</li>
        <li><strong>Import:</strong> Import a dashboards from external sources.</li>
        <br><strong>*Note</strong>:This option required bulk import dashboards data source conectivity/passwords</br>
      </ul>
    `,
    },

    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },
    // {
    //   element: '.css-1kqtfsn-button', // Dashboard add button
    //   intro: 'Click here to create a new dashboard.',
    // },
    // {
    //   element: '[data-test="import-button"]', // Import button
    //   intro: 'Click this button to import a dashboard from external sources.',
    // },
    // {
    //   element: '.superset-list-view.dashboard-list-view .header:nth-of-type(1)', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },

    {
      element: '.toggle-button', // Card view toggle button
      intro: 'Click here to Select the dashboard card View.',
    },
    {
      element: '.toggle-button.active', // List view toggle button (active state)
      intro: 'Click here to Select the dashboard list view.',
    },
    {
      element: '.css-1ij993o',
      intro: 'Enter the dashboard name to filter the dashboard list.',
    },
    {
      element: '[aria-label="Owner"]',
      intro: "Select the dashboard owner's name to filter the dashboard list.",
    },
    {
      element: '[aria-label="Created by"]',
      intro: "Select the creator's name to filter the dashboard list.",
    },
    {
      element: '[aria-label="Status"]',
      intro: 'Select the dashboard status to filter the dashboard list.',
    },
    {
      element: '[aria-label="Favorite"]',
      intro: 'Filter favorite dashboard by selecting Yes/No.',
    },
    {
      element: '[aria-label="Certified"]',
      intro: 'Filter Certified dashboard by selecting Yes/No.',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List/Card View details for  all dsashboard',
    },
  ],
  ChartList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Charts you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your Charts using this menu.
      <ul>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple Dashboards Selection at once for Delete/Export bulk actions.</li>
        <li><strong>+ Dashboard:</strong> Use this Option to create a new chart.</li>
        <li><strong>Import:</strong> Import a dashboards from external sources.</li>
        <br><strong>*Note</strong>:This option required bulk import dashboards data source conectivity/passwords</br>
      </ul>
    `,
    },

    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },
    // {
    //   element: '.css-1kqtfsn-button', // Dashboard add button
    //   intro: 'Click here to create a new dashboard.',
    // },
    // {
    //   element: '[data-test="import-button"]', // Import button
    //   intro: 'Click this button to import a dashboard from external sources.',
    // },
    // {
    //   element: '.superset-list-view.chart-list-view .header:nth-of-type(1)', // First header inside the specific class
    //   intro:'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    // },

    {
      element: '.toggle-button', // Card view toggle button
      intro: 'Click here to Select the chart card View.',
    },
    {
      element: '.toggle-button.active', // List view toggle button (active state)
      intro: 'Click here to Select the chart list view.',
    },
    {
      element: '.css-1ij993o',
      intro: 'Enter chart name to filter the charts list.',
    },
    {
      element: '[aria-label="Owner"]',
      intro:
        "Search for and Select the charts owner's name to filter the charts list.",
    },
    {
      element: '[aria-label="Created by"]',
      intro:
        "Search for and Select the creator's name to filter the charts list.",
    },
    {
      element: '[aria-label="Chart type"]',
      intro:
        'Search for and select  the charts type to filter the charts list.',
    },
    {
      element: '[aria-label="Dataset"]',
      intro: 'Search for and select the dataset to filter the charts list.',
    },
    {
      element: '[aria-label="Dashboards"]',
      intro: 'Search for and select a dashboard to filter the charts list',
    },
    {
      element: '[aria-label="Favorite"]',
      intro: 'Filter favorite chart by selecting Yes/No.',
    },
    {
      element: '[aria-label="Certified"]',
      intro: 'Filter Certified chart by selecting Yes/No.',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List/Card View details for all charts',
    },
  ],
  DatasetList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Dataset you are viewing or managing.',
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your dataset using this menu.
      <ul>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple Dashboards Selection at once for Delete/Export bulk actions.</li>
        <li><strong>+ Dataset:</strong> Use this Option to create a new Dataset.</li>
        <li><strong>Import:</strong> Import a dashboards from external sources.</li>
        <br><strong>*Note</strong>:This option required bulk import dashboards data source conectivity/passwords</br>
      </ul>
    `,
    },

    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },
    // {
    //   element: '.css-1kqtfsn-button', // Dashboard add button
    //   intro: 'Click here to create a new dashboard.',
    // },
    // {
    //   element: '[data-test="import-button"]', // Import button
    //   intro: 'Click this button to import a dashboard from external sources.',
    // },
    // {
    //   element: '.superset-list-view.dataset-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },

    {
      element: '.css-1ij993o',
      intro: 'Enter the Dataset name to filter the Dataset list.',
    },
    {
      element: '[aria-label="Owner"]',
      intro:
        "Search for and Select the creator's name to filter the dataset list.",
    },
    {
      element: '[aria-label="Database"]',
      intro:
        'Search for and Select the database name to filter the dataset list.',
    },
    {
      element: '[aria-label="Schema"]',
      intro: 'Search for and Select the Schema to filter the dataset list.',
    },
    {
      element: '[aria-label="Type"]',
      intro: 'Search for and Select the Type to filter the dataset list.',
      position: 'right',
    },
    {
      element: '[aria-label="Certified"]',
      intro: 'Filter Certified dataset by selecting Yes/No.',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List/Card View details for  all dataset',
    },
  ],
  DatabaseList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Database you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `  Navigate through your database using this menu.
      <ul>
      <li><strong>upload file to database:</strong> To Create Dataset , Upload flat files i.e CSV, Columnar (Json), Excel</li>
      <li><strong>+database:</strong> To Create New database</li>
      </ul>

      `,
    },
    // {
    //   element: '.dropdown-menu-links .ant-menu-submenu-title', // "Upload file to database" button
    //   intro: 'Click here to upload files directly to your database.',
    // },
    // {
    //   element: '[data-test="btn-create-database"]', // "Database" button
    //   intro: 'Click here to create a new database.',
    // },
    // {
    //   element: '.superset-list-view.database-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },

    {
      element: '[aria-label="Expose in SQL Lab"]',
      intro: 'Filter Expose in SQL lab dataset by selecting Yes/No.',
      position: 'right',
    },
    {
      element: '[aria-label="allow_run_async"]',
      intro: 'Filter AQE dataset by selecting Yes/No.',
      position: 'right',
    },
    {
      element: '.css-1ij993o',
      intro: 'Enter the Databse name to filter the Database list.',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all database.',
    },
  ],
  Csstemplateslist: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Css Templete you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your Css templates using this menu.
      <ul>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple Css Templete Selection at once for Delete/Export bulk actions.</li>
        <li><strong>+Css Templete:</strong> Use this Option to create a new Css templeate.</li>
      </ul>
    `,
    },
    // {
    //   element: '.css-1kqtfsn-button', // CSS Template button
    //   intro: 'Click here to create or manage your CSS templates.',
    //   position: 'bottom',
    // },
    // {
    //   element: '.css-qmgic2-button', // Bulk Select button
    //   intro: 'Use this button to enable bulk selection for managing multiple items efficiently.',
    //   position: 'bottom',
    // },
    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },

    // {
    //   element: '.superset-list-view.css-templates-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },
    {
      element: '[aria-label="Created by"]',
      intro:
        "Search for and Select the creator's name to filter the Css templates list.",
    },
    {
      element: '.css-1ij993o',
      intro: 'Enter the Css templates name to filter the Css templates list.',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all css templates.',
    },
  ],
  AnnotationLayerList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Annotation layers you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
       Navigate through your Annotation layers using this menu.
      <ul>
      <li><strong>+Annotation layers:</strong> Use this Option to create a new Annotation layers.</li>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple Annotation layers Selection at once for Delete/Export bulk actions.</li>
      </ul>
    `,
    },
    // {
    //   element: '.css-1kqtfsn-button', // CSS Template button
    //   intro: 'Click here to create or manage your CSS templates.',
    //   position: 'bottom',
    // },
    // {
    //   element: '.css-qmgic2-button', // Bulk Select button
    //   intro: 'Use this button to enable bulk selection for managing multiple items efficiently.',
    //   position: 'bottom',
    // },
    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },

    // {
    //   element: '.superset-list-view.annotation-layers-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },

    {
      element: '[aria-label="Created by"]',
      intro:
        "Search for and Select the creator's name to filter the Annotation layers list.",
      position: 'right',
    },
    {
      element: '.css-1ij993o',
      intro:
        'Enter the Annotation layers name to filter the Annotation layers list.',
      position: 'right',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all Annotation layers.',
    },
  ],
  AlertReportList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Alerts & reports you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '[data-test="alert-list"]', // Alerts tab
      intro: 'Click here to view the Alerts list.',
      position: 'bottom',
    },
    {
      element: '[data-test="report-list"]', // Reports tab
      intro: 'Click here to view the Reports list.',
      position: 'bottom',
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your dashboards using this menu.
      <ul>
      <li><strong>+Alerts:</strong> Use this button to create a new Alert.</li>
      <li><strong>Bulk Select Button:</strong> Use this button to select multiple Alerts & reports at once for bulk actions.</li>
      </ul>
    `,
    },
    // {
    //   element: '.css-1kqtfsn-button', // CSS Template button
    //   intro: 'Click here to create Alert report.',
    //   position: 'bottom',
    // },
    // {
    //   element: '.css-qmgic2-button', // Bulk Select button
    //   intro: 'Use this button to enable bulk selection for managing multiple items efficiently.',
    //   position: 'bottom',
    // },
    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },

    // {
    //   element: '.superset-list-view.alerts-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },
    {
      element: '[aria-label="Owner"]',
      intro:
        "Search for and Select the creator's name to filter the Alerts & reports list.",
      position: 'right',
    },
    {
      element: '[aria-label="Created by"]',
      intro:
        "Search for and Select the creator's name to filter the Alerts & reports list.",
      position: 'right',
    },
    {
      element: '[aria-label="Status"]',
      intro:
        "Search for and Select the creator's name to filter the Alerts & reports list.",
      position: 'right',
    },
    {
      element: '.css-1ij993o',
      intro:
        'Enter the Alerts & reports name to filter the Alerts & reports list.',
      position: 'right',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all Alerts & reports.',
    },
  ],
  SavedQueryList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the SQL SavedQuery you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: 'a[href="/savedqueryview/list/"]', // Saved Queries tab
      intro: 'Click here to view your saved queries.',
      position: 'bottom',
    },
    {
      element: 'a[href="/sqllab/history/"]', // Query History tab
      intro: 'Click here to view your query history.',
      position: 'bottom',
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your dashboards using this menu.
      <ul>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple SQL Selection at once for Delete/Export bulk actions.</li>
        <li><strong>+Query:</strong> Use this Option to create a new Query.</li>
        <li><strong>Import:</strong> Import a SQLQuery from external sources.</li>
        <br><strong>*Note</strong>:This option required bulk import SQLQuery data source conectivity/passwords</br>
      </ul>
    `,
    },
    // {
    //   element: '.css-qmgic2-button', // Bulk Select button
    //   intro: 'Use this button to enable bulk selection for managing multiple items efficiently.',
    //   position: 'bottom',

    // },
    // {
    //   element: '.css-bcbd3a-button', // CSS Template button
    //   intro: 'Click here to create Alert report.',
    //   position: 'bottom',
    // },
    // {
    //   element: '[data-test="import-button"]', // Import button
    //   intro: 'Click this button to import a dashboard from external sources.',
    // },
    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },

    // {
    //   element: '.superset-list-view.saved_query-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },

    {
      element: '[aria-label="Database"]',
      intro:
        'Search for and Select the database name to filter the SQL SaveQuery list.',
      position: 'right',
    },
    {
      element: '[aria-label="Schema"]',
      intro:
        'Search for and Select the Schema name to filter the SQL SaveQuery list.',
      position: 'right',
    },

    {
      element: '.css-1ij993o',
      intro:
        'Enter the SQL SaveQuery history name to filter the SQL SaveQuery list.',
      position: 'right',
    },
    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all SQL SaveQuery.',
    },
  ],
  QueryHistoryList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Query history you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: 'a[href="/savedqueryview/list/"]', // Saved Queries tab
      intro: 'Click here to view your Saved Queries.',
      position: 'bottom',
    },
    {
      element: 'a[href="/sqllab/history/"]', // Query History tab
      intro: 'Click here to view your Query history.',
      position: 'bottom',
    },
    // {
    //   element: '.superset-list-view.query-history-list-view .header', // First header inside the specific class
    //   intro: "Search for and Select the State name to filter the SQL Query history list.",
    //   position: 'top',
    // },
    {
      element: '[aria-label="Database"]',
      intro:
        'Search for and Select the Database name to filter the SQL Query history list.',
      position: 'right',
    },
    {
      element: '[aria-label="State"]',
      intro:
        'Search for and Select the State name to filter the SQL Query history list.',
      position: 'right',
    },
    {
      element: '[aria-label="User"]',
      intro:
        'Search for and Select the User to filter the SQL Query history list.',
      position: 'right',
    },
    {
      element: '.css-1ij993o',
      intro:
        'Search for and Select the Time-Range (Start -End Date) name to filter the SQL Query history list.',
      position: 'right',
    },
    {
      element: '.ant-input-affix-wrapper',
      intro: 'Enter the SQL Query name to filter the SQL Query history list.',
      position: 'right',
    },

    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all SQL Query History..',
    },
  ],
  RowLevelSecurityList: [
    {
      element: '.ant-row.menu .header', // Header section containing "Charts"
      intro:
        'This section contains options related to the Row Level Security you are viewing or managing.',
      position: 'bottom', // You can specify where the tooltip appears
    },
    {
      element: '.nav-right', // Whole menu container
      intro: `
      Navigate through your Row Level Security using this menu.
      <ul>
      <li><strong>+Rule:</strong>Click to add a new Row Level Security rule to control data access based on user roles.</li>
      <li><strong>Bulk Select:</strong> Use this Option to Enable multiple Dashboards Selection at once for Delete/Export bulk actions.</li>
      </ul>
    `,
    },
    // {
    //   element: '.css-1kqtfsn-button', // CSS Template button
    //   intro: 'Click here to create or manage your CSS templates.',
    //   position: 'bottom',
    // },
    // {
    //   element: '.css-qmgic2-button', // Bulk Select button
    //   intro: 'Use this button to enable bulk selection for managing multiple items efficiently.',
    //   position: 'bottom',
    // },

    // {
    //   element: '[data-test="bulk-select"]', // Bulk Select button
    //   intro:
    //     'Use this button to select multiple dashboards at once for bulk actions.',
    // },

    // {
    //   element: '.superset-list-view.rls-list-view .header', // First header inside the specific class
    //   intro:
    //     'This is the first header inside the list view. It provides the main title and options to filter or customize your dashboard.',
    //   position: 'top',
    // },
    {
      element: '.ant-input-affix-wrapper.css-1ij993o', // First input field
      intro:
        'Enter the SQL Row Level Security name to filter the Row Level Security list.',
    },
    {
      element: '.ant-select-selector',
      intro:
        'Search for and Select the Filter Type to filter the Row Level Securitylist.',
    },

    {
      element: 'input[name="group_key"]', // Group Key input field
      intro: 'Enter the Group Key to filter the Row Level Security list.',
    },

    {
      element: '.css-1q5fjjd', // Sidebar menu
      intro: ' Display List View details for all Row Level Security list.',
    },
  ],
  Profile: [
    {
      element: '.css-1htg86p',
      intro: 'View and update your profile information.',
      position: 'right',
    },
    {
      element: '.ant-tabs-nav-wrap',
      intro: `Navigate between different sections such as Favorites, Created Content,Recent Activity and seacutiry & access.
        <ul>
          <li><strong>Favorites:</strong>Select the Favorites tab to view dashboards and charts marked as favorites..</li>
          <li><strong>Created Content:</strong>Select the Created Content tab to view dashboards and charts that you have created</li>
          <li><strong>Recent Activity:</strong>Select the Recent Activity tab to view your most recently accessed dashboards and charts.</li>
          <li><strong>Security & Access:</strong> View permissions and roles.</li>
        </ul>`,
      // "position": "bottom"
    },
    // {
    //   "element": ".table-condensed.css-1rigqm4:nth-of-type(1)",
    //   "intro": `View your dashboards and manage them efficiently.
    //   <ul>
    //   <li><strong style="color:#28a745;">Dahsbaord:</strong> Select multiple dashboards at once for bulk actions.</li>
    //   <li><strong style="color:#dc3545;">Creator:</strong> Create a new chart quickly.</li>
    //   <li><strong style="color:#ff9800;">Created:</strong> Review recent interactions.</li>
    //   </ul>`,
    // },
    // {
    //   "element": ".table-condensed.css-1rigqm4:nth-of-type(2)",
    //   "intro": `View your Charts and manage them efficiently.
    //   <ul>
    //   <li><strong style="color:#28a745;">Charts:</strong> Select multiple dashboards at once for bulk actions.</li>
    //   <li><strong style="color:#dc3545;">Creator:</strong> Create a new chart quickly.</li>
    //   <li><strong style="color:#ff9800;">Favorited:</strong> Review recent interactions.</li>
    //   </ul>`,
    //   "position": "bottom"
    // },
  ],
};
