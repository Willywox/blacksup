<?php
// =========================================================
// BLACK'S UP — profils des joueurs
// Un profil = un pseudo unique + un code à 4 chiffres (stocké chiffré).
// Le téléphone reste connecté grâce à un jeton secret (cookie bu_profil, 2 ans).
// Les résultats des parties s'ajoutent automatiquement aux profils (points d'expérience, victoires, titres).
// Tout est rangé dans api/donnees/ (illisible depuis le web).
// =========================================================

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

require __DIR__ . '/porte.php';
if (!porteAutorise()) { http_response_code(401); echo json_encode(['erreur' => 'Accès protégé']); exit; }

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

$entree = json_decode(file_get_contents('php://input') ?: '{}', true);
if (!is_array($entree)) $entree = [];
$action = $entree['action'] ?? ($_GET['action'] ?? '');

// La photo d'un profil (image)
if ($action === 'photo') {
    $id = preg_replace('/[^a-f0-9]/', '', (string) ($_GET['id'] ?? ''));
    $f = dossierPhotos() . '/' . $id . '.img';
    if (strlen($id) !== 16 || !is_file($f)) { http_response_code(404); exit; }
    $info = @getimagesize($f);
    header('Content-Type: ' . ($info ? $info['mime'] : 'image/jpeg'));
    header('Cache-Control: private, max-age=31536000, immutable');
    readfile($f);
    exit;
}

if ($action === 'moi') {
    repondreRes(avecBase(function (&$b) {
        $id = profilConnecte($b);
        return ['profil' => $id ? public_($b['profils'][$id], true) : null];
    }, false));
}

if ($action === 'dispo') {
    $p = pseudoValide($entree['pseudo'] ?? '');
    if (!$p) repondre(['libre' => false, 'raison' => 'De 2 à 15 caractères (lettres, chiffres, espaces).']);
    repondreRes(avecBase(function (&$b) use ($p) { return ['libre' => empty($b['index'][clePseudo($p)])]; }, false));
}

if ($action === 'creer') {
    $p = pseudoValide($entree['pseudo'] ?? '');
    $code = (string) ($entree['code'] ?? '');
    if (!$p) repondre(['erreur' => 'Pseudo invalide : de 2 à 15 caractères (lettres, chiffres, espaces).'], 400);
    if (!preg_match('/^\d{4}$/', $code)) repondre(['erreur' => 'Le code doit faire exactement 4 chiffres.'], 400);
    $photo = $entree['photo'] ?? null;
    $avatar = avatarValide($entree['avatar'] ?? '');
    repondreRes(avecBase(function (&$b) use ($p, $code, $photo, $avatar) {
        $cle = clePseudo($p);
        if (!empty($b['index'][$cle])) repondre(['erreur' => 'Ce pseudo est déjà pris. Choisis-en un autre.'], 409);
        if (count($b['profils']) > 20000) repondre(['erreur' => 'Trop de profils.'], 503);
        do { $id = bin2hex(random_bytes(8)); } while (isset($b['profils'][$id]));
        $pr = ['id' => $id, 'pseudo' => $p, 'code' => password_hash($code, PASSWORD_DEFAULT), 'photo' => null, 'avatar' => $avatar, 'jetons' => [],
               'xp' => 0, 'parties' => 0, 'victoires' => 0, 'titres' => [], 'jeux' => [], 'cree' => date('c')];
        if ($photo) $pr['photo'] = photoDepuis($photo, $id);
        connecterAppareil($pr);
        $b['profils'][$id] = $pr;
        $b['index'][$cle] = $id;
        return ['profil' => public_($pr, true)];
    }));
}

if ($action === 'connexion') {
    $p = (string) ($entree['pseudo'] ?? '');
    $code = (string) ($entree['code'] ?? '');
    repondreRes(avecBase(function (&$b) use ($p, $code) {
        $cle = clePseudo($p);
        [$ok, $ip] = essaisRestants($b, $cle);
        if (!$ok) repondre(['erreur' => 'Trop d\'essais. Réessaie dans 15 minutes.'], 429);
        $id = $b['index'][$cle] ?? null;
        if (!$id || !preg_match('/^\d{4}$/', $code) || !password_verify($code, $b['profils'][$id]['code'])) {
            $b['essais'][] = ['t' => time(), 'p' => $cle, 'ip' => $ip];
            return ['erreur' => 'Pseudo ou code incorrect.', '_code' => 403];
        }
        connecterAppareil($b['profils'][$id]);
        return ['profil' => public_($b['profils'][$id], true)];
    }));
}

if ($action === 'deconnexion') {
    avecBase(function (&$b) {
        $j = jetonCookie();
        $id = profilConnecte($b);
        if ($id) $b['profils'][$id]['jetons'] = array_values(array_filter($b['profils'][$id]['jetons'], function ($h) use ($j) { return !hash_equals($h, $j['hash']); }));
    });
    poserCookie('', 0);
    repondre(['ok' => true]);
}

if ($action === 'changer-photo') {
    $photo = $entree['photo'] ?? null;
    repondreRes(avecBase(function (&$b) use ($photo) {
        $id = profilConnecte($b);
        if (!$id) repondre(['erreur' => 'Pas connecté'], 401);
        $v = photoDepuis($photo, $id);
        if (!$v) repondre(['erreur' => 'Photo invalide'], 400);
        $b['profils'][$id]['photo'] = $v;
        return ['profil' => public_($b['profils'][$id], true)];
    }));
}

// Choisir un avatar dessiné (la photo est alors retirée)
if ($action === 'changer-avatar') {
    $avatar = avatarValide($entree['avatar'] ?? '');
    if (!$avatar) repondre(['erreur' => 'Avatar inconnu'], 400);
    repondreRes(avecBase(function (&$b) use ($avatar) {
        $id = profilConnecte($b);
        if (!$id) return ['erreur' => 'Pas connecté', '_code' => 401];
        $b['profils'][$id]['avatar'] = $avatar;
        $b['profils'][$id]['photo'] = null;
        @unlink(dossierPhotos() . '/' . $id . '.img');
        return ['profil' => public_($b['profils'][$id], true)];
    }));
}

if ($action === 'changer-code') {
    $ancien = (string) ($entree['ancien'] ?? ''); $nouveau = (string) ($entree['nouveau'] ?? '');
    repondreRes(avecBase(function (&$b) use ($ancien, $nouveau) {
        $id = profilConnecte($b);
        if (!$id) repondre(['erreur' => 'Pas connecté'], 401);
        if (!password_verify($ancien, $b['profils'][$id]['code'])) return ['erreur' => 'Ancien code incorrect.', '_code' => 403];
        if (!preg_match('/^\d{4}$/', $nouveau)) return ['erreur' => 'Le nouveau code doit faire 4 chiffres.', '_code' => 400];
        $b['profils'][$id]['code'] = password_hash($nouveau, PASSWORD_DEFAULT);
        return ['ok' => true];
    }));
}

if ($action === 'supprimer') {
    $code = (string) ($entree['code'] ?? '');
    $r = avecBase(function (&$b) use ($code) {
        $id = profilConnecte($b);
        if (!$id) return ['erreur' => 'Pas connecté', '_code' => 401];
        if (!password_verify($code, $b['profils'][$id]['code'])) return ['erreur' => 'Code incorrect.', '_code' => 403];
        unset($b['index'][clePseudo($b['profils'][$id]['pseudo'])]);
        unset($b['profils'][$id]);
        foreach ($b['profils'] as &$autre) { retirerDe($autre['amis'], $id); retirerDe($autre['demandes'], $id); }
        unset($autre);
        @unlink(dossierPhotos() . '/' . $id . '.img');
        return ['ok' => true];
    });
    if (!empty($r['ok'])) poserCookie('', 0);
    repondreRes($r);
}

// =========================================================
// LES AMIS
// Chaque profil a « amis » (liens confirmés des deux côtés) et « demandes » (demandes reçues).
// =========================================================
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

if ($action === 'amis') {
    repondreRes(avecBase(function (&$b) {
        $moi = exigerConnecte($b);
        $m = $b['profils'][$moi];
        $amis = []; $recues = []; $envoyees = [];
        foreach ($m['amis'] ?? [] as $id) if (!empty($b['profils'][$id])) $amis[] = mini($b['profils'][$id]);
        foreach ($m['demandes'] ?? [] as $id) if (!empty($b['profils'][$id])) $recues[] = mini($b['profils'][$id]);
        foreach ($b['profils'] as $id => $p) if ($id !== $moi && in_array($moi, $p['demandes'] ?? [], true)) $envoyees[] = mini($p);
        usort($amis, function ($x, $y) { return $y['xp'] <=> $x['xp']; });
        return ['amis' => $amis, 'recues' => $recues, 'envoyees' => $envoyees, 'moi' => mini($m)];
    }, false));
}

if ($action === 'recherche') {
    $q = clePseudo((string) ($entree['q'] ?? ''));
    if (strlen($q) < 2) repondre(['resultats' => []]);
    repondreRes(avecBase(function (&$b) use ($q) {
        $moi = exigerConnecte($b);
        $r = [];
        foreach ($b['index'] as $cle => $id) {
            if ($id === $moi || strpos($cle, $q) !== 0 || empty($b['profils'][$id])) continue;
            $x = mini($b['profils'][$id]); $x['relation'] = relation($b, $moi, $id);
            $r[] = $x;
            if (count($r) >= 12) break;
        }
        return ['resultats' => $r];
    }, false));
}

if ($action === 'voir') {
    $pseudo = (string) ($entree['pseudo'] ?? ''); $idv = preg_replace('/[^a-f0-9]/', '', (string) ($entree['id'] ?? ''));
    repondreRes(avecBase(function (&$b) use ($pseudo, $idv) {
        $moi = exigerConnecte($b);
        $id = $idv ?: ($b['index'][clePseudo($pseudo)] ?? null);
        if (!$id || empty($b['profils'][$id])) return ['erreur' => 'Ce profil n\'existe pas.', '_code' => 404];
        $p = $b['profils'][$id];
        $x = mini($p);
        $x['relation'] = $id === $moi ? 'moi' : relation($b, $moi, $id);
        $x['titres'] = (object) $p['titres'];
        $x['nbAmis'] = count($p['amis'] ?? []);
        return ['profil' => $x];
    }, false));
}

// Les joueurs d'une partie en ligne : leur profil et notre lien avec eux
if ($action === 'relations') {
    $ids = array_slice(array_values(array_filter(array_map(function ($x) { return preg_replace('/[^a-f0-9]/', '', (string) $x); }, is_array($entree['ids'] ?? null) ? $entree['ids'] : []))), 0, 40);
    repondreRes(avecBase(function (&$b) use ($ids) {
        $moi = exigerConnecte($b);
        $r = [];
        foreach ($ids as $id) {
            if ($id === $moi || empty($b['profils'][$id])) continue;
            $x = mini($b['profils'][$id]); $x['relation'] = relation($b, $moi, $id);
            $r[] = $x;
        }
        return ['joueurs' => $r];
    }, false));
}

if (in_array($action, ['demander', 'accepter', 'refuser', 'annuler', 'retirer'], true)) {
    $cible = preg_replace('/[^a-f0-9]/', '', (string) ($entree['id'] ?? ''));
    repondreRes(avecBase(function (&$b) use ($action, $cible) {
        $moi = exigerConnecte($b);
        if (!$cible || $cible === $moi || empty($b['profils'][$cible])) return ['erreur' => 'Profil introuvable.', '_code' => 404];
        $M = &$b['profils'][$moi]; $C = &$b['profils'][$cible];
        foreach (['amis', 'demandes'] as $k) { if (!isset($M[$k])) $M[$k] = []; if (!isset($C[$k])) $C[$k] = []; }
        $rel = relation($b, $moi, $cible);
        if ($action === 'demander') {
            if ($rel === 'recue') $action = 'accepter';          // il m'avait déjà demandé : on devient amis
            elseif ($rel === 'aucune') {
                if (count($C['demandes']) >= 200) return ['erreur' => 'Trop de demandes en attente pour ce profil.', '_code' => 429];
                if (count($M['amis']) >= 500) return ['erreur' => 'Tu as déjà 500 amis !', '_code' => 429];
                $C['demandes'][] = $moi;
            }
        }
        if ($action === 'accepter' && relation($b, $moi, $cible) === 'recue') {
            retirerDe($M['demandes'], $cible); retirerDe($C['demandes'], $moi);
            $M['amis'][] = $cible; $C['amis'][] = $moi;
            $M['amis'] = array_values(array_unique($M['amis'])); $C['amis'] = array_values(array_unique($C['amis']));
        }
        if ($action === 'refuser') retirerDe($M['demandes'], $cible);
        if ($action === 'annuler') retirerDe($C['demandes'], $moi);
        if ($action === 'retirer') { retirerDe($M['amis'], $cible); retirerDe($C['amis'], $moi); }
        $r = relation($b, $moi, $cible);
        unset($M, $C);
        return ['ok' => true, 'relation' => $r];
    }));
}

// Résultats d'une partie : envoyés par le téléphone qui fait tourner le jeu
if ($action === 'resultats') {
    $partie = preg_replace('/[^a-z0-9]/', '', (string) ($entree['partie'] ?? ''));
    $jeu = preg_replace('/[^a-z0-9\-]/', '', (string) ($entree['jeu'] ?? ''));
    $joueurs = is_array($entree['joueurs'] ?? null) ? array_slice($entree['joueurs'], 0, 40) : [];
    if (strlen($partie) < 8 || !$jeu || !$joueurs) repondre(['erreur' => 'Résultat incomplet'], 400);
    repondreRes(avecBase(function (&$b) use ($partie, $jeu, $joueurs) {
        if (in_array($partie, $b['parties'], true)) return ['ok' => true, 'deja' => true];
        $b['parties'][] = $partie;
        $b['parties'] = array_slice($b['parties'], -500);
        $faits = [];
        foreach ($joueurs as $j) {
            $id = preg_replace('/[^a-f0-9]/', '', (string) ($j['id'] ?? ''));
            if (!$id || isset($faits[$id]) || empty($b['profils'][$id])) continue;
            $faits[$id] = true;
            $p = &$b['profils'][$id];
            $gagne = !empty($j['gagne']);
            $titres = array_slice(array_filter(array_map(function ($t) { return mb_substr(trim((string) $t), 0, 40); }, is_array($j['titres'] ?? null) ? $j['titres'] : [])), 0, 5);
            $p['parties']++;
            if ($gagne) $p['victoires']++;
            $p['xp'] += XP_PARTIE + ($gagne ? XP_VICTOIRE : 0) + XP_TITRE * count($titres);
            if (!isset($p['jeux'][$jeu])) $p['jeux'][$jeu] = ['parties' => 0, 'victoires' => 0];
            $p['jeux'][$jeu]['parties']++;
            if ($gagne) $p['jeux'][$jeu]['victoires']++;
            foreach ($titres as $t) $p['titres'][$t] = ($p['titres'][$t] ?? 0) + 1;
            unset($p);
        }
        return ['ok' => true, 'credites' => count($faits)];
    }));
}

repondre(['erreur' => 'Action inconnue'], 400);
