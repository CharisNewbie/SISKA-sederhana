<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit;
}

$host = "localhost";
$user = "root";
$pass = "root";
$dbname = "db_universitas";
$port = 3306;

$conn = new mysqli($host, $user, $pass, $dbname, $port);
$conn->set_charset("utf8mb4");

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Koneksi database gagal: " . $conn->connect_error]);
    exit;
}

$method = $_SERVER["REQUEST_METHOD"];

switch ($method) {
    case "GET":
        handleGet($conn);
        break;
    case "POST":
        handlePost($conn);
        break;
    case "PUT":
        handlePut($conn);
        break;
    case "DELETE":
        handleDelete($conn);
        break;
    default:
        http_response_code(405);
        echo json_encode(["status" => "error", "message" => "Metode tidak diizinkan"]);
}

$conn->close();

function handleGet($conn) {
    if (isset($_GET["id"])) {
        $id = intval($_GET["id"]);
        $stmt = $conn->prepare("SELECT * FROM mahasiswa WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();
        $data = $result->fetch_assoc();

        if ($data) {
            echo json_encode(["status" => "success", "data" => $data]);
        } else {
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "Data mahasiswa tidak ditemukan"]);
        }
        $stmt->close();
        return;
    }

    $query = isset($_GET["q"]) ? trim($_GET["q"]) : "";

    if ($query !== "") {
        $keyword = "%" . $query . "%";
        $stmt = $conn->prepare("SELECT * FROM mahasiswa WHERE nim LIKE ? OR nama LIKE ? ORDER BY nama ASC");
        $stmt->bind_param("ss", $keyword, $keyword);
    } else {
        $stmt = $conn->prepare("SELECT * FROM mahasiswa ORDER BY nama ASC");
    }

    $stmt->execute();
    $result = $stmt->get_result();
    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    $stmt->close();

    echo json_encode(["status" => "success", "data" => $data]);
}

function handlePost($conn) {
    $input = json_decode(file_get_contents("php://input"), true);
    if (!$input) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Data input tidak valid"]);
        return;
    }

    $nim = isset($input["nim"]) ? trim($input["nim"]) : "";
    $nama = isset($input["nama"]) ? trim($input["nama"]) : "";
    $program_studi = isset($input["program_studi"]) ? trim($input["program_studi"]) : "";
    $semester = isset($input["semester"]) ? intval($input["semester"]) : 0;
    $ipk = isset($input["ipk"]) ? floatval($input["ipk"]) : -1;

    $errors = validateData($nim, $nama, $program_studi, $semester, $ipk);
    if (!empty($errors)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => implode(". ", $errors)]);
        return;
    }

    $stmt = $conn->prepare("SELECT id FROM mahasiswa WHERE nim = ?");
    $stmt->bind_param("s", $nim);
    $stmt->execute();
    $stmt->store_result();
    if ($stmt->num_rows > 0) {
        $stmt->close();
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "NIM sudah terdaftar"]);
        return;
    }
    $stmt->close();

    $stmt = $conn->prepare("INSERT INTO mahasiswa (nim, nama, program_studi, semester, ipk) VALUES (?, ?, ?, ?, ?)");
    $stmt->bind_param("sssid", $nim, $nama, $program_studi, $semester, $ipk);

    if ($stmt->execute()) {
        $id = $stmt->insert_id;
        echo json_encode([
            "status" => "success",
            "message" => "Data mahasiswa berhasil ditambahkan",
            "data" => ["id" => $id, "nim" => $nim, "nama" => $nama, "program_studi" => $program_studi, "semester" => $semester, "ipk" => $ipk]
        ]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Gagal menyimpan data: " . $conn->error]);
    }
    $stmt->close();
}

function handlePut($conn) {
    $input = json_decode(file_get_contents("php://input"), true);
    if (!$input || !isset($input["id"])) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Data input tidak valid, ID diperlukan"]);
        return;
    }

    $id = intval($input["id"]);
    $nim = isset($input["nim"]) ? trim($input["nim"]) : "";
    $nama = isset($input["nama"]) ? trim($input["nama"]) : "";
    $program_studi = isset($input["program_studi"]) ? trim($input["program_studi"]) : "";
    $semester = isset($input["semester"]) ? intval($input["semester"]) : 0;
    $ipk = isset($input["ipk"]) ? floatval($input["ipk"]) : -1;

    $errors = validateData($nim, $nama, $program_studi, $semester, $ipk);
    if (!empty($errors)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => implode(". ", $errors)]);
        return;
    }

    $stmt = $conn->prepare("SELECT id FROM mahasiswa WHERE nim = ? AND id != ?");
    $stmt->bind_param("si", $nim, $id);
    $stmt->execute();
    $stmt->store_result();
    if ($stmt->num_rows > 0) {
        $stmt->close();
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "NIM sudah digunakan oleh mahasiswa lain"]);
        return;
    }
    $stmt->close();

    $stmt = $conn->prepare("UPDATE mahasiswa SET nim = ?, nama = ?, program_studi = ?, semester = ?, ipk = ? WHERE id = ?");
    $stmt->bind_param("sssidi", $nim, $nama, $program_studi, $semester, $ipk, $id);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(["status" => "success", "message" => "Data mahasiswa berhasil diperbarui"]);
        } else {
            http_response_code(404);
            echo json_encode(["status" => "error", "message" => "Data mahasiswa tidak ditemukan"]);
        }
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Gagal memperbarui data: " . $conn->error]);
    }
    $stmt->close();
}

function handleDelete($conn) {
    if (!isset($_GET["id"])) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Parameter ID diperlukan"]);
        return;
    }

    $id = intval($_GET["id"]);

    $stmt = $conn->prepare("SELECT id FROM mahasiswa WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $stmt->store_result();
    if ($stmt->num_rows === 0) {
        $stmt->close();
        http_response_code(404);
        echo json_encode(["status" => "error", "message" => "Data mahasiswa tidak ditemukan"]);
        return;
    }
    $stmt->close();

    $stmt = $conn->prepare("SELECT COUNT(*) as total FROM nilai_akademik WHERE mahasiswa_id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result->fetch_assoc();
    $stmt->close();

    if ($row["total"] > 0) {
        http_response_code(409);
        echo json_encode(["status" => "error", "message" => "Mahasiswa memiliki data nilai akademik, tidak dapat dihapus"]);
        return;
    }

    $stmt = $conn->prepare("DELETE FROM mahasiswa WHERE id = ?");
    $stmt->bind_param("i", $id);

    if ($stmt->execute()) {
        echo json_encode(["status" => "success", "message" => "Data mahasiswa berhasil dihapus"]);
    } else {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Gagal menghapus data: " . $conn->error]);
    }
    $stmt->close();
}

function validateData($nim, $nama, $program_studi, $semester, $ipk) {
    $errors = [];

    if (empty($nim)) {
        $errors[] = "NIM tidak boleh kosong";
    } elseif (!preg_match("/^[A-Za-z0-9]+$/", $nim)) {
        $errors[] = "NIM hanya boleh berisi huruf dan angka";
    }

    if (empty($nama)) {
        $errors[] = "Nama tidak boleh kosong";
    } elseif (strlen($nama) < 3) {
        $errors[] = "Nama minimal 3 karakter";
    }

    if (empty($program_studi)) {
        $errors[] = "Program studi tidak boleh kosong";
    }

    if ($semester < 1 || $semester > 14) {
        $errors[] = "Semester harus bernilai 1 - 14";
    }

    if ($ipk < 0 || $ipk > 4) {
        $errors[] = "IPK harus berada pada rentang 0.00 - 4.00";
    }

    return $errors;
}
