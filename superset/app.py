# # Licensed to the Apache Software Foundation (ASF) under one
# # or more contributor license agreements.  See the NOTICE file
# # distributed with this work for additional information
# # regarding copyright ownership.  The ASF licenses this file
# # to you under the Apache License, Version 2.0 (the
# # "License"); you may not use this file except in compliance
# # with the License.  You may obtain a copy of the License at
# #
# #   http://www.apache.org/licenses/LICENSE-2.0
# #
# # Unless required by applicable law or agreed to in writing,
# # software distributed under the License is distributed on an
# # "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
# # KIND, either express or implied.  See the License for the
# # specific language governing permissions and limitations
# # under the License.

# import logging
# import os
# from typing import Optional

# from flask import Flask

# from superset.initialization import SupersetAppInitializer

# logger = logging.getLogger(__name__)


# def create_app(superset_config_module: Optional[str] = None) -> Flask:
#     app = SupersetApp(__name__)

#     try:
#         # Allow user to override our config completely
#         config_module = superset_config_module or os.environ.get(
#             "SUPERSET_CONFIG", "superset.config"
#         )
#         app.config.from_object(config_module)

#         app_initializer = app.config.get("APP_INITIALIZER", SupersetAppInitializer)(app)
#         app_initializer.init_app()

#         return app

#     # Make sure that bootstrap errors ALWAYS get logged
#     except Exception:
#         logger.exception("Failed to create app")
#         raise


# class SupersetApp(Flask):
#     pass








import os
from typing import Optional
from flask import Blueprint, Flask, session, render_template, send_from_directory, redirect, request,g
from superset.initialization import SupersetAppInitializer
from superset.utils.core import get_user_id

import logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger(__name__)

app = Flask(__name__, template_folder='templates',static_folder="static")
indexpage = Blueprint("my_blueprint", __name__, template_folder='templates', static_folder="static")

def create_app(superset_config_module: Optional[str] = None) -> Flask:
    app = SupersetApp(__name__)
    # app = Flask(__name__, static_folder=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static/assets'))

    try:
        @app.route('/')
        def serve_react_app():
            user_id = get_user_id()
            if user_id != None:
                return redirect('/superset/welcome/')
            else:
                return render_template('index.html')

        @app.route('/<path:path>')
        def serve_static_files(path):
            # Serve static files (like JS, CSS) directly
            if path and (path.startswith('static/') or '.' in path):
                return send_from_directory(app.static_folder, path)
            # Serve the React app for all other routes
            return render_template('index.html')
            
        # Allow user to override our config completely
        config_module = superset_config_module or os.environ.get(
            "SUPERSET_CONFIG", "superset.config"
        )
        app.config.from_object(config_module)
        app_initializer = app.config.get("APP_INITIALIZER", SupersetAppInitializer)(app)
        app_initializer.init_app()
            
        @app.route("/login", methods=['GET', 'POST'])
        def login():
            if request.method == 'GET':
                # Perform login logic here
                # If login is successful, redirect to the dashboard page
                session.pop('_flashes', None)
                return redirect('/superset/welcome/')
            else:
                # Clear any flashed messages for the login page
                session.pop('_flashes', None)
                # Render the login template without displaying flashed messages
                return redirect('/superset/welcome/')  
        # Register the blueprint
        app.register_blueprint(indexpage)         
        return app

    # Make sure that bootstrap errors ALWAYS get logged
    except Exception as ex:
        logger.exception("Failed to create app")
        raise ex

class SupersetApp(Flask):
    pass