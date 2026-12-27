// =========================================================
// SOIRÉES-JEUX — organiser une vraie soirée et inviter ses amis
// Date, adresse (visible seulement par ceux qui viennent), places, infos, jeux prévus,
// réponses (je viens / peut-être / non, +1, +2…), liste d'attente, « qui ramène quoi ».
// Le jour J : « Lancer la partie en ligne » et les participants rejoignent en un geste.
// Lien à partager : blacksup.com/?soiree=ID
// =========================================================
;(function () {
    const API = "api/soirees.php"
    const NOMS_JEUX = { "blacksup": "Black's Up", "passe-mot": "Passe-Mot", "songs-up": "Songs Up", "mytho": "Mytho", "dieux": "Les Dieux", "infiltre": "Infiltré", "crea-mime": "Créa-Mime", "neuf": "Les 9", "zamours": "Les Z'amours", "sondage": "100 personnes ont dit", "forum": "Forum secret", "qui-de-nous": "Qui de nous" }
    const ORDRE_JEUX = ["blacksup", "passe-mot", "songs-up", "mytho", "dieux", "infiltre", "crea-mime", "neuf", "zamours", "sondage", "forum"]
    let courante = null       // la soirée affichée
    let enEdition = null      // soirée en cours de modification (sinon création)

    function appel(action, d) {
        return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(Object.assign({ action: action }, d || {})) })
            .then(function (r) { return r.json().catch(function () { return {} }).then(function (x) { if (!r.ok || x.erreur) { const e = new Error(x.erreur || "Connexion impossible"); e.statut = r.status; throw e } return x }) })
    }
    function el(tag, cls, texte) { const e = document.createElement(tag); if (cls) e.className = cls; if (texte != null) e.textContent = texte; return e }
    function bouton(texte, cls, f) { const b = el("button", cls, texte); b.type = "button"; b.addEventListener("click", function (e) { e.stopPropagation(); f(b) }); return b }
    function image(p) { return p && (p.photo || (p.avatar && window.Avatars ? Avatars.url(p.avatar) : null)) }
    function avatar(p, cls) {
        const s = el("span", "ami-avatar " + (cls || ""))
        const i = image(p)
        if (i) { const im = el("img"); im.src = i; im.alt = ""; s.appendChild(im) }
        else s.appendChild(el("span", "profil-initiale", p ? p.pseudo.charAt(0).toUpperCase() : "?"))
        return s
    }
    function dateDe(iso) { const [d, h] = iso.split("T"); const [a, m, j] = d.split("-").map(Number); const [hh, mm] = h.split(":").map(Number); return new Date(a, m - 1, j, hh, mm) }
    function joliDate(iso) {
        const d = dateDe(iso)
        const jour = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })
        return jour.charAt(0).toUpperCase() + jour.slice(1) + " · " + String(d.getHours()).padStart(2, "0") + "h" + String(d.getMinutes()).padStart(2, "0")
    }
    function dans(iso) {
        const diff = dateDe(iso) - new Date(), h = diff / 3600000
        if (diff < -6 * 3600000) return "C'est passé"
        if (diff < 0) return "C'est en ce moment !"
        if (h < 1) return "Dans " + Math.max(1, Math.round(diff / 60000)) + " min"
        if (h < 24) return "Dans " + Math.round(h) + " h"
        const j = Math.round(h / 24)
        return j === 1 ? "Demain" : "Dans " + j + " jours"
    }
    function passee(s) { return dateDe(s.date) < new Date(Date.now() - 6 * 3600000) }
    function moi() { return window.Profil && Profil.moi() }

    // ---------- La liste ----------
    function chargerListe() {
        $("ev-sans-profil").hidden = !!moi()
        $("ev-liste-contenu").hidden = !moi()
        if (!moi()) return
        appel("liste").then(function (d) {
            const avenir = d.soirees.filter(function (s) { return !passee(s) }), passees = d.soirees.filter(passee).reverse()
            const invits = avenir.filter(function (s) { return s.invite && !s.maReponse && !s.annulee })
            remplirListe($("ev-invitations"), invits, $("ev-invitations-bloc"))
            remplirListe($("ev-avenir"), avenir.filter(function (s) { return invits.indexOf(s) === -1 }), null)
            $("ev-vide").hidden = avenir.length > 0
            remplirListe($("ev-passees"), passees, $("ev-passees-bloc"))
        }).catch(function (e) { $("ev-liste-erreur").textContent = e.message })
    }
    function remplirListe(ul, liste, bloc) {
        ul.textContent = ""
        if (bloc) bloc.hidden = !liste.length
        liste.forEach(function (s) {
            const li = el("li", "ev-carte" + (s.annulee ? " annulee" : ""))
            li.tabIndex = 0
            const haut = el("div", "ev-carte-haut")
            haut.appendChild(el("p", "ev-carte-date", joliDate(s.date)))
            haut.appendChild(el("p", "ev-carte-dans", s.annulee ? "Annulée" : dans(s.date)))
            li.appendChild(haut)
            li.appendChild(el("p", "ev-carte-titre", s.titre))
            const bas = el("div", "ev-carte-bas")
            if (s.hote) bas.appendChild(avatar(s.hote, "petit"))
            bas.appendChild(el("p", "ev-carte-infos", (s.estHote ? "Tu organises" : "Chez " + (s.hote ? s.hote.pseudo : "?")) + (s.ville ? " · " + s.ville : "") + " · " + s.compte + (s.max ? " / " + s.max : "") + (s.compte > 1 || s.max ? " personnes" : " personne")))
            const st = s.estHote ? "Organisateur" : (s.maReponse ? { oui: "Je viens ✓", peutetre: "Peut-être", non: "Je viens pas", attente: "Liste d'attente" }[s.maReponse.statut] : "À répondre")
            bas.appendChild(el("span", "ev-statut " + (s.maReponse ? s.maReponse.statut : (s.estHote ? "oui" : "nouveau")), st))
            li.appendChild(bas)
            const ouvrir = function () { location.hash = "#soiree-jeu"; voir(s.id) }
            li.addEventListener("click", ouvrir)
            li.addEventListener("keydown", function (e) { if (e.key === "Enter") ouvrir() })
            ul.appendChild(li)
        })
    }
    $("ev-organiser").addEventListener("click", function () { enEdition = null; location.hash = "#organiser" })

    // ---------- Le formulaire ----------
    function remplirFormulaire() {
        if (!moi()) { location.hash = "#profil"; return }
        const s = enEdition
        $("ev-form-titre").textContent = s ? "Modifier la soirée" : "Organiser une soirée"
        $("ev-titre").value = s ? s.titre : ""
        // Par défaut : samedi prochain, 21h
        let d = s ? s.date : null
        if (!d) { const x = new Date(); x.setDate(x.getDate() + ((6 - x.getDay() + 7) % 7 || 7)); d = x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0") + "T21:00" }
        $("ev-date").value = d
        $("ev-adresse").value = s ? (s.adresse || "") : ""
        $("ev-ville").value = s ? (s.ville || "") : ""
        $("ev-infos").value = s ? (s.infos || "") : ""
        $("ev-min").value = s && s.min ? s.min : ""
        $("ev-max").value = s && s.max ? s.max : ""
        $("ev-plus").value = s ? s.plusMax : 3
        const jeux = s ? (s.jeux || []) : []
        const z = $("ev-jeux"); z.textContent = ""
        ORDRE_JEUX.forEach(function (id) {
            const b = el("button", "sig-puce" + (jeux.indexOf(id) !== -1 ? " actif" : ""), NOMS_JEUX[id]); b.type = "button"; b.dataset.jeu = id
            b.setAttribute("aria-pressed", jeux.indexOf(id) !== -1 ? "true" : "false")
            b.addEventListener("click", function () { b.classList.toggle("actif"); b.setAttribute("aria-pressed", b.classList.contains("actif") ? "true" : "false") })
            z.appendChild(b)
        })
        $("ev-ramener-bloc").hidden = !!s
        $("ev-ramener").value = ""
        $("ev-inviter-bloc").hidden = !!s
        $("ev-form-erreur").textContent = ""
        $("ev-enregistrer").textContent = s ? "Enregistrer" : "Créer la soirée"
        if (!s) listeAmis($("ev-amis"), [])
    }
    // Les amis à cocher
    function listeAmis(ul, dejaInvites) {
        ul.textContent = ""
        fetch("api/profil.php", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ action: "amis" }) })
            .then(function (r) { return r.json() }).then(function (d) {
                const amis = (d.amis || []).filter(function (a) { return dejaInvites.indexOf(a.id) === -1 })
                if (!amis.length) { ul.appendChild(el("li", "info-bas", dejaInvites.length ? "Tous tes amis sont déjà invités." : "Pas encore d'amis à inviter : tu pourras partager le lien de la soirée.")); return }
                amis.forEach(function (a) {
                    const li = el("li", "ami-ligne cliquable ev-ami")
                    li.dataset.id = a.id
                    li.appendChild(avatar(a))
                    const t = el("div", "ami-textes"); t.appendChild(el("p", "ami-nom", a.pseudo)); li.appendChild(t)
                    const c = el("span", "ev-coche", "")
                    li.appendChild(c)
                    li.setAttribute("role", "checkbox"); li.setAttribute("aria-checked", "false"); li.tabIndex = 0
                    const basculer = function () { li.classList.toggle("coche"); li.setAttribute("aria-checked", li.classList.contains("coche") ? "true" : "false") }
                    li.addEventListener("click", basculer)
                    li.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); basculer() } })
                    ul.appendChild(li)
                })
            }).catch(function () { })
    }
    function cochés(ul) { return Array.from(ul.querySelectorAll(".ev-ami.coche")).map(function (li) { return li.dataset.id }) }
    $("ev-enregistrer").addEventListener("click", function () {
        const b = this
        const d = {
            titre: $("ev-titre").value, date: $("ev-date").value, adresse: $("ev-adresse").value, ville: $("ev-ville").value,
            infos: $("ev-infos").value, min: $("ev-min").value, max: $("ev-max").value, plusMax: $("ev-plus").value,
            jeux: Array.from(document.querySelectorAll("#ev-jeux .actif")).map(function (x) { return x.dataset.jeu })
        }
        if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(d.date)) { $("ev-form-erreur").textContent = "Choisis une date et une heure."; return }
        if (!d.adresse.trim()) { $("ev-form-erreur").textContent = "Indique l'adresse (seuls ceux qui viennent la verront)."; return }
        if (!enEdition) { d.invites = cochés($("ev-amis")); d.ramener = $("ev-ramener").value.split(",").map(function (t) { return t.trim() }).filter(Boolean) }
        else d.id = enEdition.id
        b.disabled = true
        appel(enEdition ? "modifier" : "creer", d).then(function (r) {
            b.disabled = false
            son("victoire")
            if (!enEdition) confettis()
            enEdition = null
            courante = r.soiree
            location.hash = "#soiree-jeu"
            rendreDetail()
        }).catch(function (e) { b.disabled = false; $("ev-form-erreur").textContent = e.message; son("erreur") })
    })

    // ---------- Le détail d'une soirée ----------
    let enCharge = false
    function voir(id) {
        $("ev-detail-erreur").textContent = ""
        enCharge = true
        if (courante && courante.id !== id) { courante = null; $("ev-d-titre").textContent = "Chargement…" }
        return appel("voir", { id: id }).then(function (d) { enCharge = false; courante = d.soiree; rendreDetail() }).catch(function (e) {
            enCharge = false
            if (e.statut === 401) { location.hash = "#profil"; return }
            $("ev-detail-erreur").textContent = e.message
        })
    }
    function rendreDetail() {
        const s = courante
        if (!s) return
        $("ev-d-annulee").hidden = !s.annulee
        $("ev-d-titre").textContent = s.titre
        $("ev-d-date").textContent = joliDate(s.date)
        $("ev-d-dans").textContent = dans(s.date)
        const h = $("ev-d-hote"); h.textContent = ""
        if (s.hote) { h.appendChild(avatar(s.hote, "petit")); h.appendChild(el("span", "", "Organisé par " + (s.estHote ? "toi" : s.hote.pseudo))) }
        // Compteur de places
        $("ev-d-compte").textContent = s.compte + (s.compte > 1 ? " personnes" : " personne") + (s.max ? " sur " + s.max : "")
        $("ev-d-jauge").style.width = s.max ? Math.min(100, 100 * s.compte / s.max) + "%" : "100%"
        $("ev-d-jauge-bloc").hidden = !s.max
        $("ev-d-min").textContent = s.min ? (s.compte >= s.min ? "Minimum atteint (" + s.min + ") ✓" : "Il faut au moins " + s.min + " personnes : encore " + (s.min - s.compte) + " !") : ""
        // Adresse
        const ad = $("ev-d-adresse"); ad.textContent = ""
        if (s.adresse) {
            ad.appendChild(el("p", "ev-adresse-texte", s.adresse))
            const a = el("a", "lien-discret", "Ouvrir dans les cartes"); a.href = "https://maps.google.com/?q=" + encodeURIComponent(s.adresse); a.target = "_blank"; a.rel = "noopener"
            ad.appendChild(a)
        } else ad.appendChild(el("p", "info-bas", "🔒 L'adresse s'affichera quand tu auras dit « Je viens »." + (s.ville ? " C'est à " + s.ville + "." : "")))
        $("ev-d-infos").textContent = s.infos || ""
        $("ev-d-infos").hidden = !s.infos
        const j = $("ev-d-jeux"); j.textContent = ""
        ;(s.jeux || []).forEach(function (id) { j.appendChild(el("span", "pf-titre", NOMS_JEUX[id] || id)) })
        $("ev-d-jeux-bloc").hidden = !(s.jeux || []).length
        // La partie en ligne est lancée
        $("ev-d-salle").hidden = !s.salle
        if (s.salle) $("ev-d-salle-btn").href = "?salle=" + s.salle
        // Ma réponse
        $("ev-d-reponse").hidden = s.estHote || s.annulee
        if (!s.estHote) rendreReponse(s)
        // Qui vient
        rendreListes(s)
        // Qui ramène quoi
        rendreRamener(s)
        // Organisateur
        $("ev-d-hote-actions").hidden = !s.estHote
        $("ev-d-annuler").textContent = s.annulee ? "Réactiver la soirée" : "Annuler la soirée"
        $("ev-d-annuler").dataset.confirme = ""
        $("ev-d-lancer").hidden = s.annulee
    }
    function rendreReponse(s) {
        const r = s.maReponse || { statut: null, plus: 0 }
        document.querySelectorAll("#ev-d-choix button").forEach(function (b) {
            const actif = r.statut === b.dataset.statut || (b.dataset.statut === "oui" && r.statut === "attente")
            b.classList.toggle("actif", actif); b.setAttribute("aria-pressed", actif ? "true" : "false")
        })
        $("ev-d-plus-bloc").hidden = !(s.plusMax > 0 && (r.statut === "oui" || r.statut === "attente"))
        $("ev-d-plus").textContent = r.plus ? "+" + r.plus : "Seul(e)"
        $("ev-d-plus-moins").disabled = !r.plus
        $("ev-d-plus-plus").disabled = r.plus >= s.plusMax
        $("ev-d-attente").hidden = r.statut !== "attente"
    }
    function repondre(statut, plus) {
        if (!courante) return
        son("clic")
        appel("repondre", { id: courante.id, statut: statut, plus: plus }).then(function (d) {
            courante = d.soiree
            if (statut === "oui" && d.soiree.maReponse && d.soiree.maReponse.statut === "oui") { son("trouve"); confettis() }
            rendreDetail()
            majCompteur()
        }).catch(function (e) { $("ev-detail-erreur").textContent = e.message; son("erreur") })
    }
    document.querySelectorAll("#ev-d-choix button").forEach(function (b) {
        b.addEventListener("click", function () { repondre(b.dataset.statut, b.dataset.statut === "oui" && courante.maReponse ? courante.maReponse.plus : 0) })
    })
    $("ev-d-plus-moins").addEventListener("click", function () { const r = courante.maReponse; if (r && r.plus > 0) repondre("oui", r.plus - 1) })
    $("ev-d-plus-plus").addEventListener("click", function () { const r = courante.maReponse; if (r && r.plus < courante.plusMax) repondre("oui", r.plus + 1) })

    function rendreListes(s) {
        const z = $("ev-d-listes"); z.textContent = ""
        const groupes = [["oui", "Ils viennent"], ["attente", "Liste d'attente"], ["peutetre", "Peut-être"], ["sansReponse", "Pas encore répondu"], ["non", "Ne viennent pas"]]
        // L'organisateur est forcément là
        const oui = (s.hote ? [Object.assign({ plus: 0, estHote: true }, s.hote)] : []).concat(s.listes.oui)
        groupes.forEach(function (g) {
            const l = g[0] === "oui" ? oui : s.listes[g[0]]
            if (!l.length) return
            const bloc = el("div", "ev-groupe")
            bloc.appendChild(el("p", "etiquette", g[1] + " · " + l.reduce(function (n, p) { return n + 1 + (g[0] === "oui" || g[0] === "attente" ? (p.plus || 0) : 0) }, 0)))
            const ul = el("div", "ev-personnes")
            l.forEach(function (p) {
                const d = el("div", "ev-personne")
                d.appendChild(avatar(p))
                d.appendChild(el("span", "ev-personne-nom", p.pseudo + (p.estHote ? " 👑" : "")))
                if (p.plus) d.appendChild(el("span", "ev-plus-badge", "+" + p.plus))
                ul.appendChild(d)
            })
            bloc.appendChild(ul)
            z.appendChild(bloc)
        })
    }
    function rendreRamener(s) {
        const ul = $("ev-d-ramener"); ul.textContent = ""
        const vient = s.estHote || (s.maReponse && s.maReponse.statut === "oui")
        $("ev-d-ramener-bloc").hidden = !s.ramener.length && !vient
        s.ramener.forEach(function (it, i) {
            const li = el("li", "ev-ramener-ligne" + (it.par ? " pris" : ""))
            li.appendChild(el("span", "ev-ramener-texte", it.texte))
            const m = moi()
            if (it.par) {
                const p = el("span", "ev-ramener-par"); p.appendChild(avatar(it.par, "mini")); p.appendChild(el("span", "", it.par.pseudo)); li.appendChild(p)
                if (vient && m && it.par.id === m.id) li.appendChild(bouton("Annuler", "ami-btn", function () { ramener({ i: i }) }))
            } else if (vient) li.appendChild(bouton("Je m'en occupe", "ami-btn or", function () { ramener({ i: i }) }))
            ul.appendChild(li)
        })
        $("ev-d-ramener-ajout").hidden = !vient
    }
    function ramener(d) {
        appel("ramener", Object.assign({ id: courante.id }, d)).then(function (r) { courante = r.soiree; son("clic"); rendreDetail() }).catch(function (e) { $("ev-detail-erreur").textContent = e.message })
    }
    $("ev-d-ramener-ok").addEventListener("click", function () { const t = $("ev-d-ramener-champ").value.trim(); if (!t) return; $("ev-d-ramener-champ").value = ""; ramener({ ajouter: t }) })
    $("ev-d-ramener-champ").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); $("ev-d-ramener-ok").click() } })

    // Organisateur
    $("ev-d-modifier").addEventListener("click", function () { enEdition = courante; location.hash = "#organiser" })
    $("ev-d-annuler").addEventListener("click", function () {
        if (this.dataset.confirme !== "1" && !courante.annulee) { this.dataset.confirme = "1"; this.textContent = "Sûr ? Toucher encore pour annuler"; return }
        appel(courante.annulee ? "reactiver" : "annuler", { id: courante.id }).then(function (r) { courante = r.soiree; rendreDetail() }).catch(function (e) { $("ev-detail-erreur").textContent = e.message })
    })
    $("ev-d-inviter").addEventListener("click", function () {
        const z = $("ev-d-inviter-zone")
        z.hidden = !z.hidden
        if (!z.hidden) listeAmis($("ev-d-amis"), courante.listes ? [].concat(courante.listes.oui, courante.listes.peutetre, courante.listes.non, courante.listes.attente, courante.listes.sansReponse).map(function (p) { return p.id }) : [])
    })
    $("ev-d-inviter-ok").addEventListener("click", function () {
        const ids = cochés($("ev-d-amis"))
        if (!ids.length) return
        appel("inviter", { id: courante.id, invites: ids }).then(function (r) { courante = r.soiree; $("ev-d-inviter-zone").hidden = true; son("trouve"); rendreDetail() }).catch(function (e) { $("ev-detail-erreur").textContent = e.message })
    })
    $("ev-d-partager").addEventListener("click", function () {
        const url = location.origin + location.pathname + "?soiree=" + courante.id
        const texte = courante.titre + " · " + joliDate(courante.date) + " — réponds ici :"
        if (navigator.share) { navigator.share({ title: courante.titre, text: texte, url: url }).catch(function () { }); return }
        const b = this
        const fini = function () { b.textContent = "Lien copié !"; setTimeout(function () { b.textContent = "Partager le lien" }, 1800) }
        if (navigator.clipboard) navigator.clipboard.writeText(texte + " " + url).then(fini, fini); else fini()
    })
    // Lancer la partie en ligne pour cette soirée
    $("ev-d-lancer").addEventListener("click", function () {
        try { sessionStorage.setItem("ev-lancer", courante.id) } catch (e) { }
        if (window.Salle && Salle.actif()) { envoyerSalle(); location.hash = "#soiree-joueurs"; return }
        location.hash = ""
        setTimeout(function () { $("lien-creer-en-ligne").click() }, 120)
    })
    function envoyerSalle() {
        let id = null
        try { id = sessionStorage.getItem("ev-lancer") } catch (e) { }
        if (!id || !window.Salle || !Salle.actif() || !Salle.code()) return
        try { sessionStorage.removeItem("ev-lancer") } catch (e) { }
        appel("salle", { id: id, code: Salle.code() }).catch(function () { })
    }
    setInterval(envoyerSalle, 1500)
    // Ajouter à l'agenda (.ics)
    $("ev-d-agenda").addEventListener("click", function () {
        const s = courante, d = dateDe(s.date), f = new Date(d.getTime() + 4 * 3600000)
        const z = function (x) { return x.getUTCFullYear() + String(x.getUTCMonth() + 1).padStart(2, "0") + String(x.getUTCDate()).padStart(2, "0") + "T" + String(x.getUTCHours()).padStart(2, "0") + String(x.getUTCMinutes()).padStart(2, "0") + "00Z" }
        const esc = function (t) { return String(t || "").replace(/[\\,;]/g, function (c) { return "\\" + c }).replace(/\n/g, "\\n") }
        const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Black's Up//FR", "BEGIN:VEVENT", "UID:" + s.id + "@blacksup.com", "DTSTAMP:" + z(new Date()), "DTSTART:" + z(d), "DTEND:" + z(f),
            "SUMMARY:" + esc(s.titre), "LOCATION:" + esc(s.adresse || s.ville || ""), "DESCRIPTION:" + esc((s.infos ? s.infos + "\n\n" : "") + location.origin + "/?soiree=" + s.id), "END:VEVENT", "END:VCALENDAR"].join("\r\n")
        const a = document.createElement("a")
        a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }))
        a.download = "soiree-blacksup.ics"
        document.body.appendChild(a); a.click(); a.remove()
    })

    // ---------- Le grand bloc de l'accueil ----------
    function majCompteur() {
        const m = moi()
        const texte = $("hs-texte"), proch = $("hs-prochaine"), org = $("hs-organiser"), mes = $("btn-soirees")
        if (!texte) return
        const ancienne = mes.querySelector(".puce-profil-alerte"); if (ancienne) ancienne.remove()
        if (!m) {
            texte.textContent = "Crée ton profil pour organiser des soirées et inviter tes amis : chacun répond, avec ses +1. Le jour J, la partie se lance en un geste."
            proch.hidden = true
            org.textContent = "Créer mon profil"; org.setAttribute("href", "#profil")
            mes.hidden = true
            return
        }
        org.textContent = "Organiser"; org.setAttribute("href", "#organiser")
        mes.hidden = false
        appel("liste").then(function (d) {
            const avenir = d.soirees.filter(function (s) { return !passee(s) && !s.annulee })
            const invits = avenir.filter(function (s) { return s.invite && !s.maReponse })
            if (invits.length) { const x = el("span", "puce-profil-alerte", String(invits.length)); x.setAttribute("aria-label", invits.length + " invitation(s)"); mes.appendChild(x) }
            // La prochaine soirée : une invitation à répondre en priorité, sinon celle où je vais
            const s = invits[0] || avenir.filter(function (x) { return x.estHote || (x.maReponse && x.maReponse.statut === "oui") })[0] || avenir[0]
            if (!s) { texte.textContent = "Rien de prévu ? Choisis la date, l'adresse, invite tes amis : chacun répond, avec ses +1."; proch.hidden = true; return }
            texte.textContent = invits.length ? (invits.length > 1 ? "Tu as " + invits.length + " invitations !" : "Tu es invité(e) à une soirée !") : "Ta prochaine soirée :"
            proch.hidden = false
            proch.textContent = ""
            proch.appendChild(el("span", "hero-prochaine-date", joliDate(s.date) + " · " + dans(s.date)))
            proch.appendChild(el("span", "hero-prochaine-titre", s.titre))
            proch.appendChild(el("span", "hero-prochaine-infos", (s.estHote ? "Tu organises" : "Chez " + (s.hote ? s.hote.pseudo : "?")) + " · " + s.compte + (s.max ? " / " + s.max : "") + " personnes" + (invits.indexOf(s) !== -1 ? " · réponds !" : "")))
            proch.onclick = function (e) { e.preventDefault(); location.hash = "#soiree-jeu"; voir(s.id) }
        }).catch(function () { })
    }
    // Les petites icônes de « Tous les jeux »
    ;(function () {
        const z = $("tous-jeux-icones")
        if (!z) return
        const icones = Array.from(document.querySelectorAll("#ecran-jeux .carte-jeu .icone-jeu"))
        icones.slice(0, 7).forEach(function (i) { const c = i.cloneNode(true); c.className = "tous-jeux-icone"; z.appendChild(c) })
        if (icones.length > 7) z.appendChild(el("span", "tous-jeux-icone plus", "+" + (icones.length - 7)))
        $("tous-jeux-desc").textContent = icones.length + " jeux pour vos soirées : quiz, mimes, buzzer, secrets…"
    })()

    // ---------- Navigation ----------
    function surRoute() {
        if (location.hash === "#soirees-jeux") chargerListe()
        if (location.hash === "#organiser") remplirFormulaire()
        if (location.hash === "#soiree-jeu" && !courante && !enCharge) location.hash = "#soirees-jeux"
        if (location.hash === "" || location.hash === "#") majCompteur()
    }
    window.addEventListener("hashchange", surRoute)
    // Lien reçu : blacksup.com/?soiree=ID
    ;(function () {
        const m = /[?&]soiree=([a-f0-9]{16})/.exec(location.search)
        if (!m) return
        history.replaceState(null, "", location.pathname + location.hash)
        const essai = function (n) {
            if (moi()) { location.hash = "#soiree-jeu"; voir(m[1]); return }
            if (n > 12) { location.hash = "#profil"; const ex = $("pf-explication"); if (ex) ex.textContent = "Crée ton profil (ou connecte-toi) pour répondre à l'invitation, puis rouvre le lien."; return }
            setTimeout(function () { essai(n + 1) }, 250)
        }
        essai(0)
    })()
    setTimeout(majCompteur, 1500)
    window.SoireesJeux = { majCompteur: majCompteur }
})()
