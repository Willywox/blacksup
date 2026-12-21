<?php
// =========================================================
// BLACK'S UP — signalements
// Un joueur signale un mot, une question ou une chanson (ⓘ dans les jeux).
// On garde la liste dans api/donnees/signalements.php (illisible depuis le web).
// La page blacksup.com/#signalements l'affiche, pour la copier et la faire corriger.
// Les éléments déjà corrigés sont listés dans signalements-traites.php : ils n'apparaissent plus.
// =========================================================

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate');
header('X-Content-Type-Options: nosniff');

require __DIR__ . '/porte.php';
if (!porteAutorise()) { http_response_code(401); echo json_encode(['erreur' => 'Accès protégé']); exit; }

const ENTETE_SIG = "<?php exit; ?>\n";
const SIGNALEMENTS_MAX = 3000;
const PAR_HEURE_MAX = 40;

function repondre($d, $code = 200) { http_response_code($code); echo json_encode($d, JSON_UNESCAPED_UNICODE); exit; }
function nettoyerTexte($v, $max) { return mb_substr(trim(preg_replace('/\s+/u', ' ', (string) $v)), 0, $max); }
function cleSig($jeu, $texte) { return mb_strtolower($jeu . '|' . $texte); }

$fichier = porteDossier() . '/signalements.php';
function lireTout($f) {
    if (!is_file($f)) return [];
    $l = json_decode(substr((string) file_get_contents($f), strlen(ENTETE_SIG)), true);
    return is_array($l) ? $l : [];
}
function traites() {
    $f = __DIR__ . '/signalements-traites.php';
    $l = is_file($f) ? include $f : [];
    return array_map('mb_strtolower', is_array($l) ? $l : []);
}

$entree = json_decode(file_get_contents('php://input') ?: '{}', true);
if (!is_array($entree)) $entree = [];
$action = $entree['action'] ?? ($_GET['action'] ?? '');

if ($action === 'signaler') {
    $jeu = nettoyerTexte($entree['jeu'] ?? '', 40);
    $texte = nettoyerTexte($entree['texte'] ?? '', 300);
    $raison = nettoyerTexte($entree['raison'] ?? '', 60);
    $detail = nettoyerTexte($entree['detail'] ?? '', 300);
    if ($jeu === '' || $texte === '') repondre(['erreur' => 'Signalement vide'], 400);

    // Garde-fou : pas plus de 40 signalements par heure et par adresse
    $ip = hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '') . porteSecret());
    $fp = fopen($fichier, 'c+');
    if (!$fp) repondre(['erreur' => 'Stockage indisponible'], 500);
    flock($fp, LOCK_EX);
    $brut = stream_get_contents($fp);
    $liste = json_decode(substr((string) $brut, strlen(ENTETE_SIG)), true);
    if (!is_array($liste)) $liste = [];
    $heure = time() - 3600; $recents = 0;
    foreach ($liste as $s) foreach (($s['fois'] ?? []) as $f) if (($f['ip'] ?? '') === $ip && ($f['t'] ?? 0) > $heure) $recents++;
    if ($recents >= PAR_HEURE_MAX) { flock($fp, LOCK_UN); fclose($fp); repondre(['erreur' => 'Trop de signalements, réessaie plus tard'], 429); }

    $cle = cleSig($jeu, $texte); $trouve = false;
    foreach ($liste as &$s) {
        if (cleSig($s['jeu'], $s['texte']) === $cle) {
            $s['fois'][] = ['t' => time(), 'raison' => $raison, 'detail' => $detail, 'ip' => $ip];
            $trouve = true; break;
        }
    }
    unset($s);
    if (!$trouve) $liste[] = ['jeu' => $jeu, 'texte' => $texte, 'fois' => [['t' => time(), 'raison' => $raison, 'detail' => $detail, 'ip' => $ip]]];
    if (count($liste) > SIGNALEMENTS_MAX) $liste = array_slice($liste, -SIGNALEMENTS_MAX);
    ftruncate($fp, 0); rewind($fp);
    fwrite($fp, ENTETE_SIG . json_encode($liste, JSON_UNESCAPED_UNICODE));
    fflush($fp); flock($fp, LOCK_UN); fclose($fp);
    repondre(['ok' => true]);
}

if ($action === 'liste') {
    $deja = traites();
    $sortie = [];
    foreach (lireTout($fichier) as $s) {
        if (in_array(cleSig($s['jeu'], $s['texte']), $deja, true)) continue;
        $fois = $s['fois'] ?? [];
        $sortie[] = [
            'jeu' => $s['jeu'], 'texte' => $s['texte'], 'nombre' => count($fois),
            'raisons' => array_values(array_filter(array_unique(array_map(function ($f) { return $f['raison'] ?? ''; }, $fois)))),
            'details' => array_values(array_filter(array_unique(array_map(function ($f) { return $f['detail'] ?? ''; }, $fois)))),
            'dernier' => max(array_map(function ($f) { return $f['t'] ?? 0; }, $fois ?: [['t' => 0]]))
        ];
    }
    usort($sortie, function ($a, $b) { return $b['nombre'] <=> $a['nombre'] ?: $b['dernier'] <=> $a['dernier']; });
    repondre(['signalements' => $sortie]);
}

repondre(['erreur' => 'Action inconnue'], 400);
