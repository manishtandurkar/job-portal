<?php
require_once __DIR__ . '/config.php';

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

$action = $_GET['action'] ?? '';

switch ($action) {
    case 'login':
        handleLogin();
        break;
    case 'logout':
        handleLogout();
        break;
    case 'check':
        checkAuth();
        break;
    default:
        http_response_code(400);
        echo json_encode(['error' => 'Invalid action. Use: login, logout, check']);
}

function handleLogin(): void
{
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'POST required']);
        return;
    }

    $username = trim($_POST['username'] ?? '');
    $password = $_POST['password'] ?? '';
    $remember = !empty($_POST['remember']);

    if ($username === '' || $password === '') {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'Username and password are required']);
        return;
    }

    if (!file_exists(CREDENTIALS_FILE)) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error'   => 'Setup not complete. Run: php php/setup.php',
        ]);
        return;
    }

    $creds = json_decode(file_get_contents(CREDENTIALS_FILE), true);

    if (
        $username === $creds['username'] &&
        password_verify($password, $creds['password_hash'])
    ) {
        session_regenerate_id(true);
        $_SESSION['logged_in'] = true;
        $_SESSION['recruiter'] = $username;

        if ($remember) {
            // Store a secure token so the session survives browser restarts
            $token = bin2hex(random_bytes(32));
            setcookie('remember_token', $token, [
                'expires'  => time() + 7 * 24 * 60 * 60,
                'path'     => '/',
                'httponly' => true,
                'samesite' => 'Lax',
            ]);
            $_SESSION['remember_token'] = $token;
        }

        echo json_encode(['success' => true, 'username' => $username]);
    } else {
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Invalid username or password']);
    }
}

function handleLogout(): void
{
    $_SESSION = [];
    if (isset($_COOKIE[session_name()])) {
        setcookie(session_name(), '', time() - 3600, '/');
    }
    setcookie('remember_token', '', time() - 3600, '/');
    session_destroy();
    echo json_encode(['success' => true]);
}

function checkAuth(): void
{
    $loggedIn = !empty($_SESSION['logged_in']);
    echo json_encode([
        'logged_in' => $loggedIn,
        'username'  => $loggedIn ? $_SESSION['recruiter'] : null,
    ]);
}
