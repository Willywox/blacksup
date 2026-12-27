<?php
// Fonctions communes aux profils, aux amis et aux soirées-jeux (inclus par profil.php et soirees.php)

const ENTETE_PF = "<?php exit; ?>\n";
const COOKIE_PROFIL = 'bu_profil';
const XP_PARTIE = 10;
const XP_VICTOIRE = 25;
const XP_TITRE = 5;
const ESSAIS_MAX_PSEUDO = 5;
const ESSAIS_MAX_IP = 25;
const FENETRE_ESSAIS = 900;

function repondre($d, $code = 200) { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
// Une réponse préparée sous verrou peut porter son code HTTP dans « _code »
function repondreRes($r) { $c = 200; if (isset($r['_code'])) { $c = $r['_code']; unset($r['_code']); } repondre($r, $c); }
function dossierPhotos() { $d = porteDossier() . '/photos'; if (!is_dir($d)) @mkdir($d, 0700, true); return $d; }
function fichierProfils() { return porteDossier() . '/profils.php'; }

// Clé d'un pseudo : sans accents ni majuscules, pour l'unicité (« Wil » = « wil » = « Wíl »)
function clePseudo($p) {
    $p = mb_strtolower(trim($p));
    $t = @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $p);
    if ($t !== false && $t !== '') $p = $t;
    return preg_replace('/[^a-z0-9]/', '', $p);
}
function pseudoValide($p) {
    $p = trim(preg_replace('/\s+/u', ' ', (string) $p));
    if (mb_strlen($p) < 2 || mb_strlen($p) > 15) return null;
    if (!preg_match('/^[\p{L}\p{N} ._\-\']+$/u', $p)) return null;
    if (strlen(clePseudo($p)) < 2) return null;
    return $p;
}

// ---------- Lecture / écriture sous verrou ----------
function avecBase(callable $f, $ecrire = true) {
    $fp = fopen(fichierProfils(), 'c+');
    if (!$fp) repondre(['erreur' => 'Stockage indisponible'], 500);
    flock($fp, $ecrire ? LOCK_EX : LOCK_SH);
    $brut = stream_get_contents($fp);
    $b = json_decode(substr((string) $brut, strlen(ENTETE_PF)), true);
    if (!is_array($b)) $b = [];
    $b += ['profils' => [], 'index' => [], 'parties' => [], 'essais' => []];
    $avant = json_encode($b);
    $res = $f($b);
    if ($ecrire && json_encode($b) !== $avant) {
        ftruncate($fp, 0); rewind($fp);
        fwrite($fp, ENTETE_PF . json_encode($b, JSON_UNESCAPED_UNICODE));
        fflush($fp);
    }
    flock($fp, LOCK_UN); fclose($fp);
    return $res;
}

// ---------- Ce que voit le téléphone ----------
function niveauDe($xp) { return (int) floor(sqrt(max(0, $xp) / 40)) + 1; }
function xpPourNiveau($n) { return 40 * ($n - 1) * ($n - 1); }
function public_($p, $moi = false) {
    $n = niveauDe($p['xp']);
    $d = [
        'id' => $p['id'], 'pseudo' => $p['pseudo'],
        'photo' => !empty($p['photo']) ? 'api/profil.php?action=photo&id=' . $p['id'] . '&v=' . $p['photo'] : null,
        'avatar' => $p['avatar'] ?? null,
        'xp' => $p['xp'], 'niveau' => $n, 'xpNiveau' => xpPourNiveau($n), 'xpSuivant' => xpPourNiveau($n + 1),
        'parties' => $p['parties'], 'victoires' => $p['victoires'], 'titres' => (object) $p['titres'], 'jeux' => (object) $p['jeux'],
        'cree' => $p['cree'],
        'nbAmis' => count($p['amis'] ?? []), 'nbDemandes' => count($p['demandes'] ?? [])
    ];
    return $d;
}

// ---------- Le téléphone connecté ----------
function jetonCookie() {
    $c = $_COOKIE[COOKIE_PROFIL] ?? '';
    if (!preg_match('/^([a-f0-9]{16})\.([a-f0-9]{48})$/', $c, $m)) return null;
    return ['id' => $m[1], 'hash' => hash('sha256', $m[2])];
}
function poserCookie($valeur, $duree) {
    setcookie(COOKIE_PROFIL, $valeur, ['expires' => $duree ? time() + $duree : time() - 3600, 'path' => '/', 'secure' => !empty($_SERVER['HTTPS']), 'httponly' => true, 'samesite' => 'Lax']);
}
function connecterAppareil(&$p) {
    $jeton = bin2hex(random_bytes(24));
    $p['jetons'][] = hash('sha256', $jeton);
    $p['jetons'] = array_slice($p['jetons'], -8);   // 8 appareils maximum
    poserCookie($p['id'] . '.' . $jeton, 60 * 60 * 24 * 730);
}
function profilConnecte(&$b) {
    $j = jetonCookie();
    if (!$j || empty($b['profils'][$j['id']])) return null;
    foreach ($b['profils'][$j['id']]['jetons'] as $h) if (hash_equals($h, $j['hash'])) return $j['id'];
    return null;
}

// ---------- Garde-fou contre ceux qui essaient tous les codes ----------
function essaisRestants(&$b, $cle) {
    $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . porteSecret());
    $limite = time() - FENETRE_ESSAIS;
    $b['essais'] = array_values(array_filter($b['essais'], function ($e) use ($limite) { return $e['t'] > $limite; }));
    $parPseudo = count(array_filter($b['essais'], function ($e) use ($cle) { return $e['p'] === $cle; }));
    $parIp = count(array_filter($b['essais'], function ($e) use ($ip) { return $e['ip'] === $ip; }));
    return [$parPseudo < ESSAIS_MAX_PSEUDO && $parIp < ESSAIS_MAX_IP, $ip];
}

function avatarValide($a) { $a = (string) $a; return preg_match('/^[a-z]{2,12}$/', $a) ? $a : null; }

function photoDepuis($dataUrl, $id) {
    if (!is_string($dataUrl) || !preg_match('#^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$#', $dataUrl, $m)) return null;
    $bin = base64_decode($m[2], true);
    if ($bin === false || strlen($bin) > 300000 || strlen($bin) < 100) return null;
    $info = @getimagesizefromstring($bin);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG, IMAGETYPE_WEBP], true)) return null;
    $v = substr(hash('sha256', $bin), 0, 10);
    file_put_contents(dossierPhotos() . '/' . $id . '.img', $bin);
    return $v;
}


function mini($p) {
    return ['id' => $p['id'], 'pseudo' => $p['pseudo'],
        'photo' => !empty($p['photo']) ? 'api/profil.php?action=photo&id=' . $p['id'] . '&v=' . $p['photo'] : null,
        'avatar' => $p['avatar'] ?? null, 'niveau' => niveauDe($p['xp']), 'xp' => $p['xp'],
        'parties' => $p['parties'], 'victoires' => $p['victoires']];
}
function relation(&$b, $moi, $autre) {
    $m = $b['profils'][$moi]; $a = $b['profils'][$autre];
    if (in_array($autre, $m['amis'] ?? [], true)) return 'ami';
    if (in_array($moi, $a['demandes'] ?? [], true)) return 'envoyee';
    if (in_array($autre, $m['demandes'] ?? [], true)) return 'recue';
    return 'aucune';
}
function exigerConnecte(&$b) { $id = profilConnecte($b); if (!$id) repondre(['erreur' => 'Crée ou connecte ton profil d\'abord.'], 401); return $id; }
function retirerDe(&$liste, $id) { $liste = array_values(array_filter($liste ?? [], function ($x) use ($id) { return $x !== $id; })); }
