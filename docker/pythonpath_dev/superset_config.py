# Licensed to the Apache Software Foundation (ASF) under one
# or more contributor license agreements.  See the NOTICE file
# distributed with this work for additional information
# regarding copyright ownership.  The ASF licenses this file
# to you under the Apache License, Version 2.0 (the
# "License"); you may not use this file except in compliance
# with the License.  You may obtain a copy of the License at
#
#   http://www.apache.org/licenses/LICENSE-2.0
#
# Unless required by applicable law or agreed to in writing,
# software distributed under the License is distributed on an
# "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
# KIND, either express or implied.  See the License for the
# specific language governing permissions and limitations
# under the License.
#
# This file is included in the final Docker image and SHOULD be overridden when
# deploying the image to prod. Settings configured here are intended for use in local
# development environments. Also note that superset_config_docker.py is imported
# as a final step as a means to override "defaults" configured here
#
import logging
import os
import sys
# import tempfile
# user_data_dir = tempfile.mkdtemp()
from celery.schedules import crontab
from flask_caching.backends.filesystemcache import FileSystemCache
from superset.custom_security import CustomSecurityManager
CUSTOM_SECURITY_MANAGER = CustomSecurityManager
from flask import session, Flask
from datetime import timedelta

logger = logging.getLogger()

ip = os.getenv("IP")

DATABASE_DIALECT = os.getenv("DATABASE_DIALECT")
DATABASE_USER = os.getenv("DATABASE_USER")
DATABASE_PASSWORD = os.getenv("DATABASE_PASSWORD")
DATABASE_HOST = os.getenv("DATABASE_HOST")
DATABASE_PORT = os.getenv("DATABASE_PORT")
DATABASE_DB = os.getenv("DATABASE_DB")

EXAMPLES_USER = os.getenv("EXAMPLES_USER")
EXAMPLES_PASSWORD = os.getenv("EXAMPLES_PASSWORD")
EXAMPLES_HOST = os.getenv("EXAMPLES_HOST")
EXAMPLES_PORT = os.getenv("EXAMPLES_PORT")
EXAMPLES_DB = os.getenv("EXAMPLES_DB")

# The SQLAlchemy connection string.
SQLALCHEMY_DATABASE_URI = (
    f"{DATABASE_DIALECT}://"
    f"{DATABASE_USER}:{DATABASE_PASSWORD}@"
    f"{DATABASE_HOST}:{DATABASE_PORT}/{DATABASE_DB}"
)

SQLALCHEMY_EXAMPLES_URI = (
    f"{DATABASE_DIALECT}://"
    f"{EXAMPLES_USER}:{EXAMPLES_PASSWORD}@"
    f"{EXAMPLES_HOST}:{EXAMPLES_PORT}/{EXAMPLES_DB}"
)



REDIS_HOST = os.getenv("REDIS_HOST", "redis")
REDIS_PORT = os.getenv("REDIS_PORT", "6379")
REDIS_CELERY_DB = os.getenv("REDIS_CELERY_DB", "0")
REDIS_RESULTS_DB = os.getenv("REDIS_RESULTS_DB", "1")
REDIS_THUMBNAIL_DB = os.getenv("REDIS_THUMBNAIL_DB", "2")  # Optional but recommended

RESULTS_BACKEND = FileSystemCache("/app/superset_home/sqllab")

CACHE_CONFIG = {
    "CACHE_TYPE": "RedisCache",
    "CACHE_DEFAULT_TIMEOUT": 300,
    "CACHE_KEY_PREFIX": "superset_",
    "CACHE_REDIS_HOST": REDIS_HOST,
    "CACHE_REDIS_PORT": REDIS_PORT,
    "CACHE_REDIS_DB": REDIS_RESULTS_DB,
}
DATA_CACHE_CONFIG = CACHE_CONFIG

ENABLE_CORS = True
TALISMAN_ENABLED = False

class CeleryConfig:
    broker_url = f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_CELERY_DB}"
    imports = (
        "superset.sql_lab",
        "superset.tasks.scheduler",
        "superset.tasks.thumbnails",
        "superset.tasks.cache",
    )
    result_backend = f"redis://{REDIS_HOST}:{REDIS_PORT}/{REDIS_RESULTS_DB}"
    worker_prefetch_multiplier = 1
    task_acks_late = False
    # task_soft_time_limit = 120  # total allowed execution time per task (seconds)
    # task_time_limit = 150  
    beat_schedule = {
        "reports.scheduler": {
            "task": "reports.scheduler",
            "schedule": crontab(minute="*", hour="*"),
        },
        "reports.prune_log": {
            "task": "reports.prune_log",
            "schedule": crontab(minute=10, hour=0),
        },
    }


CELERY_CONFIG = CeleryConfig
SECRET_KEY = "PXpFMYnxyFELavvN4fM4hKWmK8uvV2i1P3GZvG4OQMfMUDEJ1Ux5QYC3"
JWT_SECRET = "4fbeb666c75d7d3aeb14d4413121bd7c1e4a61b808ae8ae2689ee4840a8fcb6c"
PREVIOUS_SECRET_KEY = "PXpFMYnxyFELavvN4fM4hKWmK8uvV2i1P3GZvG4OQMfMUDEJ1Ux5QYC31"
# SQLALCHEMY_DATABASE_URI = 'postgresql+psycopg2://postgres:Cloud#$1110@10.194.92.118:5432/pragyan_bi'
SQLALCHEMY_DATABASE_URI = 'postgresql+psycopg2://postgres:Cloud#$1110@10.194.92.118:5432/pragyanBI_production'

FEATURE_FLAGS = {
    "ALERT_REPORTS": True,
    # "THUMBNAILS": True,
    # "THUMBNAILS_SQLA_LISTENERS": True,
    # "PLAYWRIGHT_REPORTS_AND_THUMBNAILS":True
    }
# # WEBDRIVER_OPTION_ARGS = ["--headless", "--disable-gpu"]
# # Wait time before looking for charts
# SCREENSHOT_SELENIUM_HEADSTART = 5

# # Time to wait for chart animations (default is 1)
# SCREENSHOT_SELENIUM_ANIMATION_WAIT = 5

# # Time to wait for chart containers to load
# # SCREENSHOT_LOAD_WAIT = 30
# SCREENSHOT_LOCATE_WAIT = 30
# SCREENSHOT_REPLACE_UNEXPECTED_ERRORS=True
# SCREENSHOT_LOAD_WAIT = 60  # seconds

# # WEBDRIVER_OPTION_ARGS = [
# #     f"--user-data-dir={tmp_user_data_dir}",
# #     "--no-sandbox",
# #     "--headless",
# #     "--disable-gpu",
# #     "--disable-dev-shm-usage",
# # ]
# # WEBDRIVER_OPTION_ARGS = ['--headless', '--disable-gpu']
# WEBDRIVER_OPTION_ARGS = [
#     "--headless",
#     "--disable-gpu",
#     "--no-sandbox",
#     "--disable-dev-shm-usage",
#     "--user-data-dir=/tmp/chrome-profile"
#     # DON'T add --user-data-dir here
# ]
ALERT_REPORTS_NOTIFICATION_DRY_RUN = True
WEBDRIVER_BASEURL = "http://superset:8088"
# THUMBNAIL_CACHE_CONFIG = {
#     "CACHE_TYPE": "RedisCache",
#     "CACHE_DEFAULT_TIMEOUT": 3600,
#     "CACHE_KEY_PREFIX": "thumbnail_",
#     "CACHE_REDIS_HOST": REDIS_HOST,
#     "CACHE_REDIS_PORT": REDIS_PORT,
#     "CACHE_REDIS_DB": REDIS_THUMBNAIL_DB,  # Use a separate DB for thumbnails
# }
# THUMBNAIL_STORAGE = "superset.utils.thumbnail.FileSystemThumbnail"
# THUMBNAIL_FOLDER = "/app/superset_home/thumbnails"
# WEBDRIVER_TYPE = "chrome"
# WEBDRIVER_WINDOW = {"width": 1920, "height": 1080, "pixel_density": 1.0}

# THUMBNAIL_SELENIUM_USER = "admin"

# The base URL for the email report hyperlinks.
WEBDRIVER_BASEURL_USER_FRIENDLY = WEBDRIVER_BASEURL
SQLLAB_CTAS_NO_LIMIT = True

log_level_text = os.getenv("SUPERSET_LOG_LEVEL", "INFO")
LOG_LEVEL = getattr(logging, log_level_text.upper(), logging.INFO)
# ENABLE_TIME_ROTATE = True

# # Set CSRF settings
# WTF_CSRF_ENABLED = True
# WTF_CSRF_TIME_LIMIT = 3600

# # Enable secure session cookies
# SESSION_COOKIE_SECURE = True

if os.getenv("CYPRESS_CONFIG") == "true":
    # When running the service as a cypress backend, we need to import the config
    # located @ tests/integration_tests/superset_test_config.py
    base_dir = os.path.dirname(__file__)
    module_folder = os.path.abspath(
        os.path.join(base_dir, "../../tests/integration_tests/")
    )
    sys.path.insert(0, module_folder)
    from superset_test_config import *  # noqa

    sys.path.pop(0)


AUTH_ROLE_PUBLIC = None
# session control config starts-> session should be logout within 30 mins
def make_session_permanent():
    ''' Enable maxAge for the cookie 'session' '''
    session.permanent = True

PERMANENT_SESSION_LIFETIME = timedelta(hours=4)
# PERMANENT_SESSION_LIFETIME = timedelta(minutes=2)
SESSION_REFRESH_EACH_REQUEST = True



def FLASK_APP_MUTATOR(app: Flask) -> None:
    app.before_request_funcs.setdefault(None, []).append(make_session_permanent)

FAB_ADD_SECURITY_API = True

#
# Optionally import superset_config_docker.py (which will have been included on
# the PYTHONPATH) in order to allow for local settings to be overridden
#
try:
    import superset_config_docker
    from superset_config_docker import *  # noqa

    logger.info(
        f"Loaded your Docker configuration at " f"[{superset_config_docker.__file__}]"
    )
except ImportError:
    logger.info("Using default Docker config...")
