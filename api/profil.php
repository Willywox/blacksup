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

require __DIR__ . '/profils-lib.php';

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
