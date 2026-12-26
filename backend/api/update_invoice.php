<?php

header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

include "../config/database.php";

$input = json_decode(file_get_contents("php://input"), true);

$id = intval($input['id'] ?? 0);
$taxable_value = floatval($input['taxable_value'] ?? 0);
$gst_amount = floatval($input['gst_amount'] ?? 0);
$total_amount = floatval($input['total_amount'] ?? 0);
$is_tax_valid = intval($input['is_tax_valid'] ?? 1);
$review_note = mysqli_real_escape_string($conn, trim($input['review_note'] ?? ''));

if ($id <= 0) {
    echo json_encode([
        "success" => false,
        "message" => "Invalid invoice ID"
    ]);
    exit;
}

$sql = "UPDATE invoices 
        SET taxable_value = $taxable_value,
            gst_amount = $gst_amount,
            total_amount = $total_amount,
            is_tax_valid = $is_tax_valid,
            review_note = '$review_note'
        WHERE id = $id";

if (mysqli_query($conn, $sql)) {
    echo json_encode([
        "success" => true,
        "message" => "Invoice updated successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => mysqli_error($conn)
    ]);
}

mysqli_close($conn);

?>
