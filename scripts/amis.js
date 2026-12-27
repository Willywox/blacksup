// =========================================================
// AMIS — ajouter des amis, accepter les demandes, classement entre amis
// Lien d'ami à partager : blacksup.com/?ami=Pseudo
// =========================================================
;(function () {
    const API = "api/profil.php"
    let donnees = null
    let amiEnAttente = null     // pseudo reçu par un lien ?ami=

    function appel(action, d) {
        return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(Object.assign({ action: action }, d || {})) })
            .then(function (r) { return r.json().catch(function () { return {} }).then(function (x) { if (!r.ok || x.erreur) { const e = new Error(x.erreur || "Connexion impossible"); e.statut = r.status; throw e } return x }) })
    }
    function image(p) { return p.photo || (p.avatar && window.Avatars ? Avatars.url(p.avatar) : null) }
    function avatar(p, cls) {
        const s = document.createElement("span"); s.className = "ami-avatar " + (cls || "")
        const img = image(p)
        if (img) { const i = document.createElement("img"); i.src = img; i.alt = ""; s.appendChild(i) }
        else { const t = document.createElement("span"); t.className = "profil-initiale"; t.textContent = p.pseudo.charAt(0).toUpperCase(); s.appendChild(t) }
        return s
    }
    function bouton(texte, cls, f) { const b = document.createElement("button"); b.type = "button"; b.className = cls; b.textContent = texte; b.addEventListener("click", function (e) { e.stopPropagation(); f(b) }); return b }
    function ligne(p, droite, surClic) {
        const li = document.createElement("li"); li.className = "ami-ligne" + (surClic ? " cliquable" : "")
        li.appendChild(avatar(p))
        const t = document.createElement("div"); t.className = "ami-textes"
        const n = document.createElement("p"); n.className = "ami-nom"; n.textContent = p.pseudo
        const d = document.createElement("p"); d.className = "ami-detail"; d.textContent = "Niveau " + p.niveau + " · " + p.xp + " pts"
        t.appendChild(n); t.appendChild(d)
        li.appendChild(t)
        if (droite) li.appendChild(droite)
        if (surClic) { li.tabIndex = 0; li.addEventListener("click", surClic); li.addEventListener("keydown", function (e) { if (e.key === "Enter") surClic() }) }
        return li
    }
    function action(nom, id) {
        son("clic")
        return appel(nom, { id: id }).then(function (r) {
            if (r.relation === "ami") { son("trouve"); confettis() }
            return charger().then(function () { if (window.Profil) Profil.recharger(); return r })
        }).catch(function (e) { $("am-erreur").textContent = e.message; son("erreur") })
    }

    // ---------- L'écran ----------
    function charger() {
        const moi = window.Profil && Profil.moi()
        $("am-sans-profil").hidden = !!moi
        $("am-contenu").hidden = !moi
        if (!moi) return Promise.resolve()
        return appel("amis").then(function (d) { donnees = d; rendre() }).catch(function (e) { $("am-erreur").textContent = e.message })
    }
    function rendre() {
        const d = donnees
        // Demandes reçues
        const r = $("am-recues"); r.textContent = ""
        $("am-recues-bloc").hidden = !d.recues.length
        d.recues.forEach(function (p) {
            const z = document.createElement("div"); z.className = "ami-actions"
            z.appendChild(bouton("Accepter", "ami-btn or", function () { action("accepter", p.id) }))
            z.appendChild(bouton("Refuser", "ami-btn", function () { action("refuser", p.id) }))
            r.appendChild(ligne(p, z, function () { ouvrirFiche(p.id) }))
        })
        // Classement entre amis (moi compris)
        const c = $("am-classement"); c.textContent = ""
        const tous = d.amis.concat([Object.assign({ moi: true }, d.moi)]).sort(function (a, b) { return b.xp - a.xp })
        $("am-nb").textContent = d.amis.length ? "(" + d.amis.length + ")" : ""
        $("am-vide").hidden = d.amis.length > 0
        tous.forEach(function (p, i) {
            const rang = document.createElement("span"); rang.className = "ami-rang"; rang.textContent = i + 1
            const li = ligne(p, rang, p.moi ? null : function () { ouvrirFiche(p.id) })
            if (p.moi) { li.classList.add("moi"); li.querySelector(".ami-nom").textContent = p.pseudo + " (toi)" }
            c.appendChild(li)
        })
        // Demandes envoyées
        const e = $("am-envoyees"); e.textContent = ""
        $("am-envoyees-bloc").hidden = !d.envoyees.length
        d.envoyees.forEach(function (p) { e.appendChild(ligne(p, bouton("Annuler", "ami-btn", function () { action("annuler", p.id) }), null)) })
    }

    // Recherche
    let attente = null
    $("am-recherche").addEventListener("input", function () {
        clearTimeout(attente)
        const q = this.value.trim()
        const ul = $("am-resultats")
        if (q.length < 2) { ul.textContent = ""; return }
        attente = setTimeout(function () {
            appel("recherche", { q: q }).then(function (d) {
                ul.textContent = ""
                if (!d.resultats.length) { const li = document.createElement("li"); li.className = "info-bas"; li.textContent = "Aucun profil « " + q + " »."; ul.appendChild(li); return }
                d.resultats.forEach(function (p) { ul.appendChild(ligne(p, boutonRelation(p), function () { ouvrirFiche(p.id) })) })
            }).catch(function (e) { $("am-erreur").textContent = e.message })
        }, 300)
    })
    function boutonRelation(p) {
        if (p.relation === "ami") { const s = document.createElement("span"); s.className = "ami-etat"; s.textContent = "Ami ✓"; return s }
        if (p.relation === "envoyee") return bouton("Envoyée · annuler", "ami-btn", function (b) { action("annuler", p.id).then(function () { p.relation = "aucune"; b.replaceWith(boutonRelation(p)) }) })
        if (p.relation === "recue") return bouton("Accepter", "ami-btn or", function (b) { action("accepter", p.id).then(function () { p.relation = "ami"; b.replaceWith(boutonRelation(p)) }) })
        return bouton("Ajouter", "ami-btn or", function (b) { action("demander", p.id).then(function (r) { if (r) { p.relation = r.relation; b.replaceWith(boutonRelation(p)) } }) })
    }

    // Partager mon lien d'ami
    $("am-partager").addEventListener("click", function () {
        const moi = window.Profil && Profil.moi()
        if (!moi) return
        const url = location.origin + location.pathname + "?ami=" + encodeURIComponent(moi.pseudo)
        const texte = "Ajoute-moi en ami sur Black's Up ! Mon pseudo : " + moi.pseudo
        if (navigator.share) { navigator.share({ title: "Black's Up", text: texte, url: url }).catch(function () { }); return }
        const b = this
        const fini = function () { b.textContent = "Lien copié !"; setTimeout(function () { b.textContent = "Partager mon lien d'ami" }, 1800) }
        if (navigator.clipboard) navigator.clipboard.writeText(texte + " " + url).then(fini, fini); else fini()
    })

    // ---------- La fiche d'un profil ----------
    function ouvrirFiche(id, pseudo) {
        $("am-erreur").textContent = ""
        appel("voir", id ? { id: id } : { pseudo: pseudo }).then(function (d) {
            const p = d.profil
            const f = $("ami-fiche")
            const ph = $("af-photo"); ph.textContent = ""; ph.appendChild(avatar(p, "grand"))
            $("af-pseudo").textContent = p.pseudo
            $("af-niveau").textContent = "Niveau " + p.niveau + " · " + p.xp + " pts"
            $("af-stats").textContent = p.parties + (p.parties > 1 ? " parties" : " partie") + " · " + p.victoires + (p.victoires > 1 ? " victoires" : " victoire") + " · " + p.nbAmis + (p.nbAmis > 1 ? " amis" : " ami")
            const t = $("af-titres"); t.textContent = ""
            Object.keys(p.titres || {}).sort(function (a, b) { return p.titres[b] - p.titres[a] }).slice(0, 8).forEach(function (n) { const s = document.createElement("span"); s.className = "pf-titre"; s.textContent = n + (p.titres[n] > 1 ? " ×" + p.titres[n] : ""); t.appendChild(s) })
            const z = $("af-actions"); z.textContent = ""
            if (p.relation === "aucune") z.appendChild(bouton("Ajouter en ami", "btn btn-or", function () { action("demander", p.id).then(function () { ouvrirFiche(p.id) }) }))
            if (p.relation === "envoyee") z.appendChild(bouton("Demande envoyée · annuler", "btn btn-contour", function () { action("annuler", p.id).then(function () { ouvrirFiche(p.id) }) }))
            if (p.relation === "recue") z.appendChild(bouton("Accepter sa demande", "btn btn-or", function () { action("accepter", p.id).then(function () { ouvrirFiche(p.id) }) }))
            if (p.relation === "ami") {
                const s = document.createElement("p"); s.className = "ami-etat"; s.textContent = "Vous êtes amis ✓"; z.appendChild(s)
                z.appendChild(bouton("Retirer de mes amis", "lien-discret", function (b) {
                    if (b.dataset.confirme !== "1") { b.dataset.confirme = "1"; b.textContent = "Sûr ? Toucher encore pour retirer"; return }
                    action("retirer", p.id).then(function () { fermerFiche() })
                }))
            }
            f.hidden = false
        }).catch(function (e) { $("am-erreur").textContent = e.message; son("erreur") })
    }
    function fermerFiche() { $("ami-fiche").hidden = true }
    $("af-fermer").addEventListener("click", fermerFiche)
    window.addEventListener("hashchange", function () { fermerFiche(); if (location.hash === "#amis") charger() })

    // ---------- Lien d'ami reçu : blacksup.com/?ami=Pseudo ----------
    ;(function () {
        const m = /[?&]ami=([^&#]+)/.exec(location.search)
        if (!m) return
        amiEnAttente = decodeURIComponent(m[1].replace(/\+/g, " ")).slice(0, 15)
        history.replaceState(null, "", location.pathname + location.hash)
        const essai = function (n) {
            if (window.Profil && Profil.moi()) { location.hash = "#amis"; setTimeout(function () { ouvrirFiche(null, amiEnAttente); amiEnAttente = null }, 300); return }
            if (n > 12) { location.hash = "#profil"; const ex = $("pf-explication"); if (ex) ex.textContent = "Crée ton profil (ou connecte-toi) pour ajouter " + amiEnAttente + " en ami."; return }
            setTimeout(function () { essai(n + 1) }, 250)
        }
        essai(0)
    })()

    // ---------- Les joueurs de la partie en ligne ----------
    let idsPartie = []
    function ouvrirPartie(ids) {
        idsPartie = ids.slice()
        $("ap-erreur").textContent = ""
        $("amis-partie").hidden = false
        rendrePartie()
    }
    function rendrePartie() {
        const ul = $("ap-liste")
        appel("relations", { ids: idsPartie }).then(function (d) {
            ul.textContent = ""
            if (!d.joueurs.length) { const li = document.createElement("li"); li.className = "info-bas"; li.textContent = "Personne d'autre n'a de profil dans cette partie."; ul.appendChild(li); return }
            d.joueurs.forEach(function (p) {
                let droite
                if (p.relation === "ami") { droite = document.createElement("span"); droite.className = "ami-etat"; droite.textContent = "Ami ✓" }
                else if (p.relation === "envoyee") droite = bouton("Envoyée · annuler", "ami-btn", function () { actionPartie("annuler", p.id) })
                else if (p.relation === "recue") droite = bouton("Accepter", "ami-btn or", function () { actionPartie("accepter", p.id) })
                else droite = bouton("Ajouter", "ami-btn or", function () { actionPartie("demander", p.id) })
                ul.appendChild(ligne(p, droite, null))
            })
        }).catch(function (e) { $("ap-erreur").textContent = e.message })
    }
    function actionPartie(nom, id) {
        son("clic")
        appel(nom, { id: id }).then(function (r) {
            if (r.relation === "ami") { son("trouve"); confettis() }
            if (window.Profil) Profil.recharger()
            rendrePartie()
        }).catch(function (e) { $("ap-erreur").textContent = e.message; son("erreur") })
    }
    $("ap-fermer").addEventListener("click", function () { $("amis-partie").hidden = true })
    window.addEventListener("hashchange", function () { $("amis-partie").hidden = true })
    // Sur le téléphone de l'hôte : le bouton dans l'écran de la soirée
    function majBoutonHote() {
        const b = $("so-amis")
        const moi = window.Profil && Profil.moi()
        const ids = window.Profil && Profil.idsSalle ? Profil.idsSalle().filter(function (x) { return !moi || x !== moi.id }) : []
        const ok = !!(moi && ids.length && window.Salle && Salle.actif())
        b.hidden = !ok
        if (ok) b.textContent = "Ajouter des joueurs en amis (" + ids.length + ")"
    }
    $("so-amis").addEventListener("click", function () {
        const moi = window.Profil && Profil.moi()
        ouvrirPartie(Profil.idsSalle().filter(function (x) { return !moi || x !== moi.id }))
    })
    new MutationObserver(function () { if ($("ecran-soiree").classList.contains("actif")) majBoutonHote() }).observe($("ecran-soiree"), { attributes: true, attributeFilter: ["class"] })
    setInterval(function () { if ($("ecran-soiree").classList.contains("actif")) majBoutonHote() }, 3000)

    window.Amis = { charger: charger, ouvrirPartie: ouvrirPartie }
})()
