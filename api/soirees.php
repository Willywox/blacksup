<?php
// =========================================================
// BLACK'S UP — soirées-jeux
// Un profil organise une soirée (date, adresse, nombre de places, infos),
// invite ses amis ou partage un lien. Chacun répond (je viens / peut-être / non, +1, +2…).
// L'adresse n'est visible que par l'organisateur et ceux qui ont dit « Je viens ».
// Quand c'est complet, les suivants passent en liste d'attente.
// =========================================================

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

require __DIR__ . '/porte.php';
if (!porteAutorise()) { http_response_code(401); echo json_encode(['erreur' => 'Accès protégé']); exit; }
require __DIR__ . '/profils-lib.php';

const SOIREES_MAX_PAR_PROFIL = 30;
const ACCOMPAGNANTS_MAX = 5;

function fichierSoirees() { return porteDossier() . '/soirees.php'; }
function txt($v, $max) { return mb_substr(trim(preg_replace("/[ \t]+/u", ' ', str_replace("\r", '', (string) $v))), 0, $max); }

// Lit les profils (lecture seule) puis travaille sur les soirées sous verrou
function avecSoirees(callable $f, $ecrire = true) {
    $profils = avecBase(function (&$b) { return $b; }, false);
    $moi = profilConnecte($profils);
    if (!$moi) repondre(['erreur' => 'Crée ou connecte ton profil pour organiser ou rejoindre des soirées.'], 401);
    $fp = fopen(fichierSoirees(), 'c+');
    if (!$fp) repondre(['erreur' => 'Stockage indisponible'], 500);
    flock($fp, $ecrire ? LOCK_EX : LOCK_SH);
    $s = json_decode(substr((string) stream_get_contents($fp), strlen(ENTETE_PF)), true);
    if (!is_array($s)) $s = [];
    $avant = json_encode($s);
    $r = $f($s, $moi, $profils);
    if ($ecrire && json_encode($s) !== $avant) {
        ftruncate($fp, 0); rewind($fp);
        fwrite($fp, ENTETE_PF . json_encode($s, JSON_UNESCAPED_UNICODE));
        fflush($fp);
    }
    flock($fp, LOCK_UN); fclose($fp);
    return $r;
}

// Nombre de personnes qui viennent (organisateur compris, avec les +1)
function compte($so) {
    $n = 1;
    foreach ($so['reponses'] as $r) if ($r['statut'] === 'oui') $n += 1 + $r['plus'];
    return $n;
}
// Quand une place se libère : la liste d'attente avance, dans l'ordre d'arrivée
function faireAvancer(&$so) {
    $attente = array_filter($so['reponses'], function ($r) { return $r['statut'] === 'attente'; });
    uasort($attente, function ($a, $b) { return $a['t'] <=> $b['t']; });
    foreach ($attente as $id => $r) {
        if (!$so['max'] || compte($so) + 1 + $r['plus'] <= $so['max']) $so['reponses'][$id]['statut'] = 'oui';
    }
}
function peutVoir($so, $moi) {
    return $so['hote'] === $moi || in_array($moi, $so['invites'], true) || isset($so['reponses'][$moi]);
}
// Ce que voit un participant
function vue($so, $moi, $profils, $detail) {
    $estHote = $so['hote'] === $moi;
    $maReponse = $so['reponses'][$moi] ?? null;
    $vientMoi = $estHote || ($maReponse && $maReponse['statut'] === 'oui');
    $p = function ($id) use ($profils) { return !empty($profils['profils'][$id]) ? mini($profils['profils'][$id]) : null; };
    $v = [
        'id' => $so['id'], 'titre' => $so['titre'], 'date' => $so['date'], 'fin' => $so['fin'] ?? '',
        'hote' => $p($so['hote']), 'estHote' => $estHote,
        'min' => $so['min'], 'max' => $so['max'], 'plusMax' => $so['plusMax'],
        'compte' => compte($so), 'annulee' => !empty($so['annulee']),
        'ville' => $so['ville'] ?? '',
        'maReponse' => $maReponse ? ['statut' => $maReponse['statut'], 'plus' => $maReponse['plus']] : null,
        'invite' => in_array($moi, $so['invites'], true),
        'salle' => $vientMoi ? ($so['salle'] ?? null) : null
    ];
    if (!$detail) return $v;
    // L'adresse : seulement pour l'organisateur et ceux qui viennent
    $v['adresse'] = $vientMoi ? $so['adresse'] : null;
    $v['infos'] = $so['infos'];
    $v['jeux'] = $so['jeux'] ?? [];
    $listes = ['oui' => [], 'peutetre' => [], 'non' => [], 'attente' => [], 'sansReponse' => []];
    foreach ($so['reponses'] as $id => $r) { $x = $p($id); if ($x) { $x['plus'] = $r['plus']; $listes[$r['statut']][] = $x; } }
    foreach ($so['invites'] as $id) if (!isset($so['reponses'][$id]) && ($x = $p($id))) $listes['sansReponse'][] = $x;
    $v['listes'] = $listes;
    $v['ramener'] = array_map(function ($it) use ($p) { return ['texte' => $it['texte'], 'par' => $it['par'] ? $p($it['par']) : null]; }, $so['ramener'] ?? []);
    return $v;
}

$entree = json_decode(file_get_contents('php://input') ?: '{}', true);
if (!is_array($entree)) $entree = [];
$action = $entree['action'] ?? '';
$idSoiree = preg_replace('/[^a-f0-9]/', '', (string) ($entree['id'] ?? ''));

function lireChamps($e) {
    $date = (string) ($e['date'] ?? '');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/', $date)) repondre(['erreur' => 'Choisis une date et une heure.'], 400);
    $titre = txt($e['titre'] ?? '', 60);
    if ($titre === '') $titre = 'Soirée jeux';
    $min = max(0, min(200, (int) ($e['min'] ?? 0)));
    $max = max(0, min(200, (int) ($e['max'] ?? 0)));
    if ($max && $min > $max) $min = $max;
    $jeux = array_slice(array_values(array_filter(array_map(function ($j) { return preg_replace('/[^a-z0-9\-]/', '', (string) $j); }, is_array($e['jeux'] ?? null) ? $e['jeux'] : []))), 0, 15);
    return [
        'titre' => $titre, 'date' => $date, 'adresse' => txt($e['adresse'] ?? '', 200), 'ville' => txt($e['ville'] ?? '', 60),
        'infos' => txt($e['infos'] ?? '', 1000), 'min' => $min, 'max' => $max,
        'plusMax' => max(0, min(ACCOMPAGNANTS_MAX, (int) ($e['plusMax'] ?? 3))), 'jeux' => $jeux
    ];
}
function amisInvitables($ids, $moi, $profils) {
    $mesAmis = $profils['profils'][$moi]['amis'] ?? [];
    return array_values(array_unique(array_filter(array_map(function ($x) { return preg_replace('/[^a-f0-9]/', '', (string) $x); }, is_array($ids) ? $ids : []), function ($x) use ($mesAmis) { return in_array($x, $mesAmis, true); })));
}

if ($action === 'liste') {
    repondreRes(avecSoirees(function (&$s, $moi, $profils) {
        $r = [];
        foreach ($s as $so) if (peutVoir($so, $moi)) $r[] = vue($so, $moi, $profils, false);
        usort($r, function ($a, $b) { return strcmp($a['date'], $b['date']); });
        return ['soirees' => $r];
    }, false));
}

if ($action === 'voir') {
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree) {
        if (empty($s[$idSoiree])) return ['erreur' => 'Cette soirée n\'existe plus.', '_code' => 404];
        // Avec le lien de la soirée, on peut la voir et y répondre même sans invitation
        return ['soiree' => vue($s[$idSoiree], $moi, $profils, true)];
    }, false));
}

if ($action === 'creer') {
    $c = lireChamps($entree);
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($c, $entree) {
        $miennes = count(array_filter($s, function ($so) use ($moi) { return $so['hote'] === $moi; }));
        if ($miennes >= SOIREES_MAX_PAR_PROFIL) return ['erreur' => 'Tu organises déjà beaucoup de soirées !', '_code' => 429];
        $id = bin2hex(random_bytes(8));
        $ramener = array_slice(array_values(array_filter(array_map(function ($t) { return txt($t, 50); }, is_array($entree['ramener'] ?? null) ? $entree['ramener'] : []))), 0, 20);
        $s[$id] = $c + ['id' => $id, 'hote' => $moi, 'invites' => amisInvitables($entree['invites'] ?? [], $moi, $profils), 'reponses' => [],
            'ramener' => array_map(function ($t) { return ['texte' => $t, 'par' => null]; }, $ramener), 'cree' => date('c'), 'annulee' => false];
        // Ménage : on oublie les soirées passées depuis plus de 60 jours
        foreach ($s as $k => $so) if (strtotime($so['date']) < time() - 60 * 86400) unset($s[$k]);
        return ['soiree' => vue($s[$id], $moi, $profils, true)];
    }));
}

if ($action === 'modifier') {
    $c = lireChamps($entree);
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree, $c) {
        if (empty($s[$idSoiree]) || $s[$idSoiree]['hote'] !== $moi) return ['erreur' => 'Seul l\'organisateur peut modifier la soirée.', '_code' => 403];
        $s[$idSoiree] = array_merge($s[$idSoiree], $c);
        faireAvancer($s[$idSoiree]);
        return ['soiree' => vue($s[$idSoiree], $moi, $profils, true)];
    }));
}

if ($action === 'inviter') {
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree, $entree) {
        if (empty($s[$idSoiree]) || $s[$idSoiree]['hote'] !== $moi) return ['erreur' => 'Seul l\'organisateur peut inviter.', '_code' => 403];
        $s[$idSoiree]['invites'] = array_values(array_unique(array_merge($s[$idSoiree]['invites'], amisInvitables($entree['invites'] ?? [], $moi, $profils))));
        return ['soiree' => vue($s[$idSoiree], $moi, $profils, true)];
    }));
}

if ($action === 'repondre') {
    $statut = (string) ($entree['statut'] ?? '');
    if (!in_array($statut, ['oui', 'peutetre', 'non'], true)) repondre(['erreur' => 'Réponse invalide'], 400);
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree, $statut, $entree) {
        if (empty($s[$idSoiree])) return ['erreur' => 'Cette soirée n\'existe plus.', '_code' => 404];
        $so = &$s[$idSoiree];
        if ($so['hote'] === $moi) return ['erreur' => 'Tu organises : tu es forcément là 😉', '_code' => 400];
        if (!empty($so['annulee'])) return ['erreur' => 'Cette soirée est annulée.', '_code' => 400];
        $plus = max(0, min($so['plusMax'], (int) ($entree['plus'] ?? 0)));
        if ($statut !== 'oui') $plus = 0;
        $avant = $so['reponses'][$moi] ?? null;
        unset($so['reponses'][$moi]);
        $st = $statut;
        // Complet : on passe en liste d'attente
        if ($statut === 'oui' && $so['max'] && compte($so) + 1 + $plus > $so['max']) $st = 'attente';
        $so['reponses'][$moi] = ['statut' => $st, 'plus' => $plus, 't' => ($avant && $avant['statut'] === $st) ? $avant['t'] : microtime(true)];
        faireAvancer($so);
        if ($st !== 'oui') foreach ($so['ramener'] as &$it) if ($it['par'] === $moi) $it['par'] = null;
        unset($it);
        $r = ['soiree' => vue($so, $moi, $profils, true)];
        unset($so);
        return $r;
    }));
}

if ($action === 'ramener') {
    $i = (int) ($entree['i'] ?? -1);
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree, $i, $entree) {
        if (empty($s[$idSoiree])) return ['erreur' => 'Cette soirée n\'existe plus.', '_code' => 404];
        $so = &$s[$idSoiree];
        $vient = $so['hote'] === $moi || (($so['reponses'][$moi]['statut'] ?? '') === 'oui');
        if (!$vient) return ['erreur' => 'Dis d\'abord que tu viens 😉', '_code' => 403];
        if (isset($entree['ajouter'])) {
            $t = txt($entree['ajouter'], 50);
            if ($t !== '' && count($so['ramener']) < 30) $so['ramener'][] = ['texte' => $t, 'par' => null];
        } elseif (isset($so['ramener'][$i])) {
            $it = &$so['ramener'][$i];
            if ($it['par'] === $moi) $it['par'] = null; elseif (!$it['par']) $it['par'] = $moi;
            unset($it);
        }
        $r = ['soiree' => vue($so, $moi, $profils, true)];
        unset($so);
        return $r;
    }));
}

if ($action === 'annuler' || $action === 'reactiver' || $action === 'supprimer') {
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree, $action) {
        if (empty($s[$idSoiree]) || $s[$idSoiree]['hote'] !== $moi) return ['erreur' => 'Seul l\'organisateur peut faire ça.', '_code' => 403];
        if ($action === 'supprimer') { unset($s[$idSoiree]); return ['ok' => true]; }
        $s[$idSoiree]['annulee'] = $action === 'annuler';
        return ['soiree' => vue($s[$idSoiree], $moi, $profils, true)];
    }));
}

// Le jour J : l'organisateur lance la partie en ligne, les participants voient le bouton « Rejoindre »
if ($action === 'salle') {
    $code = strtoupper(preg_replace('/[^A-Za-z]/', '', (string) ($entree['code'] ?? '')));
    repondreRes(avecSoirees(function (&$s, $moi, $profils) use ($idSoiree, $code) {
        if (empty($s[$idSoiree]) || $s[$idSoiree]['hote'] !== $moi) return ['erreur' => 'Seul l\'organisateur peut lancer la partie.', '_code' => 403];
        $s[$idSoiree]['salle'] = strlen($code) >= 3 && strlen($code) <= 8 ? $code : null;
        return ['soiree' => vue($s[$idSoiree], $moi, $profils, true)];
    }));
}

// Le petit compteur de l'accueil : invitations sans réponse
if ($action === 'compteur') {
    repondreRes(avecSoirees(function (&$s, $moi) {
        $n = 0;
        foreach ($s as $so) if (empty($so['annulee']) && in_array($moi, $so['invites'], true) && !isset($so['reponses'][$moi]) && strtotime($so['date']) > time() - 6 * 3600) $n++;
        return ['invitations' => $n];
    }, false));
}

repondre(['erreur' => 'Action inconnue'], 400);
