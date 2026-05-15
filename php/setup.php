<?php
/**
 * Job Portal — One-time setup script.
 * Run once from the project root:  php php/setup.php
 */

require_once __DIR__ . '/config.php';

echo "\n";
echo "╔══════════════════════════════════════╗\n";
echo "║      Job Portal — Setup Script       ║\n";
echo "╚══════════════════════════════════════╝\n\n";

$errors = 0;

// ── 1. Ensure data/ directory exists ────────────────────────────────────────
if (!is_dir(DATA_DIR)) {
    if (mkdir(DATA_DIR, 0755, true)) {
        echo "  [OK]  Created:  " . DATA_DIR . "\n";
    } else {
        echo "  [ERR] Cannot create: " . DATA_DIR . "\n";
        $errors++;
    }
} else {
    echo "  [OK]  Exists:   " . DATA_DIR . "\n";
}

// ── 2. Ensure uploads/ directory exists ─────────────────────────────────────
if (!is_dir(UPLOADS_DIR)) {
    if (mkdir(UPLOADS_DIR, 0755, true)) {
        echo "  [OK]  Created:  " . UPLOADS_DIR . "\n";
    } else {
        echo "  [ERR] Cannot create: " . UPLOADS_DIR . "\n";
        $errors++;
    }
} else {
    echo "  [OK]  Exists:   " . UPLOADS_DIR . "\n";
}

// ── 3. Verify jobs.xml is present ───────────────────────────────────────────
if (!file_exists(JOBS_XML_PATH)) {
    echo "  [ERR] Missing:  " . JOBS_XML_PATH . "\n";
    echo "        The data/jobs.xml file must be present before setup.\n";
    $errors++;
} else {
    echo "  [OK]  Found:    " . JOBS_XML_PATH . "\n";
    // Validate it is well-formed XML
    libxml_use_internal_errors(true);
    $xml = simplexml_load_file(JOBS_XML_PATH);
    if ($xml === false) {
        echo "  [ERR] jobs.xml is not well-formed XML!\n";
        foreach (libxml_get_errors() as $err) {
            echo "        " . trim($err->message) . "\n";
        }
        $errors++;
    } else {
        $count = count($xml->job);
        echo "  [OK]  Valid XML — $count job listing(s) found\n";
    }
    libxml_clear_errors();
}

// ── 4. Write recruiter credentials ──────────────────────────────────────────
$defaultUsername = 'recruiter';
$defaultPassword = 'recruiter123';

$credentials = [
    'username'      => $defaultUsername,
    'password_hash' => password_hash($defaultPassword, PASSWORD_BCRYPT),
];

if (file_put_contents(CREDENTIALS_FILE, json_encode($credentials, JSON_PRETTY_PRINT)) !== false) {
    echo "  [OK]  Credentials written to: " . CREDENTIALS_FILE . "\n";
} else {
    echo "  [ERR] Cannot write credentials file: " . CREDENTIALS_FILE . "\n";
    $errors++;
}

// ── Summary ──────────────────────────────────────────────────────────────────
echo "\n";

if ($errors > 0) {
    echo "  Setup finished with $errors error(s). Please fix them and re-run.\n\n";
    exit(1);
}

echo "  Setup complete — no errors.\n\n";
echo "  ┌─────────────────────────────────────┐\n";
echo "  │  Default recruiter credentials:     │\n";
echo "  │    Username : $defaultUsername                 │\n";
echo "  │    Password : $defaultPassword            │\n";
echo "  │                                     │\n";
echo "  │  ⚠  Change these in production!    │\n";
echo "  └─────────────────────────────────────┘\n\n";
echo "  Start the application:\n";
echo "    php -S localhost:8080\n\n";
echo "  Start the Node.js parser service:\n";
echo "    cd node-service && npm install && npm start\n\n";
