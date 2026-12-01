<?php
// =========================================================
// BLACK'S UP — accès protégé par mot de passe
// Toutes les pages et tous les fichiers du site passent par ici (voir .htaccess).
// Sans le bon jeton : écran « mot de passe ». Avec : le fichier demandé.
// =========================================================
require __DIR__ . '/api/porte.php';

$racine = __DIR__;
$f = (string) ($_GET['f'] ?? '');
$f = ltrim(rawurldecode(parse_url('/' . $f, PHP_URL_PATH) ?: ''), '/');
if ($f === '') $f = 'index.html';

// Mot de passe envoyé
$erreur = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['mdp'])) {
    if (porteTentatives(false) >= TENTATIVES_MAX) {
        $erreur = 'Trop d\'essais. Réessaie dans un quart d\'heure.';
    } elseif (password_verify((string) $_POST['mdp'], EMPREINTE_MOT_DE_PASSE)) {
        porteOuvrir();
        $retour = (string) ($_POST['retour'] ?? '/');
        if (!preg_match('#^/[^/\\\\]#', $retour) && $retour !== '/') $retour = '/';
        header('Location: ' . $retour, true, 303);
        exit;
    } else {
        porteTentatives(true);
        usleep(400000);
        $erreur = 'Mauvais mot de passe.';
    }
}

if (!porteAutorise()) {
    $page = $f === 'index.html' || preg_match('/\.html?$/', $f);
    http_response_code(401);
    header('Cache-Control: no-store');
    if (!$page) { header('Content-Type: text/plain; charset=utf-8'); echo 'Accès protégé.'; exit; }
    $retour = isset($_POST['retour']) ? (string) $_POST['retour'] : ($_SERVER['REQUEST_URI'] ?? '/');
    if (strpos($retour, '/acces.php') === 0) $retour = '/';
    header('Content-Type: text/html; charset=utf-8');
    ?><!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b0b0d">
<meta name="robots" content="noindex, nofollow">
<title>Black's Up!</title>
<link rel="icon" href="/icones/favicon-32.png">
<link rel="apple-touch-icon" href="/icones/apple-touch-icon.png">
<style>
    * { box-sizing: border-box; }
    html, body { margin: 0; height: 100%; background: #0b0b0d; color: #f3efe6; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    body { display: grid; place-items: center; padding: 24px; background: radial-gradient(ellipse at 50% 20%, rgba(212,175,106,.16), transparent 60%), #0b0b0d; }
    main { width: 100%; max-width: 360px; text-align: center; }
    img { width: 84px; height: 84px; border-radius: 22px; }
    .sur { margin: 22px 0 4px; font-size: 12px; letter-spacing: .25em; text-transform: uppercase; color: #d4af6a; }
    h1 { margin: 0 0 8px; font-family: Georgia, "Times New Roman", serif; font-size: 40px; font-weight: 600; }
    p.doux { margin: 0 0 26px; color: #a8a29a; font-size: 15px; line-height: 1.45; }
    input { width: 100%; padding: 16px 18px; font-size: 22px; letter-spacing: .3em; text-align: center; color: #f3efe6; background: rgba(255,255,255,.05); border: 1px solid rgba(212,175,106,.45); border-radius: 16px; outline: none; }
    input:focus { border-color: #d4af6a; box-shadow: 0 0 0 3px rgba(212,175,106,.18); }
    button { width: 100%; margin-top: 14px; padding: 16px; font-size: 17px; font-weight: 700; color: #0b0b0d; background: linear-gradient(180deg, #e7c88c, #c99f55); border: 0; border-radius: 16px; cursor: pointer; }
    .erreur { margin: 14px 0 0; color: #e07a6a; font-size: 15px; min-height: 1.2em; }
</style>
</head>
<body>
<main>
    <img src="/icones/icone-192.png" alt="">
    <p class="sur">Accès privé</p>
    <h1>Black's Up!</h1>
    <p class="doux">L'appli est en test privé.<br>Entre le mot de passe pour jouer.</p>
    <form method="post" action="/acces.php?f=<?= htmlspecialchars(rawurlencode($f)) ?>" autocomplete="off">
        <input type="password" name="mdp" inputmode="numeric" autocomplete="current-password" placeholder="••••••••" aria-label="Mot de passe" required autofocus>
        <input type="hidden" name="retour" value="<?= htmlspecialchars($retour) ?>">
        <button type="submit">Entrer</button>
        <p class="erreur" role="alert"><?= htmlspecialchars($erreur) ?></p>
    </form>
</main>
</body>
</html><?php
    exit;
}

// Accès autorisé : on sert le fichier demandé (jamais un fichier caché, du PHP ou les données)
$chemin = realpath($racine . '/' . $f);
if ($chemin === false || strpos($chemin, $racine . DIRECTORY_SEPARATOR) !== 0 || !is_file($chemin)
    || preg_match('#(^|/)\.#', $f) || preg_match('/\.php$/i', $f) || strpos($f, 'api/') === 0) {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Introuvable.';
    exit;
}
$types = [
    'html' => 'text/html; charset=utf-8', 'css' => 'text/css; charset=utf-8', 'js' => 'text/javascript; charset=utf-8',
    'json' => 'application/json; charset=utf-8', 'svg' => 'image/svg+xml', 'png' => 'image/png', 'jpg' => 'image/jpeg',
    'jpeg' => 'image/jpeg', 'webp' => 'image/webp', 'ico' => 'image/x-icon', 'mp3' => 'audio/mpeg', 'wav' => 'audio/wav',
    'webmanifest' => 'application/manifest+json', 'txt' => 'text/plain; charset=utf-8', 'woff2' => 'font/woff2'
];
$ext = strtolower(pathinfo($chemin, PATHINFO_EXTENSION));
header('Content-Type: ' . ($types[$ext] ?? 'application/octet-stream'));
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-cache');
$modif = filemtime($chemin);
$etag = '"' . dechex($modif) . '-' . dechex(filesize($chemin)) . '"';
header('ETag: ' . $etag);
header('Last-Modified: ' . gmdate('D, d M Y H:i:s', $modif) . ' GMT');
if (($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); exit; }
header('Content-Length: ' . filesize($chemin));
if ($_SERVER['REQUEST_METHOD'] !== 'HEAD') readfile($chemin);
