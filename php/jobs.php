<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/xml-handler.php';

session_name(SESSION_NAME);
session_start();

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$handler = new XmlHandler();
$method  = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        handleGet($handler);
        break;
    case 'POST':
        requireAuth();
        handlePost($handler);
        break;
    case 'PUT':
        requireAuth();
        handlePut($handler);
        break;
    case 'DELETE':
        requireAuth();
        handleDelete($handler);
        break;
    default:
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
}

function requireAuth(): void
{
    if (empty($_SESSION['logged_in'])) {
        http_response_code(401);
        echo json_encode(['error' => 'Unauthorized — recruiter login required']);
        exit;
    }
}

function handleGet(XmlHandler $handler): void
{
    $id = isset($_GET['id']) ? (int)$_GET['id'] : null;

    if ($id) {
        $job = $handler->getJobById($id);
        if ($job) {
            echo json_encode($job);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Job not found']);
        }
        return;
    }

    $jobs = $handler->getAllJobs();

    // Filter by search query
    $search = strtolower(trim($_GET['search'] ?? ''));
    if ($search !== '') {
        $words = preg_split('/\s+/', $search, -1, PREG_SPLIT_NO_EMPTY);
        $jobs = array_values(array_filter($jobs, function ($job) use ($words) {
            $haystack = strtolower($job['title'] . ' ' . $job['company'] . ' ' . $job['description']);
            foreach ($words as $word) {
                if (strpos($haystack, $word) === false) return false;
            }
            return true;
        }));
    }

    // Filter by location
    $location = strtolower(trim($_GET['location'] ?? ''));
    if ($location !== '') {
        $jobs = array_values(array_filter($jobs, fn($j) => stripos($j['location'], $location) !== false));
    }

    // Filter by employment type
    $type = strtolower(trim($_GET['type'] ?? ''));
    if ($type !== '') {
        $jobs = array_values(array_filter($jobs, fn($j) => strtolower($j['type']) === $type));
    }

    // Filter by salary range
    $minSalary = (int)($_GET['min_salary'] ?? 0);
    $maxSalary = (int)($_GET['max_salary'] ?? 0);
    if ($minSalary > 0) {
        $jobs = array_values(array_filter($jobs, fn($j) => $j['salary'] >= $minSalary));
    }
    if ($maxSalary > 0) {
        $jobs = array_values(array_filter($jobs, fn($j) => $j['salary'] <= $maxSalary));
    }

    echo json_encode($jobs);
}

function handlePost(XmlHandler $handler): void
{
    $data = json_decode(file_get_contents('php://input'), true) ?? $_POST;

    $required = ['title', 'company', 'location', 'type', 'description'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Field '$field' is required"]);
            return;
        }
    }

    $sanitized = sanitizeJobData($data);
    $newId = $handler->addJob($sanitized);

    if ($newId !== false) {
        http_response_code(201);
        echo json_encode(['success' => true, 'id' => $newId]);
    } else {
        http_response_code(500);
        echo json_encode(['error' => 'Failed to save job listing']);
    }
}

function handlePut(XmlHandler $handler): void
{
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Job ID required']);
        return;
    }

    $data = json_decode(file_get_contents('php://input'), true);
    if (!$data) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON body']);
        return;
    }

    $sanitized = sanitizeJobData($data);
    if ($handler->updateJob($id, $sanitized)) {
        echo json_encode(['success' => true]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Job not found or update failed']);
    }
}

function handleDelete(XmlHandler $handler): void
{
    $id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
    if (!$id) {
        http_response_code(400);
        echo json_encode(['error' => 'Job ID required']);
        return;
    }

    if ($handler->deleteJob($id)) {
        echo json_encode(['success' => true]);
    } else {
        http_response_code(404);
        echo json_encode(['error' => 'Job not found']);
    }
}

function sanitizeJobData(array $data): array
{
    $allowedCurrencies = ['INR', 'USD'];
    $currency = strtoupper(trim($data['currency'] ?? 'INR'));
    return [
        'title'       => strip_tags(trim($data['title']       ?? '')),
        'company'     => strip_tags(trim($data['company']     ?? '')),
        'location'    => strip_tags(trim($data['location']    ?? '')),
        'type'        => strip_tags(trim($data['type']        ?? '')),
        'salary'      => max(0, (int)($data['salary']         ?? 0)),
        'currency'    => in_array($currency, $allowedCurrencies, true) ? $currency : 'INR',
        'description' => strip_tags(trim($data['description'] ?? '')),
    ];
}
