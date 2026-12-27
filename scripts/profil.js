// =========================================================
// PROFIL — pseudo unique + code à 4 chiffres
// Le téléphone reste connecté (cookie posé par api/profil.php).
// À la fin de chaque partie, les résultats s'ajoutent tout seuls aux profils des joueurs :
//  - sur ce téléphone : le propriétaire du profil, s'il fait partie des joueurs
//  - en ligne : chaque joueur connecté à son profil sur son propre téléphone
// =========================================================
;(function () {
    const API = "api/profil.php"
    const NIVEAUX = ["Rookie", "Rookie", "Habitué", "Ambianceur", "Ambianceur", "Boss de la soirée", "Boss de la soirée", "Légende", "Légende", "GOAT"]
    let moi = null
    const profilsSalle = {}      // en ligne (téléphone de l'hôte) : prénom → id de profil

    function appel(action, donnees) {
        return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(Object.assign({ action: action }, donnees || {})) })
            .then(function (r) { return r.json().catch(function () { return {} }).then(function (d) { if (!r.ok || d.erreur) { const e = new Error(d.erreur || "Connexion impossible"); e.statut = r.status; throw e } return d }) })
    }
    function cle(n) { return String(n || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "") }
    // L'image d'un profil : sa photo, sinon son avatar dessiné
    function imageDe(p) { return p ? (p.photo || (p.avatar && window.Avatars ? Avatars.url(p.avatar) : null)) : null }
    function nomNiveau(n) { return NIVEAUX[Math.min(n, NIVEAUX.length) - 1] || "GOAT" }
    function ecrireLocal(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }

    // Le pseudo et la photo du profil remplissent tout seuls les champs « prénom » et « photo » des parties
    function appliquer(p) {
        moi = p
        if (p) {
            ecrireLocal("blacksup-mon-prenom", p.pseudo)
            if (p.photo) photoEnDataUrl(p.photo).then(function (d) { if (d) ecrireLocal("blacksup-ma-photo", d) })
            else if (p.avatar && window.Avatars) Avatars.enImage(p.avatar).then(function (d) { if (d) ecrireLocal("blacksup-ma-photo", d) })
        }
        majBouton()
        if (window.SoireesJeux) SoireesJeux.majCompteur()
        if (location.hash === "#profil") rendre()
    }
    function photoEnDataUrl(url) {
        return fetch(url, { credentials: "same-origin" }).then(function (r) { return r.ok ? r.blob() : null }).then(function (b) {
            if (!b) return null
            return new Promise(function (ok) { const f = new FileReader(); f.onload = function () { ok(f.result) }; f.onerror = function () { ok(null) }; f.readAsDataURL(b) })
        }).catch(function () { return null })
    }

    // ---------- Le bouton de l'accueil ----------
    function majBouton() {
        const b = $("btn-profil")
        if (!b) return
        b.textContent = ""
        const av = document.createElement("span"); av.className = "puce-profil-avatar"
        if (imageDe(moi)) { const i = document.createElement("img"); i.src = imageDe(moi); i.alt = ""; av.appendChild(i) }
        else if (moi) { const s = document.createElement("span"); s.className = "profil-initiale"; s.textContent = moi.pseudo.charAt(0).toUpperCase(); av.appendChild(s) }
        else av.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"></circle><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"></path></svg>'
        b.appendChild(av)
        const t = document.createElement("span"); t.className = "puce-profil-texte"
        t.textContent = moi ? moi.pseudo + " · niv. " + moi.niveau : "Créer mon profil"
        b.appendChild(t)
        b.setAttribute("aria-label", moi ? "Mon profil : " + moi.pseudo + ", niveau " + moi.niveau : "Créer mon profil")
        b.classList.toggle("connecte", !!moi)
        // Pastille rouge : des demandes d'amis en attente
        if (moi && moi.nbDemandes) { const p = document.createElement("span"); p.className = "puce-profil-alerte"; p.textContent = moi.nbDemandes; p.setAttribute("aria-label", moi.nbDemandes + " demande(s) d'ami"); b.appendChild(p) }
    }

    // ---------- L'écran profil ----------
    let mode = "creer"          // creer | connexion
    let photoNouvelle = null
    let avatarNouveau = null
    // La grille des avatars (création du profil ou changement)
    function grilleAvatars(zone, choisi, surChoix) {
        zone.textContent = ""
        if (!window.Avatars) return
        Avatars.liste.forEach(function (a) {
            const b = document.createElement("button"); b.type = "button"
            b.className = "pf-avatar" + (choisi === a.id ? " choisi" : "")
            b.setAttribute("aria-pressed", choisi === a.id ? "true" : "false")
            b.setAttribute("aria-label", a.nom)
            const i = document.createElement("img"); i.src = Avatars.url(a.id); i.alt = ""
            const n = document.createElement("span"); n.textContent = a.nom
            b.appendChild(i); b.appendChild(n)
            b.addEventListener("click", function () { son("clic"); surChoix(a.id) })
            zone.appendChild(b)
        })
    }
    function rendre() {
        $("pf-invite").hidden = !!moi
        $("pf-carte").hidden = !moi
        if (!moi) { rendreFormulaire(); return }
        const ph = $("pf-photo"); ph.textContent = ""
        if (imageDe(moi)) { const i = document.createElement("img"); i.src = imageDe(moi); i.alt = ""; ph.appendChild(i) }
        else { const s = document.createElement("span"); s.className = "profil-initiale"; s.textContent = moi.pseudo.charAt(0).toUpperCase(); ph.appendChild(s) }
        $("pf-pseudo").textContent = moi.pseudo
        $("pf-niveau").textContent = "Niveau " + moi.niveau + " · " + nomNiveau(moi.niveau)
        const total = Math.max(1, moi.xpSuivant - moi.xpNiveau)
        $("pf-barre").style.width = Math.min(100, 100 * (moi.xp - moi.xpNiveau) / total) + "%"
        $("pf-xp").textContent = moi.xp + " points · encore " + Math.max(0, moi.xpSuivant - moi.xp) + " pour le niveau " + (moi.niveau + 1)
        $("pf-parties").textContent = moi.parties
        $("pf-victoires").textContent = moi.victoires
        $("pf-taux").textContent = moi.parties ? Math.round(100 * moi.victoires / moi.parties) + " %" : "—"
        // Titres gagnés
        const t = $("pf-titres"); t.textContent = ""
        const titres = Object.keys(moi.titres || {}).sort(function (a, b) { return moi.titres[b] - moi.titres[a] })
        $("pf-titres-bloc").hidden = !titres.length
        titres.forEach(function (n) { const s = document.createElement("span"); s.className = "pf-titre"; s.textContent = n + (moi.titres[n] > 1 ? " ×" + moi.titres[n] : ""); t.appendChild(s) })
        // Par jeu
        const l = $("pf-jeux"); l.textContent = ""
        const jeux = Object.keys(moi.jeux || {}).sort(function (a, b) { return moi.jeux[b].parties - moi.jeux[a].parties })
        $("pf-jeux-bloc").hidden = !jeux.length
        jeux.forEach(function (id) {
            const li = document.createElement("li")
            const n = document.createElement("span"); n.textContent = nomJeu(id)
            const v = document.createElement("span"); v.className = "pf-jeu-chiffres"; v.textContent = moi.jeux[id].parties + (moi.jeux[id].parties > 1 ? " parties" : " partie") + " · " + moi.jeux[id].victoires + (moi.jeux[id].victoires > 1 ? " victoires" : " victoire")
            li.appendChild(n); li.appendChild(v); l.appendChild(li)
        })
        $("pf-amis").firstChild.textContent = "Mes amis" + (moi.nbAmis ? " (" + moi.nbAmis + ")" : "") + " "
        $("pf-badge").hidden = !moi.nbDemandes
        $("pf-badge").textContent = moi.nbDemandes
        $("pf-depuis").textContent = "Profil créé le " + new Date(moi.cree).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })
    }
    function nomJeu(id) {
        const noms = { "blacksup": "Black's Up", "passe-mot": "Passe-Mot", "songs-up": "Songs Up", "mytho": "Mytho", "dieux": "Les Dieux", "infiltre": "Infiltré", "crea-mime": "Créa-Mime", "neuf": "Les 9", "zamours": "Les Z'amours", "sondage": "100 personnes ont dit", "qui-de-nous": "Qui de nous" }
        return noms[id] || id
    }
    function rendreFormulaire() {
        const creer = mode === "creer"
        $("pf-onglet-creer").classList.toggle("actif", creer); $("pf-onglet-creer").setAttribute("aria-pressed", creer ? "true" : "false")
        $("pf-onglet-connexion").classList.toggle("actif", !creer); $("pf-onglet-connexion").setAttribute("aria-pressed", !creer ? "true" : "false")
        $("pf-bloc-photo").hidden = !creer
        $("pf-bloc-code2").hidden = !creer
        $("pf-valider").textContent = creer ? "Créer mon profil" : "Me connecter"
        $("pf-explication").textContent = creer
            ? "Choisis un pseudo unique et un code à 4 chiffres. Ton téléphone restera connecté ; sur un autre téléphone, il suffira de taper ton pseudo et ton code."
            : "Tape ton pseudo et ton code à 4 chiffres pour retrouver ton profil sur ce téléphone."
        const b = $("pf-photo-btn"); b.textContent = ""
        $("pf-avatars-bloc").hidden = !creer
        grilleAvatars($("pf-avatars"), avatarNouveau, function (id) { avatarNouveau = avatarNouveau === id ? null : id; photoNouvelle = null; rendreFormulaire() })
        const img = photoNouvelle || (avatarNouveau && window.Avatars ? Avatars.url(avatarNouveau) : null)
        if (img) { const i = document.createElement("img"); i.src = img; i.alt = ""; b.appendChild(i); b.classList.add("a-photo") }
        else { b.classList.remove("a-photo"); b.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>' }
        majValider()
    }
    let attenteDispo = null, pseudoLibre = null
    function majValider() {
        const p = $("pf-champ-pseudo").value.trim(), c = $("pf-champ-code").value, c2 = $("pf-champ-code2").value
        let ok = p.length >= 2 && /^\d{4}$/.test(c)
        if (mode === "creer") ok = ok && c === c2 && pseudoLibre !== false
        $("pf-valider").disabled = !ok
        const aide = $("pf-aide")
        if (mode === "creer" && c2.length === 4 && c !== c2) { aide.textContent = "Les deux codes ne sont pas pareils."; aide.className = "aide-champ alerte" }
        else if (mode === "creer" && pseudoLibre === false && p.length >= 2) { aide.textContent = "« " + p + " » est déjà pris. Choisis un autre pseudo."; aide.className = "aide-champ alerte" }
        else if (mode === "creer" && pseudoLibre === true && p.length >= 2) { aide.textContent = "« " + p + " » est libre ✓"; aide.className = "aide-champ" }
        else { aide.textContent = ""; aide.className = "aide-champ" }
    }
    $("pf-champ-pseudo").addEventListener("input", function () {
        pseudoLibre = null
        majValider()
        clearTimeout(attenteDispo)
        const p = this.value.trim()
        if (mode !== "creer" || p.length < 2) return
        attenteDispo = setTimeout(function () {
            appel("dispo", { pseudo: p }).then(function (d) { if ($("pf-champ-pseudo").value.trim() === p) { pseudoLibre = !!d.libre; majValider() } }).catch(function () { })
        }, 350)
    })
    ;["pf-champ-code", "pf-champ-code2"].forEach(function (id) {
        $(id).addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 4); majValider() })
    })
    $("pf-onglet-creer").addEventListener("click", function () { mode = "creer"; $("pf-erreur").textContent = ""; rendreFormulaire() })
    $("pf-onglet-connexion").addEventListener("click", function () { mode = "connexion"; $("pf-erreur").textContent = ""; rendreFormulaire() })
    $("pf-photo-btn").addEventListener("click", function () { window.ouvrirCamera($("pf-fichier")) })
    $("pf-fichier").addEventListener("change", function () {
        const f = this.photoPrise || (this.files && this.files[0])
        this.photoPrise = null
        this.value = ""
        if (!f) return
        window.lirePhotoCarree(f).then(function (d) {
            if (moi) appel("changer-photo", { photo: d }).then(function (r) { appliquer(r.profil); son("trouve") }).catch(function (e) { alerte(e.message) })
            else { photoNouvelle = d; avatarNouveau = null; rendreFormulaire(); son("trouve") }
        })
    })
    $("pf-valider").addEventListener("click", function () {
        const b = this
        b.disabled = true
        $("pf-erreur").textContent = ""
        const d = { pseudo: $("pf-champ-pseudo").value.trim(), code: $("pf-champ-code").value }
        if (mode === "creer" && photoNouvelle) d.photo = photoNouvelle
        else if (mode === "creer" && avatarNouveau) d.avatar = avatarNouveau
        appel(mode === "creer" ? "creer" : "connexion", d).then(function (r) {
            $("pf-champ-code").value = ""; $("pf-champ-code2").value = ""; photoNouvelle = null; avatarNouveau = null
            son("victoire")
            appliquer(r.profil)
            if (mode === "creer") confettis()
        }).catch(function (e) {
            $("pf-erreur").textContent = e.message
            son("erreur")
            majValider()
        })
    })
    function alerte(t) { $("pf-erreur").textContent = t }
    $("pf-changer-photo").addEventListener("click", function () { window.ouvrirCamera($("pf-fichier")) })
    $("pf-changer-avatar").addEventListener("click", function () {
        const z = $("pf-avatars-carte")
        z.hidden = !z.hidden
        if (!z.hidden) grilleAvatars(z, moi && !moi.photo ? moi.avatar : null, function (id) {
            appel("changer-avatar", { avatar: id }).then(function (r) { z.hidden = true; appliquer(r.profil); son("trouve") }).catch(function (e) { alerte(e.message) })
        })
    })
    $("pf-deconnexion").addEventListener("click", function () {
        if (this.dataset.confirme !== "1") { this.dataset.confirme = "1"; this.textContent = "Sûr ? Il faudra retaper ton code"; return }
        this.dataset.confirme = ""; this.textContent = "Me déconnecter de ce téléphone"
        appel("deconnexion").then(function () { appliquer(null) }).catch(function () { appliquer(null) })
    })
    $("pf-supprimer").addEventListener("click", function () { $("pf-suppression").hidden = !$("pf-suppression").hidden })
    $("pf-supprimer-ok").addEventListener("click", function () {
        appel("supprimer", { code: $("pf-supprimer-code").value }).then(function () {
            $("pf-supprimer-code").value = ""; $("pf-suppression").hidden = true
            appliquer(null)
        }).catch(function (e) { $("pf-supprimer-erreur").textContent = e.message; son("erreur") })
    })
    $("pf-supprimer-code").addEventListener("input", function () { this.value = this.value.replace(/\D/g, "").slice(0, 4) })

    window.addEventListener("hashchange", function () { if (location.hash === "#profil") rendre() })

    // ---------- Les résultats des parties ----------
    function enLigne() { return !!(window.Salle && Salle.actif()) }
    function idDe(nom) {
        const k = cle(nom)
        // Le propriétaire de ce téléphone (s'il joue ici)
        if (moi && cle(moi.pseudo) === k && (!enLigne() || !estEnLigne(nom))) return moi.id
        // En ligne : le joueur connecté à son profil sur son téléphone
        if (enLigne() && profilsSalle[k]) return profilsSalle[k]
        return null
    }
    function partieFinie(jeu, res) {
        try {
            const joueurs = {}       // nom → { gagne, titres }
            const ajouter = function (n, gagne) { if (!n) return; const k = cle(n); joueurs[k] = joueurs[k] || { nom: n, gagne: false, titres: [] }; if (gagne) joueurs[k].gagne = true }
            const presents = JEUX_SOIREE[jeu] && JEUX_SOIREE[jeu].presents ? (JEUX_SOIREE[jeu].presents() || []) : []
            if (!res) presents.forEach(function (n) { ajouter(n, false) })
            else if (res.type === "equipes") (res.equipes || []).forEach(function (e) { (e.noms || []).forEach(function (n) { ajouter(n, e.rang === 1) }) })
            else if (res.type === "camps") { presents.forEach(function (n) { ajouter(n, false) }); (res.gagnants || []).forEach(function (n) { ajouter(n, true) }) }
            else if (res.type === "individuel") {
                const c = res.classement || []
                const top = Math.max.apply(null, c.map(function (x) { return x.points }).concat([0]))
                c.forEach(function (x) { ajouter(x.nom, top > 0 && x.points === top) })
            }
            ;((res && res.titres) || []).forEach(function (t) { (t.noms || []).forEach(function (n) { const k = cle(n); if (joueurs[k]) joueurs[k].titres.push(t.titre) }) })
            const liste = Object.keys(joueurs).map(function (k) { const j = joueurs[k]; return { id: idDe(j.nom), gagne: j.gagne, titres: j.titres } }).filter(function (j) { return j.id })
            if (!liste.length) return
            const partie = Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
            appel("resultats", { partie: partie, jeu: jeu, joueurs: liste }).then(function () {
                if (moi && liste.some(function (j) { return j.id === moi.id })) recharger()
            }).catch(function () { })
        } catch (e) { }
    }
    function recharger() { return appel("moi").then(function (r) { appliquer(r.profil) }).catch(function () { }) }

    window.Profil = {
        moi: function () { return moi },
        partieFinie: partieFinie,
        // Un joueur en ligne annonce son profil au téléphone de l'hôte
        joueurEnLigne: function (nom, id) { if (nom && /^[a-f0-9]{16}$/.test(String(id || ""))) { profilsSalle[cle(nom)] = id; if (window.diffuserJeu) diffuserJeu() } },
        // Les profils des joueurs de la partie en ligne (pour s'ajouter en amis)
        idsSalle: function () {
            const ids = Object.keys(profilsSalle).map(function (k) { return profilsSalle[k] })
            if (moi) ids.push(moi.id)
            return ids.filter(function (x, i) { return ids.indexOf(x) === i })
        },
        recharger: recharger
    }
    majBouton()
    recharger()
})()
