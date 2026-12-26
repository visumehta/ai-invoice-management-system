<?php

error_reporting(E_ALL);
ini_set('display_errors', 1);

header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Preflight OPTIONS request handle karva (Angular CORS mate)
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include "../config/config.php";
include "../config/database.php";

if (empty($gemini_api_key)) {
    echo json_encode([
        "success" => false,
        "message" => "Gemini API key is not configured"
    ]);
    exit;
}

// 1. Angular mathi user no sawal vacho
$input = json_decode(file_get_contents("php://input"), true);
$question = trim($input["question"] ?? "");

if ($question === "") {
    echo json_encode([
        "success" => false,
        "message" => "Question is required"
    ]);
    exit;
}

// 2. MySQL mathi latest invoices fetch karo (tamara exact column names sathe)
$sql = "SELECT 
          *
        FROM invoices
        ORDER BY id DESC
        LIMIT 100";

$result = mysqli_query($conn, $sql);
$invoices = [];

if ($result && mysqli_num_rows($result) > 0) {
    while ($row = mysqli_fetch_assoc($result)) {
        unset($row['ai_raw_response']); // Duplicate moti JSON string hatavi didhi
        $invoices[] = $row;
    }
}

// Temporary check: if still empty, see row count
// $dbNameRes = mysqli_query($conn, "SELECT DATABASE() AS db_name");
// $dbNameRow = mysqli_fetch_assoc($dbNameRes);

// if (empty($invoices)) {
//     echo json_encode([
//         "success" => false,
//         "message" => "0 rows in database: " . ($dbNameRow['db_name'] ?? 'unknown')
//     ]);
//     exit;
// }
// $tablesRes = mysqli_query($conn, "SHOW TABLES");
// $tables = [];
// while ($t = mysqli_fetch_row($tablesRes)) {
//     $tables[] = $t[0];
// }
// echo json_encode([
//     "success" => false,
//     "message" => "0 rows in invoices. Tables in ai_invoice_db: " . implode(", ", $tables)
// ]);
// exit;


// if (empty($invoices)) {
//     echo json_encode([
//         "success" => false,
//         "message" => "Query ran fine, but 0 rows returned from invoices table."
//     ]);
//     exit;
// }

$invoicesJson = json_encode($invoices);

// 3. Gemini API mate Context-Aware Prompt (Structured RAG)
$prompt = "You are a helpful financial invoice assistant.
Answer the user's question strictly using the JSON invoice records below.

Rules:
- Perform accurate math (sum, count, average) when asked.
- Always cite specific Invoice Numbers (e.g., INV-123) as proof.
- If the answer cannot be found in the records, say clearly that you don't have that information.
- Keep the answer concise, clear, and easy to read.

Invoice Records (JSON):
$invoicesJson

User Question:
$question";

// 4. Gemini API call (tamari pdf_test.php na same header & cacert setup sathe)
$url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent";

$data = [
    "contents" => [
        [
            "parts" => [
                ["text" => $prompt]
            ]
        ]
    ]
];

$maxRetries = 3;
$response = false;
$http_code = 0;

for ($attempt = 1; $attempt <= $maxRetries; $attempt++) {
    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_CAINFO, "C:\\wamp64\\bin\\apache\\apache2.4.46\\bin\\cacert.pem");
    curl_setopt($ch, CURLOPT_HTTPHEADER, [
        "Content-Type: application/json",
        "x-goog-api-key: " . $gemini_api_key
    ]);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($data));

    $response = curl_exec($ch);

    if ($response === false) {
        $err = curl_error($ch);
        curl_close($ch);
        if ($attempt < $maxRetries) {
            sleep(2);
            continue;
        }
        echo json_encode([
            "success" => false,
            "message" => "cURL error: " . $err
        ]);
        exit;
    }

    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($http_code === 200) {
        break;
    }

    // Retry on temporary server errors (500, 502, 503, 504)
    if (in_array($http_code, [500, 502, 503, 504]) && $attempt < $maxRetries) {
        sleep(2);
        continue;
    }

    break;
}

$gemini_response = json_decode($response, true);
$answer = $gemini_response["candidates"][0]["content"]["parts"][0]["text"] ?? "No response from AI.";

echo json_encode([
    "success" => true,
    "answer" => $answer
]);
