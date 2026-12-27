// =========================================================
// AVATARS — des personnages dessinés (originaux), pour ceux qui ne veulent pas de photo
// Inspirés des styles hip-hop / R&B : durag, bob, locks, tresses, afro, grillz, chaînes…
// Chaque avatar est un petit dessin SVG fabriqué à partir de quelques réglages.
// =========================================================
;(function () {
    const OR = "#D4AF6A", OR_CLAIR = "#F1D9A0", NUIT = "#17120c", TRAIT = "#1b120b"
    const PEAUX = { a: "#8d5524", b: "#6b3e26", c: "#c68642", d: "#4a2a17", e: "#a8693a" }

    const AVATARS = [
        { id: "boss",      nom: "Le Boss",          peau: "a", cheveux: "fade",    barbe: true,  lunettes: "noires", chaine: true,  haut: "#2a2a2a" },
        { id: "reine",     nom: "La Reine",         peau: "c", cheveux: "afro",    couronne: true, boucles: true,   haut: "#7a2e3a" },
        { id: "durag",     nom: "Mister Durag",     peau: "b", couvre: "durag", couleurCouvre: "#3b5bdb", chaine: true, grillz: true, haut: "#f4f1ea" },
        { id: "bob",       nom: "Bob Gang",         peau: "e", couvre: "bob", couleurCouvre: "#c9a227", barbe: true, haut: "#1f3a2e" },
        { id: "poete",     nom: "Le Poète",         peau: "d", cheveux: "locks",   lunettes: "rondes", haut: "#5b4636" },
        { id: "puffs",     nom: "Miss Puffs",       peau: "a", cheveux: "puffs",   boucles: true, haut: "#e07a5f" },
        { id: "beatmaker", nom: "Le Beatmaker",     peau: "c", cheveux: "rase",    casque: true, barbe: true, haut: "#264653" },
        { id: "chill",     nom: "Le Chill",         peau: "b", couvre: "bonnet", couleurCouvre: "#d62828", haut: "#3d405b" },
        { id: "goat",      nom: "Le GOAT",          peau: "d", cheveux: "fade",    couronne: true, chaine: true, grillz: true, haut: "#111111" },
        { id: "diva",      nom: "La Diva",          peau: "e", couvre: "foulard", couleurCouvre: "#f2a541", boucles: true, haut: "#2b2d42" },
        { id: "kaira",     nom: "Le Kaïra",         peau: "a", couvre: "casquette", couleurCouvre: "#222222", chaine: true, haut: "#9d0208" },
        { id: "tresses",   nom: "Tresses Gang",     peau: "b", cheveux: "tresses", lunettes: "noires", haut: "#3a5a40" },
        { id: "patronne",  nom: "La Patronne",      peau: "c", cheveux: "chignon", lunettes: "noires", boucles: true, haut: "#000000" },
        { id: "bandana",   nom: "Bandana Boy",      peau: "e", cheveux: "fade",    couvre: "bandana", couleurCouvre: "#1d4ed8", barbe: true, haut: "#f4f1ea" },
        { id: "locksor",   nom: "Locks d'or",       peau: "d", cheveux: "locksOr", boucles: true, haut: "#6d597a" },
        { id: "doc",       nom: "Le Doc",           peau: "a", cheveux: "afroCourt", lunettes: "rondes", barbe: true, haut: "#e9c46a" }
    ]

    function fonce(hex, k) {
        const n = parseInt(hex.slice(1), 16)
        const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k)
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)
    }

    // Fonds colorés et chauds, pour que les cheveux ressortent
    const FONDS = ["#d9b26f", "#c9805f", "#7ba7a0", "#9d8bc4", "#d8946d", "#8bab6e", "#c8a55c", "#7290bf"]
    function svg(a) {
        const fond = FONDS[AVATARS.indexOf(a) % FONDS.length]
        const peau = PEAUX[a.peau] || PEAUX.a, ombre = fonce(peau, .78), cheveux = a.cheveux === "locksOr" ? "#2b1a0f" : "#1a120c"
        const c = a.couleurCouvre || "#333"
        let derriere = "", devant = "", tete = "", haut = ""
        // Cheveux derrière la tête
        if (a.cheveux === "afro") derriere += '<circle cx="60" cy="44" r="33" fill="' + cheveux + '"/>'
        if (a.cheveux === "afroCourt") derriere += '<ellipse cx="60" cy="40" rx="27" ry="22" fill="' + cheveux + '"/>'
        if (a.cheveux === "puffs") derriere += '<circle cx="35" cy="28" r="13" fill="' + cheveux + '"/><circle cx="85" cy="28" r="13" fill="' + cheveux + '"/>'
        if (a.cheveux === "chignon") derriere += '<circle cx="60" cy="22" r="12" fill="' + cheveux + '"/>'
        if (a.cheveux === "locks" || a.cheveux === "locksOr") {
            for (let i = 0; i < 7; i++) {
                const x = 34 + i * 8.6, h = 40 + (i % 2) * 8
                derriere += '<rect x="' + (x - 3.5) + '" y="34" width="7" height="' + h + '" rx="3.5" fill="' + cheveux + '"/>'
                if (a.cheveux === "locksOr") derriere += '<rect x="' + (x - 3.5) + '" y="' + (34 + h - 10) + '" width="7" height="4" fill="' + OR + '"/>'
            }
        }
        if (a.couvre === "durag") derriere += '<path d="M76 44 C92 52 96 74 90 92 C86 80 82 66 74 56 Z" fill="' + fonce(c, .8) + '"/>'
        // Le haut (épaules)
        haut += '<path d="M10 124 C14 94 36 84 60 84 C84 84 106 94 110 124 Z" fill="' + a.haut + '"/>'
        haut += '<path d="M48 85 Q60 96 72 85" fill="none" stroke="' + fonce(a.haut === "#000000" ? "#333333" : a.haut, .7) + '" stroke-width="3"/>'
        if (a.chaine) haut += '<path d="M44 86 Q60 108 76 86" fill="none" stroke="' + OR + '" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="101" r="5" fill="' + OR + '" stroke="' + OR_CLAIR + '" stroke-width="1.2"/>'
        // Cou et tête
        tete += '<rect x="52" y="68" width="16" height="20" rx="6" fill="' + ombre + '"/>'
        tete += '<circle cx="38" cy="58" r="5.5" fill="' + ombre + '"/><circle cx="82" cy="58" r="5.5" fill="' + ombre + '"/>'
        tete += '<ellipse cx="60" cy="55" rx="22" ry="25" fill="' + peau + '"/>'
        if (a.barbe) tete += '<path d="M39 58 C40 74 50 82 60 82 C70 82 80 74 81 58 C78 70 70 75 60 75 C50 75 42 70 39 58 Z" fill="' + cheveux + '" opacity=".92"/>'
        // Visage
        if (!a.lunettes) tete += '<ellipse cx="51.5" cy="55" rx="2.7" ry="3.2" fill="' + TRAIT + '"/><ellipse cx="68.5" cy="55" rx="2.7" ry="3.2" fill="' + TRAIT + '"/><circle cx="52.5" cy="54" r=".9" fill="#fff"/><circle cx="69.5" cy="54" r=".9" fill="#fff"/>'
        tete += '<path d="M46 48 Q51 45.5 56 47.5 M64 47.5 Q69 45.5 74 48" fill="none" stroke="' + TRAIT + '" stroke-width="2" stroke-linecap="round"/>'
        tete += '<path d="M57.5 60 Q60 64.5 62.5 60" fill="none" stroke="' + fonce(peau, .6) + '" stroke-width="1.6" stroke-linecap="round"/>'
        if (a.grillz) tete += '<path d="M51 68 Q60 75.5 69 68 Z" fill="' + OR + '" stroke="' + TRAIT + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M55 69.6 V72 M60 70.3 V73.2 M65 69.6 V72" stroke="' + fonce(OR, .7) + '" stroke-width="1"/>'
        else tete += '<path d="M52 68 Q60 74 68 68" fill="none" stroke="' + TRAIT + '" stroke-width="2.2" stroke-linecap="round"/>'
        if (a.boucles) tete += '<circle cx="37" cy="66" r="5" fill="none" stroke="' + OR + '" stroke-width="2"/><circle cx="83" cy="66" r="5" fill="none" stroke="' + OR + '" stroke-width="2"/>'
        // Cheveux devant
        const calotte = '<path d="M38 52 C37 33 47 27 60 27 C73 27 83 33 82 52 C78 41 70 37 60 37 C50 37 42 41 38 52 Z" fill="' + cheveux + '"/>'
        if (a.cheveux === "fade" || a.cheveux === "afroCourt") devant += calotte
        if (a.cheveux === "rase") devant += '<path d="M38 50 C38 34 48 29 60 29 C72 29 82 34 82 50 C78 40 70 36 60 36 C50 36 42 40 38 50 Z" fill="' + cheveux + '" opacity=".55"/>'
        if (a.cheveux === "afro") devant += '<path d="M36 50 C34 30 46 22 60 22 C74 22 86 30 84 50 C78 38 70 34 60 34 C50 34 42 38 36 50 Z" fill="' + cheveux + '"/>'
        if (a.cheveux === "puffs" || a.cheveux === "chignon" || a.cheveux === "locks" || a.cheveux === "locksOr") devant += calotte
        if (a.cheveux === "tresses") {
            devant += calotte
            for (let i = 0; i < 5; i++) { const x = 46 + i * 7; devant += '<path d="M' + x + ' 29 Q' + (x + (i - 2) * 2) + ' 38 ' + (x + (i - 2) * 4) + ' 46" fill="none" stroke="#3a2a1d" stroke-width="1.4"/>' }
        }
        // Couvre-chefs
        if (a.couvre === "durag") devant += '<path d="M36 52 C34 30 46 22 60 22 C76 22 87 32 84 52 C80 42 72 38 60 38 C48 38 40 42 36 52 Z" fill="' + c + '"/><path d="M48 27 Q60 23 72 28" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/><path d="M60 22 V38" stroke="' + fonce(c, .75) + '" stroke-width="1.6"/>'
        if (a.couvre === "bob") devant += '<ellipse cx="60" cy="40" rx="34" ry="7" fill="' + fonce(c, .82) + '"/><path d="M38 41 C38 24 48 18 60 18 C72 18 82 24 82 41 Z" fill="' + c + '"/><path d="M38 36 H82" stroke="' + fonce(c, .7) + '" stroke-width="2"/>'
        if (a.couvre === "bonnet") devant += '<path d="M36 46 C35 26 46 17 60 17 C74 17 85 26 84 46 Z" fill="' + c + '"/><rect x="35" y="39" width="50" height="10" rx="5" fill="' + fonce(c, .78) + '"/><path d="M44 39 V49 M52 39 V49 M60 39 V49 M68 39 V49 M76 39 V49" stroke="' + fonce(c, .6) + '" stroke-width="1"/>'
        if (a.couvre === "casquette") devant += '<path d="M37 45 C36 27 47 21 60 21 C73 21 84 27 83 45 Z" fill="' + c + '"/><path d="M37 45 C48 40 72 40 83 45" fill="none" stroke="' + fonce(c, .6) + '" stroke-width="2"/><rect x="54" y="38" width="12" height="5" rx="2" fill="' + OR + '"/><circle cx="60" cy="22" r="2" fill="' + fonce(c, .6) + '"/>'
        if (a.couvre === "bandana") devant += '<path d="M37 44 C40 36 50 33 60 33 C70 33 80 36 83 44 L83 48 C78 42 70 40 60 40 C50 40 42 42 37 48 Z" fill="' + c + '"/><path d="M83 44 L94 40 L90 50 Z" fill="' + fonce(c, .8) + '"/><circle cx="48" cy="40" r="1" fill="#fff"/><circle cx="60" cy="37.5" r="1" fill="#fff"/><circle cx="72" cy="40" r="1" fill="#fff"/>'
        if (a.couvre === "foulard") devant += '<path d="M35 50 C30 24 44 8 62 9 C80 10 90 26 85 50 C79 39 70 35 60 35 C50 35 41 39 35 50 Z" fill="' + c + '"/><path d="M44 22 Q62 14 78 26 M40 34 Q60 24 82 36" fill="none" stroke="' + fonce(c, .7) + '" stroke-width="2"/><circle cx="62" cy="10" r="6" fill="' + fonce(c, .85) + '"/>'
        if (a.couronne) devant += '<path d="M42 30 L46 14 L53 24 L60 10 L67 24 L74 14 L78 30 Z" fill="' + OR + '" stroke="' + OR_CLAIR + '" stroke-width="1.2" stroke-linejoin="round"/><circle cx="60" cy="10" r="2.4" fill="#d62828"/><rect x="42" y="28" width="36" height="5" rx="1.5" fill="' + fonce(OR, .85) + '"/>'
        if (a.casque) devant += '<path d="M33 58 C30 26 90 26 87 58" fill="none" stroke="#222" stroke-width="5" stroke-linecap="round"/><rect x="28" y="50" width="11" height="18" rx="5" fill="#222" stroke="' + OR + '" stroke-width="1.5"/><rect x="81" y="50" width="11" height="18" rx="5" fill="#222" stroke="' + OR + '" stroke-width="1.5"/>'
        if (a.lunettes === "noires") devant += '<rect x="42" y="49" width="16" height="11" rx="4" fill="#0d0d0d" stroke="' + OR + '" stroke-width="1.4"/><rect x="62" y="49" width="16" height="11" rx="4" fill="#0d0d0d" stroke="' + OR + '" stroke-width="1.4"/><path d="M58 53 H62" stroke="' + OR + '" stroke-width="1.6"/><path d="M45 51.5 L50 51.5" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>'
        if (a.lunettes === "rondes") devant += '<circle cx="51" cy="55" r="6.5" fill="#ffffff" fill-opacity=".12" stroke="' + OR + '" stroke-width="1.8"/><circle cx="69" cy="55" r="6.5" fill="#ffffff" fill-opacity=".12" stroke="' + OR + '" stroke-width="1.8"/><path d="M57.5 55 H62.5" stroke="' + OR + '" stroke-width="1.6"/><circle cx="51" cy="55" r="2.3" fill="' + TRAIT + '"/><circle cx="69" cy="55" r="2.3" fill="' + TRAIT + '"/>'
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">' +
            '<defs><clipPath id="r"><circle cx="60" cy="60" r="58"/></clipPath><radialGradient id="f" cx="50%" cy="30%" r="75%"><stop offset="0" stop-color="' + fonce(fond, 1.12 > 1 ? 1 : 1) + '"/><stop offset="1" stop-color="' + fonce(fond, .62) + '"/></radialGradient></defs>' +
            '<circle cx="60" cy="60" r="60" fill="url(#f)"/>' +
            '<g clip-path="url(#r)">' + derriere + haut + tete + devant + '</g>' +
            '<circle cx="60" cy="60" r="58.5" fill="none" stroke="' + OR + '" stroke-opacity=".55" stroke-width="2"/></svg>'
    }

    function trouver(id) { return AVATARS.filter(function (a) { return a.id === id })[0] || null }
    function url(id) { const a = trouver(id); return a ? "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg(a)) : null }
    // En image carrée (pour la photo des joueurs dans les parties)
    function enImage(id, taille) {
        const u = url(id)
        if (!u) return Promise.resolve(null)
        taille = taille || 160
        return new Promise(function (ok) {
            const img = new Image()
            img.onload = function () {
                try {
                    const c = document.createElement("canvas"); c.width = c.height = taille
                    const ctx = c.getContext("2d"); ctx.fillStyle = NUIT; ctx.fillRect(0, 0, taille, taille)
                    ctx.drawImage(img, 0, 0, taille, taille)
                    ok(c.toDataURL("image/jpeg", .9))
                } catch (e) { ok(null) }
            }
            img.onerror = function () { ok(null) }
            img.src = u
        })
    }
    window.Avatars = { liste: AVATARS, url: url, enImage: enImage, trouver: trouver }
})()
