<?php
// =========================================================
// BLACK'S UP — porte d'entrée (fonctions communes)
// Le site est protégé par un mot de passe. Une fois le bon mot de passe donné,
// le téléphone reçoit un jeton signé (cookie) valable un an.
// Le secret de signature est créé sur le serveur au premier passage
// et n'est jamais dans le code.
// =========================================================

// Empreinte du mot de passe (jamais le mot de passe en clair)
const EMPREINTE_MOT_DE_PASSE = '$2y$12$Gs1OCkCnvS8SlucsU2MkxevS22IPuvWxDHwwoeycOinR.uNAuR.BO';
const NOM_COOKIE = 'bu_acces';
const DUREE_ACCES = 365 * 24 * 3600;
const TENTATIVES_MAX = 8;          // essais ratés autorisés…
const FENETRE_TENTATIVES = 900;    // … par quart d'heure et par adresse

function porteDossier() {
    $d = __DIR__ . '/donnees';
    if (!is_dir($d)) @mkdir($d, 0755, true);
    $garde = $d . '/.htaccess';
    if (!file_exists($garde)) @file_put_contents($garde, "Require all denied\nDeny from all\n");
    return $d;
}
function porteSecret() {
    static $secret = null;
    if ($secret !== null) return $secret;
    $f = porteDossier() . '/secret.php';
    if (is_file($f)) {
        $s = trim(substr((string) file_get_contents($f), strlen("<?php exit; ?>\n")));
        if (strlen($s) >= 32) return $secret = $s;
    }
    $s = bin2hex(random_bytes(32));
    @file_put_contents($f, "<?php exit; ?>\n" . $s, LOCK_EX);
    return $secret = $s;
}
function porteSigner($expire) { return hash_hmac('sha256', 'acces|' . $expire, porteSecret()); }
function porteAutorise() {
    $c = $_COOKIE[NOM_COOKIE] ?? '';
    if (!preg_match('/^(\d{10})\.([a-f0-9]{64})$/', $c, $m)) return false;
    if ((int) $m[1] < time()) return false;
    return hash_equals(porteSigner($m[1]), $m[2]);
}
function porteOuvrir() {
    $expire = time() + DUREE_ACCES;
    setcookie(NOM_COOKIE, $expire . '.' . porteSigner($expire), [
        'expires' => $expire, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true, 'samesite' => 'Lax'
    ]);
}
// Limite d'essais par adresse (contre ceux qui essaieraient tous les codes)
function porteTentatives($ajouter) {
    $f = porteDossier() . '/tentatives.php';
    $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . porteSecret());
    $h = @fopen($f, 'c+');
    if (!$h) return 0;
    flock($h, LOCK_EX);
    $brut = stream_get_contents($h);
    $t = json_decode(substr((string) $brut, strlen("<?php exit; ?>\n")) ?: '{}', true);
    if (!is_array($t)) $t = [];
    $now = time();
    foreach ($t as $k => $liste) { $t[$k] = array_values(array_filter($liste, function ($x) use ($now) { return $x > $now - FENETRE_TENTATIVES; })); if (!$t[$k]) unset($t[$k]); }
    if ($ajouter) $t[$ip][] = $now;
    $n = count($t[$ip] ?? []);
    ftruncate($h, 0); rewind($h);
    fwrite($h, "<?php exit; ?>\n" . json_encode($t));
    flock($h, LOCK_UN); fclose($h);
    return $n;
}
