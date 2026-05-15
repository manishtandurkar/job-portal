<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/xml-handler.php';

session_name(SESSION_NAME);
session_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$handler = new XmlHandler();
$method  = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    // Recruiter-only: view applications for a specific job
    if (empty($_SESSION['logged_in'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized']);
        exit;
    }
    $jobId = isset($_GET['job_id']) ? (int)$_GET['job_id'] : 0;
    if (!$jobId) {
        http_response_code(400);
        echo json_encode(['error' => 'job_id is required']);
        exit;
    }
    echo json_encode($handler->getApplicationsByJob($jobId));
    exit;
}

if ($method === 'POST') {
    // Anyone can submit an application
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    // Validate required fields
    $required = ['job_id', 'name', 'email'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            exit;
        }
    }

    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid email address']);
        exit;
    }

    // Handle optional resume file upload (.txt only)
    $resumeText = strip_tags($data['resume_text'] ?? '');
    if (!empty($_FILES['resume']['tmp_name'])) {
        $file = $_FILES['resume'];
        $mimeOk = in_array($file['type'], ['text/plain', 'application/octet-stream'], true);
        $extOk  = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION)) === 'txt';
        if (!$mimeOk || !$extOk) {
            http_response_code(400);
            echo json_encode(['error' => 'Only .txt resume files are accepted']);
            exit;
        }
        $filename = 'resume_' . uniqid() . '.txt';
        $dest     = UPLOADS_DIR . $filename;
        if (move_uploaded_file($file['tmp_name'], $dest)) {
            $resumeText = file_get_contents($dest);
        }
    }

    $skills = $data['skills'] ?? [];
    if (is_string($skills)) {
        $skills = array_filter(array_map('trim', explode(',', $skills)));
    }

    $sanitized = [
        'job_id'      => (int)$data['job_id'],
        'name'        => strip_tags(trim($data['name'])),
        'email'       => filter_var($data['email'], FILTER_SANITIZE_EMAIL),
        'phone'       => strip_tags(trim($data['phone'] ?? '')),
        'skills'      => array_map('strip_tags', (array)$skills),
        'experience'  => (int)($data['experience'] ?? 0),
        'resume_text' => $resumeText,
    ];

    if ($handler->saveApplication($sanitized)) {
        echo json_encode(['success' => true, 'message' => 'Application submitted successfully!']);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save application. Please try again.']);
    }
    exit;
}

http_response_code(405);
echo json_encode(['error' => 'Method not allowed']);
