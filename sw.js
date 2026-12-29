// =========================================================
// Service worker : permet de jouer sans connexion.
// Quand vous modifiez le site, augmentez le numéro de VERSION
// pour que tous les téléphones récupèrent la nouvelle version.
// =========================================================

const VERSION = "blacksup-v74"

const FICHIERS = [
    "./",
    "./index.html",
    "./regles.html",
    "./CAJOUE.html",
    "./styles.css",
    "./manifest.json",
    "./scripts/animations.js",
    "./scripts/app.js",
    "./scripts/jeu.js",
    "./scripts/passe-mot.js",
    "./scripts/infiltre-paires.js",
    "./scripts/infiltre.js",
    "./scripts/crea-mime.js",
    "./scripts/dieux.js",
    "./scripts/outils-joueurs.js",
    "./scripts/songs.js",
    "./scripts/songs-up.js",
    "./scripts/qui-mytho-contenus.js",
    "./scripts/qui-de-nous.js",
    "./scripts/mytho.js",
    "./scripts/neuf-questions.js",
    "./scripts/neuf.js",
    "./scripts/zamours-questions.js",
    "./scripts/zamours.js",
    "./scripts/sondage-questions.js",
    "./scripts/sondage.js",
    "./scripts/forum.js",
    "./scripts/sel-poivre-themes.js",
    "./scripts/sel-poivre.js",
    "./scripts/dessin.js",
    "./scripts/telephone-phrases.js",
    "./scripts/telephone.js",
    "./scripts/avatars.js",
    "./scripts/profil.js",
    "./scripts/amis.js",
    "./scripts/evenements.js",
    "./scripts/signaler.js",
    "./scripts/camera.js",
    "./scripts/soiree.js",
    "./scripts/en-ligne.js",
    "./scripts/apparence.js",
    "./scripts/adulte.js",
    "./scripts/mots.js",
    "./scripts/mots-adultes.js",
    "./scripts/sons.js",
    "./sons/clic.mp3",
    "./sons/tic.mp3",
    "./sons/lancer.mp3",
    "./sons/trouve.mp3",
    "./sons/erreur.mp3",
    "./sons/temps-ecoule.mp3",
    "./sons/fin-manche.mp3",
    "./sons/victoire.mp3",
    "./sons/ambiance.wav",
    "./icones/icone.svg",
    "./icones/icone-192.png",
    "./icones/icone-512.png",
    "./icones/apple-touch-icon.png",
    "./icones/favicon-32.png"
]

// Le site est protégé par mot de passe : on ne met de côté que ce que le serveur accepte de donner
// (sans le mot de passe, rien n'est gardé et l'ancienne version disparaît).
function precacher() {
    return caches.open(VERSION).then(function (cache) {
        return Promise.all(FICHIERS.map(function (f) {
            return fetch(f, { cache: "reload", credentials: "same-origin" })
                .then(function (rep) { if (rep.ok) return cache.put(f, rep) })
                .catch(function () {})
        }))
    })
}
self.addEventListener("install", function (e) {
    e.waitUntil(precacher().then(function () { return self.skipWaiting() }))
})

// Activation : on supprime les anciennes versions
self.addEventListener("activate", function (e) {
    e.waitUntil(
        caches.keys().then(function (cles) {
            return Promise.all(cles.filter(function (c) { return c !== VERSION }).map(function (c) { return caches.delete(c) }))
        }).then(function () { return self.clients.claim() })
    )
})

self.addEventListener("fetch", function (e) {
    const req = e.request
    if (req.method !== "GET") return
    const url = new URL(req.url)
    if (url.pathname.indexOf("/api/") !== -1) return   // les parties en ligne ne passent jamais par le cache

    // Polices Google : on les garde une fois téléchargées
    if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
        e.respondWith(
            caches.open(VERSION).then(function (cache) {
                return cache.match(req).then(function (enCache) {
                    return enCache || fetch(req).then(function (rep) {
                        cache.put(req, rep.clone())
                        return rep
                    })
                })
            })
        )
        return
    }

    if (url.origin !== self.location.origin) return

    // Fichiers du site : le réseau d'abord (pour avoir la dernière version),
    // et la copie gardée de côté si on n'a pas de connexion
    // ou si le réseau est trop lent (plus de 3 secondes).
    e.respondWith(
        caches.match(req, { ignoreSearch: true }).then(function (enCache) {
            const reseau = fetch(req).then(function (rep) {
                // Accès refusé (mot de passe) : on oublie tout ce qui était gardé
                if (rep.status === 401) { caches.keys().then(function (cles) { cles.forEach(function (c) { caches.delete(c) }) }); return rep }
                // Première page chargée avec le mot de passe : on garde tout le site pour jouer hors connexion
                if (rep.ok && req.mode === "navigate") caches.open(VERSION).then(function (c) { return c.match("./scripts/jeu.js") }).then(function (deja) { if (!deja) precacher() })
                if (rep.ok) {
                    const copie = rep.clone()
                    caches.open(VERSION).then(function (cache) { cache.put(req, copie) })
                }
                return rep
            })
            if (!enCache) {
                return reseau.catch(function () { return caches.match("./index.html") })
            }
            // Une page : on attend le réseau (pour que le mot de passe soit toujours demandé si besoin)
            if (req.mode === "navigate") return reseau.catch(function () { return enCache })
            const delai = new Promise(function (ok) { setTimeout(function () { ok(enCache) }, 3000) })
            return Promise.race([reseau.catch(function () { return enCache }), delai])
        })
    )
})
