<?php
require '../config/cors.php';
header("Content-Type: application/json");

require __DIR__ . '/../db.php';
require __DIR__ . '/../config/jwt.php';

$user_id = authenticateRequest();

if (!$user_id) {
    echo json_encode(["success" => false, "message" => "Unauthorized"]);
    exit;
}

$today       = date('Y-m-d');
$month_start = date('Y-m-01');

// Trips today
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM trips WHERE user_id=? AND loading_date=?");
$stmt->bind_param("is", $user_id, $today);
$stmt->execute();
$trips_today = $stmt->get_result()->fetch_assoc()['count'] ?? 0;

// Trips this month
$stmt = $conn->prepare("SELECT COUNT(*) as count FROM trips WHERE user_id=? AND loading_date >= ?");
$stmt->bind_param("is", $user_id, $month_start);
$stmt->execute();
$trips_month = $stmt->get_result()->fetch_assoc()['count'] ?? 0;

// Total income
$stmt = $conn->prepare("SELECT COALESCE(SUM(total_amount),0) as total FROM trips WHERE user_id=?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$total_income = (float)$stmt->get_result()->fetch_assoc()['total'];

// Base expenses: office diesel + tolgate + all driver charges
$stmt = $conn->prepare("
    SELECT COALESCE(SUM(
        office_diesel_total +
        tolgate_total +
        driver_beta + driver_office_commission + driver_rto +
        driver_pc + driver_parking + driver_puncher + driver_other +
        driver_loading_charges + driver_unloading_charges +
        driver_tyre_fitting + driver_alignment +
        driver_tyre_powder + driver_mechanical
    ),0) as total
    FROM trips WHERE user_id=?
");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$base_expenses = (float)$stmt->get_result()->fetch_assoc()['total'];

// Owner diesel total from JSON
$owner_diesel = 0;
$stmt = $conn->prepare("
    SELECT tod.owner_diesels
    FROM trip_owner_details tod
    JOIN trips t ON t.id = tod.trip_id
    WHERE t.user_id = ?
");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$owner_rows = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);
foreach ($owner_rows as $o) {
    $dies = $o['owner_diesels'] ? json_decode($o['owner_diesels'], true) : [];
    foreach ($dies ?? [] as $d) $owner_diesel += floatval($d['total'] ?? 0);
}

$total_expenses = $base_expenses + $owner_diesel;
$balance        = $total_income - $total_expenses;

// Recent trips
$stmt = $conn->prepare("
    SELECT loading_date, vehicle_number, loading_point, unloading_point, total_amount
    FROM trips WHERE user_id=? ORDER BY created_at DESC LIMIT 5
");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$recent_trips = $stmt->get_result()->fetch_all(MYSQLI_ASSOC);

// Monthly trips & finance (last 6 months)
$monthly_trips   = [];
$monthly_finance = [];

for ($i = 5; $i >= 0; $i--) {
    $m_start = date('Y-m-01', strtotime("-$i months"));
    $m_end   = date('Y-m-t',  strtotime("-$i months"));
    $label   = date('M',      strtotime("-$i months"));

    $stmt = $conn->prepare("
        SELECT
            COUNT(*) as count,
            COALESCE(SUM(total_amount), 0) as income,
            COALESCE(SUM(
                office_diesel_total +
                tolgate_total +
                driver_beta + driver_office_commission + driver_rto +
                driver_pc + driver_parking + driver_puncher + driver_other +
                driver_loading_charges + driver_unloading_charges +
                driver_tyre_fitting + driver_alignment +
                driver_tyre_powder + driver_mechanical
            ), 0) as base_expenses
        FROM trips
        WHERE user_id=? AND loading_date BETWEEN ? AND ?
    ");
    $stmt->bind_param("iss", $user_id, $m_start, $m_end);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();

    // Owner diesel for this month
    $month_owner_diesel = 0;
    $stmt2 = $conn->prepare("
        SELECT tod.owner_diesels
        FROM trip_owner_details tod
        JOIN trips t ON t.id = tod.trip_id
        WHERE t.user_id=? AND t.loading_date BETWEEN ? AND ?
    ");
    $stmt2->bind_param("iss", $user_id, $m_start, $m_end);
    $stmt2->execute();
    $orows = $stmt2->get_result()->fetch_all(MYSQLI_ASSOC);
    foreach ($orows as $o) {
        $dies = $o['owner_diesels'] ? json_decode($o['owner_diesels'], true) : [];
        foreach ($dies ?? [] as $d) $month_owner_diesel += floatval($d['total'] ?? 0);
    }

    $monthly_trips[]   = ['month' => $label, 'count' => (int)$row['count']];
    $monthly_finance[] = [
        'month'    => $label,
        'income'   => (float)$row['income'],
        'expenses' => (float)$row['base_expenses'] + $month_owner_diesel,
    ];
}

echo json_encode([
    "success" => true,
    "stats"   => [
        "trips_today"    => (int)$trips_today,
        "trips_month"    => (int)$trips_month,
        "total_income"   => $total_income,
        "total_expenses" => $total_expenses,
        "balance"        => $balance,
    ],
    "recent_trips"    => $recent_trips,
    "monthly_trips"   => $monthly_trips,
    "monthly_finance" => $monthly_finance,
]);
