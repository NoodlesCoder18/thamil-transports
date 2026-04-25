<?php
require '../config/cors.php';
header("Content-Type: application/json");
include '../db.php';
require '../config/jwt.php';

$user_id = authenticateRequest();
$method  = $_SERVER['REQUEST_METHOD'];
$data    = json_decode(file_get_contents("php://input"), true);

function upsertDriver($conn, $user_id, $name, $mobile) {
    if (!$name) return 'NULL';
    $n = $conn->real_escape_string($name);
    $m = $conn->real_escape_string($mobile);
    $r = $conn->query("SELECT id FROM drivers WHERE user_id = $user_id AND name = '$n' AND phone = '$m' LIMIT 1");
    if ($r && $r->num_rows > 0) return (int)$r->fetch_assoc()['id'];
    $conn->query("INSERT INTO drivers (user_id, name, phone) VALUES ($user_id, '$n', '$m')");
    return $conn->insert_id ?: 'NULL';
}

if ($method === 'GET') {
    $page    = max(1, (int)($_GET['page']  ?? 1));
    $limit   = max(1, (int)($_GET['limit'] ?? 10));
    $offset  = ($page - 1) * $limit;
    $vehicle = trim($_GET['vehicle'] ?? '');
    $office  = trim($_GET['office']  ?? '');
    $from    = trim($_GET['from']    ?? '');
    $to      = trim($_GET['to']      ?? '');
    $search  = trim($_GET['search']  ?? '');

    $where = "WHERE t.user_id = $user_id";
    if ($vehicle) $where .= " AND t.vehicle_number = '" . $conn->real_escape_string($vehicle) . "'";
    if ($office)  $where .= " AND t.office_name = '" . $conn->real_escape_string($office) . "'";
    if ($from)    $where .= " AND t.loading_date >= '" . $conn->real_escape_string($from) . "'";
    if ($to)      $where .= " AND t.loading_date <= '" . $conn->real_escape_string($to) . "'";
    if ($search) {
        $like = $conn->real_escape_string("%$search%");
        $where .= " AND (t.gc_number LIKE '$like' OR t.office_name LIKE '$like' OR t.loading_point LIKE '$like' OR t.unloading_point LIKE '$like')";
    }

    $total = (int)$conn->query("SELECT COUNT(*) as total FROM trips t $where")->fetch_assoc()['total'];
    $rows  = $conn->query("SELECT t.*, d.name as driver_name, d.phone as driver_mobile
                           FROM trips t
                           LEFT JOIN drivers d ON d.id = t.driver_id
                           $where ORDER BY t.created_at DESC LIMIT $offset, $limit")->fetch_all(MYSQLI_ASSOC);

    foreach ($rows as &$row) {
        $tid = (int)$row['id'];

        $raw = $row['office_advances'] ?? null;
        $row['office_advances'] = $raw ? (json_decode($raw, true) ?: []) : [];

        $owners = $conn->query("SELECT * FROM trip_owner_details WHERE trip_id = $tid ORDER BY id")->fetch_all(MYSQLI_ASSOC);
        $row['owner_details'] = array_map(function($o) {
            return [
                'owner_advances'     => $o['owner_advances'] ? (json_decode($o['owner_advances'], true) ?: []) : [],
                'owner_diesels'      => $o['owner_diesels']  ? (json_decode($o['owner_diesels'],  true) ?: []) : [],
                'owner_tank_full'    => (bool)($o['owner_tank_full'] ?? false),
                'owner_tank_full_km' => $o['owner_tank_full_km'] ?? '',
            ];
        }, $owners);

        if (empty($row['owner_details'])) {
            $row['owner_details'] = [['owner_advances' => [], 'owner_diesels' => [], 'owner_tank_full' => false, 'owner_tank_full_km' => '']];
        }

        $row['driver_name']              = $row['driver_name']   ?? '';
        $row['driver_mobile']            = $row['driver_mobile'] ?? '';
        $row['full_amount_received']     = (bool)$row['full_amount_received'];
        $row['office_tank_full']         = (bool)$row['office_tank_full'];
        $row['driver_office_commission'] = $row['driver_office_commission'] ?? 0;
    }
    unset($row);

    $vehicles = array_column(
        $conn->query("SELECT DISTINCT vehicle_number FROM trips WHERE user_id = $user_id ORDER BY vehicle_number")->fetch_all(MYSQLI_ASSOC),
        'vehicle_number'
    );
    $office_names = array_column(
        $conn->query("SELECT DISTINCT office_name FROM trips WHERE user_id = $user_id AND office_name != '' ORDER BY office_name")->fetch_all(MYSQLI_ASSOC),
        'office_name'
    );

    echo json_encode([
        "success"      => true,
        "trips"        => $rows,
        "total"        => $total,
        "page"         => $page,
        "pages"        => (int)ceil($total / $limit),
        "vehicles"     => $vehicles,
        "office_names" => $office_names,
    ]);

} elseif ($method === 'POST') {
    $conn->begin_transaction();
    try {
        $vn        = $conn->real_escape_string($data['vehicle_number'] ?? $data['vehicleNumber'] ?? '');
        $otf       = (int)($data['office_tank_full'] ?? 0);
        $far       = (int)($data['full_amount_received'] ?? 0);
        $otkm      = $conn->real_escape_string($data['office_tank_full_km'] ?? '');
        $crn       = $conn->real_escape_string($data['courier_ref_number'] ?? '');
        $cd        = !empty($data['courier_date']) ? "'" . $conn->real_escape_string($data['courier_date']) . "'" : 'NULL';
        $oa        = $conn->real_escape_string(json_encode(is_array($data['office_advances'] ?? null) ? $data['office_advances'] : []));
        $tt        = floatval($data['tolgate_total'] ?? 0);
        $driver_id = upsertDriver($conn, $user_id, $data['driver_name'] ?? '', $data['driver_mobile'] ?? '');

        $q = "INSERT INTO trips (
            user_id, loading_date, unloading_date, vehicle_number, gc_number, office_name,
            material, loading_point, unloading_point, loading_weight, unloading_weight,
            rate, total_amount, office_commission, office_advances,
            office_diesel_liter, office_diesel_rate, office_diesel_total,
            office_balance, office_tank_full, office_tank_full_km,
            driver_id,
            driver_beta, driver_office_commission, driver_rto, driver_pc, driver_parking, driver_puncher, driver_other,
            driver_loading_charges, driver_unloading_charges, driver_tyre_fitting,
            driver_alignment, driver_tyre_powder, driver_mechanical,
            tolgate_total, courier_date, courier_ref_number,
            amount_received, balance_amount, full_amount_received
        ) VALUES (
            $user_id,
            '" . $conn->real_escape_string($data['loading_date'])    . "',
            '" . $conn->real_escape_string($data['unloading_date'])  . "',
            '$vn',
            '" . $conn->real_escape_string($data['gc_number'])       . "',
            '" . $conn->real_escape_string($data['office_name'])     . "',
            '" . $conn->real_escape_string($data['material'])        . "',
            '" . $conn->real_escape_string($data['loading_point'])   . "',
            '" . $conn->real_escape_string($data['unloading_point']) . "',
            " . floatval($data['loading_weight'])    . ",
            " . floatval($data['unloading_weight'])  . ",
            " . floatval($data['rate'])              . ",
            " . floatval($data['total_amount'])      . ",
            " . floatval($data['office_commission']) . ",
            '$oa',
            " . floatval($data['office_diesel_liter'])  . ",
            " . floatval($data['office_diesel_rate'])   . ",
            " . floatval($data['office_diesel_total'])  . ",
            " . floatval($data['office_balance'])       . ",
            $otf, '$otkm',
            $driver_id,
            " . floatval($data['driver_beta'])                  . ",
            " . floatval($data['driver_office_commission'] ?? 0) . ",
            " . floatval($data['driver_rto'])               . ",
            " . floatval($data['driver_pc'])                . ",
            " . floatval($data['driver_parking'])           . ",
            " . floatval($data['driver_puncher'])           . ",
            " . floatval($data['driver_other'])             . ",
            " . floatval($data['driver_loading_charges'])   . ",
            " . floatval($data['driver_unloading_charges']) . ",
            " . floatval($data['driver_tyre_fitting'])      . ",
            " . floatval($data['driver_alignment'])         . ",
            " . floatval($data['driver_tyre_powder'])       . ",
            " . floatval($data['driver_mechanical'])        . ",
            $tt, $cd, '$crn',
            " . floatval($data['amount_received']) . ",
            " . floatval($data['balance_amount'])  . ",
            $far
        )";

        if (!$conn->query($q)) throw new Exception($conn->error);
        $trip_id = $conn->insert_id;

        foreach ($data['owner_details'] ?? [] as $o) {
            $adv   = $conn->real_escape_string(json_encode(is_array($o['owner_advances'] ?? null) ? $o['owner_advances'] : []));
            $die   = $conn->real_escape_string(json_encode(is_array($o['owner_diesels']  ?? null) ? $o['owner_diesels']  : []));
            $otf2  = (int)($o['owner_tank_full'] ?? 0);
            $otkm2 = $conn->real_escape_string($o['owner_tank_full_km'] ?? '');
            if (!$conn->query("INSERT INTO trip_owner_details (trip_id, owner_advances, owner_diesels, owner_tank_full, owner_tank_full_km) VALUES ($trip_id, '$adv', '$die', $otf2, '$otkm2')"))
                throw new Exception($conn->error);
        }

        $conn->commit();
        echo json_encode(["success" => true, "message" => "Trip saved successfully", "id" => $trip_id]);

    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(["success" => false, "message" => $e->getMessage()]);
    }

} elseif ($method === 'PUT') {
    $conn->begin_transaction();
    try {
        $id        = (int)$data['id'];
        $vn        = $conn->real_escape_string($data['vehicle_number'] ?? $data['vehicleNumber'] ?? '');
        $otf       = (int)($data['office_tank_full'] ?? 0);
        $far       = (int)($data['full_amount_received'] ?? 0);
        $otkm      = $conn->real_escape_string($data['office_tank_full_km'] ?? '');
        $crn       = $conn->real_escape_string($data['courier_ref_number'] ?? '');
        $cd        = !empty($data['courier_date']) ? "'" . $conn->real_escape_string($data['courier_date']) . "'" : 'NULL';
        $oa        = $conn->real_escape_string(json_encode(is_array($data['office_advances'] ?? null) ? $data['office_advances'] : []));
        $tt        = floatval($data['tolgate_total'] ?? 0);
        $driver_id = upsertDriver($conn, $user_id, $data['driver_name'] ?? '', $data['driver_mobile'] ?? '');

        $q = "UPDATE trips SET
            loading_date    = '" . $conn->real_escape_string($data['loading_date'])    . "',
            unloading_date  = '" . $conn->real_escape_string($data['unloading_date'])  . "',
            vehicle_number  = '$vn',
            gc_number       = '" . $conn->real_escape_string($data['gc_number'])       . "',
            office_name     = '" . $conn->real_escape_string($data['office_name'])     . "',
            material        = '" . $conn->real_escape_string($data['material'])        . "',
            loading_point   = '" . $conn->real_escape_string($data['loading_point'])   . "',
            unloading_point = '" . $conn->real_escape_string($data['unloading_point']) . "',
            loading_weight   = " . floatval($data['loading_weight'])    . ",
            unloading_weight = " . floatval($data['unloading_weight'])  . ",
            rate             = " . floatval($data['rate'])              . ",
            total_amount     = " . floatval($data['total_amount'])      . ",
            office_commission= " . floatval($data['office_commission']) . ",
            office_advances  = '$oa',
            office_diesel_liter  = " . floatval($data['office_diesel_liter'])  . ",
            office_diesel_rate   = " . floatval($data['office_diesel_rate'])   . ",
            office_diesel_total  = " . floatval($data['office_diesel_total'])  . ",
            office_balance       = " . floatval($data['office_balance'])       . ",
            office_tank_full     = $otf,
            office_tank_full_km  = '$otkm',
            driver_id      = $driver_id,
            driver_beta                  = " . floatval($data['driver_beta'])                  . ",
            driver_office_commission     = " . floatval($data['driver_office_commission'] ?? 0) . ",
            driver_rto               = " . floatval($data['driver_rto'])               . ",
            driver_pc                = " . floatval($data['driver_pc'])                . ",
            driver_parking           = " . floatval($data['driver_parking'])           . ",
            driver_puncher           = " . floatval($data['driver_puncher'])           . ",
            driver_other             = " . floatval($data['driver_other'])             . ",
            driver_loading_charges   = " . floatval($data['driver_loading_charges'])   . ",
            driver_unloading_charges = " . floatval($data['driver_unloading_charges']) . ",
            driver_tyre_fitting      = " . floatval($data['driver_tyre_fitting'])      . ",
            driver_alignment         = " . floatval($data['driver_alignment'])         . ",
            driver_tyre_powder       = " . floatval($data['driver_tyre_powder'])       . ",
            driver_mechanical        = " . floatval($data['driver_mechanical'])        . ",
            tolgate_total        = $tt,
            courier_date         = $cd,
            courier_ref_number   = '$crn',
            amount_received      = " . floatval($data['amount_received']) . ",
            balance_amount       = " . floatval($data['balance_amount'])  . ",
            full_amount_received = $far
            WHERE id = $id AND user_id = $user_id";

        if (!$conn->query($q)) throw new Exception($conn->error);

        $conn->query("DELETE FROM trip_owner_details WHERE trip_id = $id");
        foreach ($data['owner_details'] ?? [] as $o) {
            $adv   = $conn->real_escape_string(json_encode(is_array($o['owner_advances'] ?? null) ? $o['owner_advances'] : []));
            $die   = $conn->real_escape_string(json_encode(is_array($o['owner_diesels']  ?? null) ? $o['owner_diesels']  : []));
            $otf2  = (int)($o['owner_tank_full'] ?? 0);
            $otkm2 = $conn->real_escape_string($o['owner_tank_full_km'] ?? '');
            if (!$conn->query("INSERT INTO trip_owner_details (trip_id, owner_advances, owner_diesels, owner_tank_full, owner_tank_full_km) VALUES ($id, '$adv', '$die', $otf2, '$otkm2')"))
                throw new Exception($conn->error);
        }

        $conn->commit();
        echo json_encode(["success" => true, "message" => "Trip updated successfully"]);

    } catch (Exception $e) {
        $conn->rollback();
        echo json_encode(["success" => false, "message" => $e->getMessage()]);
    }

} elseif ($method === 'DELETE') {
    $id = (int)($data['id'] ?? 0);
    $conn->query("DELETE FROM trips WHERE id = $id AND user_id = $user_id");
    echo json_encode($conn->affected_rows > 0
        ? ["success" => true,  "message" => "Trip deleted successfully"]
        : ["success" => false, "message" => "Trip not found"]
    );
}
