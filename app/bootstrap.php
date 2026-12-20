<?php
declare(strict_types=1);
date_default_timezone_set('Asia/Jakarta');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
ini_set('display_errors','0');
session_name('katering_sid');
session_set_cookie_params([
    'lifetime' => 0, 'path' => '/', 'httponly' => true, 'samesite' => 'Lax',
    'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'
]);
session_start();
$config = require __DIR__ . '/config.php';

function response(array $data, int $status=200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}
function errorResponse(string $message, int $status=400, string $code='VALIDASI'): void {
    response(['ok'=>false,'code'=>$code,'message'=>$message],$status);
}
function db(): PDO {
    global $config;
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO('mysql:host='.$config['db_host'].';port='.$config['db_port'].';dbname='.$config['db_name'].';charset=utf8mb4',
            $config['db_user'],$config['db_pass'], [
                PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES=>false
            ]);
    }
    return $pdo;
}
function body(): array {
    $raw = file_get_contents('php://input');
    if (strlen($raw) > 30000) errorResponse('Permintaan terlalu besar.',413,'TERLALU_BESAR');
    $data = json_decode($raw,true);
    if (!is_array($data)) errorResponse('Badan permintaan harus JSON.',400,'JSON_INVALID');
    return $data;
}
function strField(array $data, string $key, int $max, bool $required=true): string {
    $x = $data[$key] ?? '';
    if (!is_string($x)) errorResponse('Kolom '.$key.' harus berupa teks.',422);
    $x = trim($x);
    if (($required && $x==='') || mb_strlen($x,'UTF-8')>$max) errorResponse('Kolom '.$key.' kosong atau terlalu panjang (maks. '.$max.').',422);
    return $x;
}
function intField($x,int $min,int $max,string $label): int {
    if (is_bool($x) || !(is_int($x) || (is_string($x) && preg_match('/^\d+$/D',$x)))) errorResponse($label.' harus berupa bilangan bulat.',422);
    $n=(int)$x;
    if($n<$min || $n>$max) errorResponse($label.' harus antara '.$min.' dan '.$max.'.',422);
    return $n;
}
function queryId(): int {return intField($_GET['id']??'',1,2147483647,'ID');}
function csrf(): string {
    if (empty($_SESSION['csrf'])) $_SESSION['csrf']=bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}
function requireLogin(): void {
    if (!isset($_SESSION['user_id']) || (time()-(int)($_SESSION['last_seen']??0)>1800)) {
        unset($_SESSION['user_id'],$_SESSION['user_name'],$_SESSION['last_seen'],$_SESSION['csrf']);
        errorResponse('Silakan masuk kembali.',401,'BELUM_LOGIN');
    }
    $_SESSION['last_seen']=time();
}
function requireCsrf(): void {
    if (!hash_equals(csrf(),(string)($_SERVER['HTTP_X_CSRF_TOKEN']??''))) errorResponse('Token keamanan tidak valid. Muat ulang halaman.',403,'CSRF_INVALID');
}
function normalizeText(string $s): string {
    $s=mb_strtolower(trim($s),'UTF-8');
    return trim(preg_replace('/[^\p{L}\p{N}]+/u',' ',$s) ?? '');
}
function allergenList(string $s): array {
    $arr=preg_split('/[,;\n]+/u',$s) ?: [];
    $out=[];
    foreach($arr as $x) { $v=normalizeText($x); if($v!=='') $out[]=$v; }
    return array_values(array_unique($out));
}
function containsWord(string $text,string $term): bool {
    if($term==='') return false;
    return preg_match('/(?:^| )'.preg_quote($term,'/').'(?: |$)/u',$text)===1;
}
function canonicalAllergen(string $a): string {
    $syn=['shrimp'=>'udang','prawn'=>'udang','milk'=>'susu','dairy'=>'susu','egg'=>'telur','eggs'=>'telur','peanut'=>'kacang tanah','peanuts'=>'kacang tanah','soy'=>'kedelai','wheat'=>'gandum','seafood'=>'makanan laut','shellfish'=>'kerang'];
    return $syn[$a]??$a;
}
function allergyConflict(array $a,array $b): bool {
    foreach($a as $x) foreach($b as $y) {
        $x=canonicalAllergen($x); $y=canonicalAllergen($y);
        if(containsWord($x,$y)||containsWord($y,$x)) return true;
        $sea=['udang','ikan','kerang','kepiting','cumi','lobster'];
        if (($x==='makanan laut' && in_array($y,$sea,true)) || ($y==='makanan laut' && in_array($x,$sea,true))) return true;
        if (($x==='gluten' && $y==='gandum') || ($y==='gluten' && $x==='gandum')) return true;
    }
    return false;
}
function mentionedAllergens(string $story, string $explicit, array $catalog): array {
    // Penyaringan konservatif: alergen umum atau yang tercantum di katalog juga
    // diambil bila disebut pada cerita. Petugas wajib mengonfirmasi informasi.
    $known=['kacang','kacang tanah','kacang mete','udang','telur','susu','kedelai','gandum','ikan','kerang','kepiting','wijen','gluten','makanan laut','seafood','shellfish','cumi','lobster','shrimp','milk','dairy','egg','peanut','soy','wheat'];
    foreach($catalog as $m) $known=array_merge($known,allergenList((string)$m['alergen']));
    $story=normalizeText($story); $out=allergenList($explicit);
    foreach(array_unique($known) as $word) if(containsWord($story,$word)) $out[]=canonicalAllergen($word);
    return array_values(array_unique(array_map('canonicalAllergen',$out)));
}
function phone(string $s): string {
    if(!preg_match('/^\+?[0-9 ()-]+$/D',$s)) errorResponse('Nomor HP harus berisi angka.',422);
    $x=preg_replace('/\D/','',$s);
    if (str_starts_with($x,'62') && strlen($x)>=10) $x='0'.substr($x,2);
    if (!preg_match('/^\d{8,16}$/D',$x)) errorResponse('Nomor HP harus 8–16 digit.',422);
    return $x;
}
function validDate(string $date): string {
    $d=DateTimeImmutable::createFromFormat('!Y-m-d',$date);
    if(!$d || $d->format('Y-m-d')!==$date) errorResponse('Tanggal acara tidak valid.',422);
    return $date;
}
function menuRow(array $m): array {
    $m['id']=(int)$m['id'];$m['harga']=(int)$m['harga'];$m['aktif']=(bool)$m['aktif'];
    return $m;
}
function orderDetails(PDO $pdo,array $orders): array {
    if(!$orders) return [];
    $ids=array_column($orders,'id');
    $stmt=$pdo->prepare('SELECT id,pesanan_id,menu_id,nama_menu,harga_saat_pesan,alergen_saat_pesan,porsi FROM detail_pesanan WHERE pesanan_id IN ('.implode(',',array_fill(0,count($ids),'?')).') ORDER BY id');
    $stmt->execute($ids); $groups=[];
    foreach($stmt->fetchAll() as $row) {
        foreach(['id','pesanan_id','menu_id','harga_saat_pesan','porsi'] as $k) $row[$k]=(int)$row[$k];
        $groups[$row['pesanan_id']][]=$row;
    }
    foreach($orders as &$o) {
        $o['id']=(int)$o['id'];$o['items']=$groups[$o['id']]??[];
        $o['total']=array_sum(array_map(static fn($i)=>$i['porsi']*$i['harga_saat_pesan'],$o['items']));
        $o['total_porsi']=array_sum(array_column($o['items'],'porsi'));
        $o['pemeriksaan_alergen']=(bool)$o['pemeriksaan_alergen'];
    }
    unset($o);
    return $orders;
}
