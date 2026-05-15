<?php
// Absolute paths — computed relative to this file's location
define('DATA_DIR',          realpath(__DIR__ . '/../data') . DIRECTORY_SEPARATOR);
define('UPLOADS_DIR',       realpath(__DIR__ . '/../uploads') . DIRECTORY_SEPARATOR);
define('JOBS_XML_PATH',     DATA_DIR . 'jobs.xml');
define('APPS_XML_PATH',     DATA_DIR . 'applications.xml');
define('CREDENTIALS_FILE',  DATA_DIR . 'credentials.json');
define('SESSION_NAME',      'job_portal_sess');
