// =========================================================
// EN LIGNE — l'hôte ouvre une salle (code à 4 lettres), les joueurs la
// rejoignent depuis leur téléphone. L'hôte garde les rênes : son téléphone
// publie l'état de la soirée et du jeu en cours ; chaque joueur suit en direct
// et reçoit ses secrets (son mot, son rôle, son son…).
//
// Côté hôte : window.Salle. Côté joueur : écrans #rejoindre et #salle.
// Les jeux déclarent JEUX_SOIREE[id].enLigne(ecran) -> { public, prives }
// et, s'ils en ont besoin, surMessage(type, de, donnees) / surPartage(partage).
// =========================================================

;(function () {

    const API = "api/salle.php"
    const CLE_HOTE = "blacksup-salle-hote"
    const CLE_JOUEUR = "blacksup-salle-joueur"
    const RYTHME = 1500
    const RYTHME_RAPIDE = 500   // pendant un tour où chaque toucher compte (Les 9)
    let rapide = false
    const RYTHME_JOUEUR = 1000

    // ---------- Outils réseau ----------
    let decalage = 0   // horloge du serveur - horloge du téléphone
    function appel(action, donnees) {
        const envoi = Date.now()
        return fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.assign({ action: action }, donnees || {})),
            cache: "no-store"
        }).then(function (r) {
            return r.json().catch(function () { return { erreur: "Réponse illisible" } }).then(function (j) {
                if (j && j.t) decalage = j.t - (envoi + (Date.now() - envoi) / 2)
                if (!r.ok || j.erreur) { const e = new Error(j.erreur || "Erreur réseau"); e.statut = r.status; throw e }
                return j
            })
        })
    }
    function lire(cle) { try { return JSON.parse(localStorage.getItem(cle) || "null") } catch (e) { return null } }
    function ecrire(cle, v) { try { if (v) localStorage.setItem(cle, JSON.stringify(v)); else localStorage.removeItem(cle) } catch (e) {} }
    function maintenantServeur() { return Date.now() + decalage }
    function bas(n) { return String(n || "").trim().toLowerCase() }

    // Écran affiché (on enveloppe afficher() de jeu.js pour savoir où en est l'hôte)
    let ecranActuel = (document.querySelector(".ecran.actif") || {}).id || ""
    const afficherOrigine = afficher
    afficher = function (id) {
        const r = afficherOrigine.apply(this, arguments)
        ecranActuel = id
        if (hote) diffuser()
        return r
    }

    // Quel jeu correspond à un écran ?
    const PREFIXES = [
        ["ecran-inf-", "infiltre"], ["ecran-dx-", "dieux"], ["ecran-my-", "mytho"], ["ecran-su-", "songs-up"],
        ["ecran-pm-", "passe-mot"], ["ecran-cm-", "crea-mime"], ["ecran-qdn-", "qui-de-nous"], ["ecran-nf-", "neuf"], ["ecran-za-", "zamours"], ["ecran-sd-", "sondage"], ["ecran-fs-", "forum"], ["ecran-sp-", "sel-poivre"], ["ecran-td-", "telephone"]
    ]
    const ECRANS_BU = ["ecran-parametres", "ecran-intro", "ecran-tour", "ecran-verif", "ecran-score", "ecran-regles"]
    const NOMS_JEUX = { "blacksup": "Black's Up", "passe-mot": "Passe-Mot", "infiltre": "L'Infiltré", "crea-mime": "Créa'Mime",
        "dieux": "Les Dieux", "songs-up": "Songs Up", "mytho": "Le Mytho", "qui-de-nous": "Qui de nous ?", "neuf": "Les 9", "zamours": "Les Z'amours", "sondage": "100 personnes ont dit", "forum": "Forum secret", "sel-poivre": "Sel ou Poivre", "telephone": "Téléphone dessiné" }
    function jeuDe(ecran) {
        if (ECRANS_BU.indexOf(ecran) !== -1) return "blacksup"
        for (let i = 0; i < PREFIXES.length; i++) if (ecran.indexOf(PREFIXES[i][0]) === 0) return PREFIXES[i][1]
        return null
    }

    // =====================================================
    // CHAT DE LA PARTIE (hôte et joueurs)
    // =====================================================
    const Chat = (function () {
        let messages = [], dernier = 0, nonLus = 0, ouvert = false
        const REACTIONS = ["😂", "🔥", "👏", "😱", "🤫", "GOAT"]
        const bouton = document.createElement("button")
        bouton.type = "button"
        bouton.className = "chat-bouton"
        bouton.dataset.son = "aucun"
        bouton.setAttribute("aria-label", "Ouvrir le chat")
        bouton.hidden = true
        bouton.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"></path></svg>'
        const panneau = document.createElement("div")
        panneau.className = "chat-panneau"
        panneau.hidden = true
        panneau.innerHTML = '<div class="chat-tete"><p class="chat-titre">Le chat de la partie</p><button type="button" class="chat-fermer" aria-label="Fermer le chat">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>' +
            '<div class="chat-liste" aria-live="polite"></div><div class="chat-reactions"></div>' +
            '<form class="chat-saisie"><input type="text" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="Écris un message…" aria-label="Message"><button type="submit" aria-label="Envoyer">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 16-2-6z"></path></svg></button></form>'
        document.body.appendChild(bouton)
        document.body.appendChild(panneau)
        const liste = panneau.querySelector(".chat-liste")
        const champ = panneau.querySelector("input")
        REACTIONS.forEach(function (r) {
            const b = document.createElement("button")
            b.type = "button"; b.textContent = r
            b.addEventListener("click", function () { envoyerChat(r) })
            panneau.querySelector(".chat-reactions").appendChild(b)
        })
        function monNom() { return hote ? "L'hôte" : (moi ? moi.nom : "") }
        function heure(t) { const d = new Date(t - decalage); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0") }
        function rendre() {
            liste.textContent = ""
            if (!messages.length) {
                const v = document.createElement("p"); v.className = "chat-vide"; v.textContent = "Personne n'a encore parlé. Lance les hostilités !"
                liste.appendChild(v)
            }
            let precedent = null
            messages.forEach(function (m) {
                const miens = m.de === monNom()
                const p = document.createElement("div")
                p.className = "chat-msg" + (miens ? " moi" : "") + (m.de === "L'hôte" ? " hote" : "") + (/^\p{Extended_Pictographic}+$|^GOAT$/u.test(m.texte) ? " reaction" : "")
                if (precedent !== m.de && !miens) { const n = document.createElement("span"); n.className = "chat-de"; n.textContent = m.de; p.appendChild(n) }
                const t = document.createElement("span"); t.className = "chat-texte"; t.textContent = m.texte
                const h = document.createElement("span"); h.className = "chat-heure"; h.textContent = heure(m.t)
                p.appendChild(t); p.appendChild(h)
                liste.appendChild(p)
                precedent = m.de
            })
            liste.scrollTop = liste.scrollHeight
        }
        function majBadge() {}
        function estReaction(t) { return /^\p{Extended_Pictographic}+$|^GOAT$/u.test(t) }
        // Une réaction envoyée s'envole en grand sur tous les écrans
        function voler(m) {
            const e = document.createElement("div")
            e.className = "reaction-volante" + (m.texte === "GOAT" ? " goat" : "")
            e.style.left = (12 + Math.random() * 70) + "%"
            const r = document.createElement("span"); r.textContent = m.texte
            const n = document.createElement("small"); n.textContent = m.de
            e.appendChild(r); e.appendChild(n)
            document.body.appendChild(e)
            setTimeout(function () { e.remove() }, 2600)
        }
        function envoyerChat(texte) {
            texte = String(texte || "").trim()
            if (!texte) return
            const donnees = hote ? { code: hote.code, cleHote: hote.cleHote, texte: texte } : (moi ? { code: moi.code, id: moi.id, cle: moi.cle, texte: texte } : null)
            if (!donnees) return
            son("clic")
            if (estReaction(texte)) voler({ texte: texte, de: monNom() })
            appel("chat", donnees).then(function () {
                // le message revient par la boucle ; on accélère juste l'affichage
                messages.push({ n: -1, de: monNom(), texte: texte, t: maintenantServeur(), provisoire: true })
                rendre()
            }).catch(function () {})
        }
        bouton.addEventListener("click", function () { ouvrir(!ouvert) })
        panneau.querySelector(".chat-fermer").addEventListener("click", function () { ouvrir(false) })
        panneau.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); envoyerChat(champ.value); champ.value = "" })
        function ouvrir(o) {
            ouvert = o
            panneau.hidden = !o
            bouton.classList.toggle("ouvert", o)
            if (o) { nonLus = 0; majBadge(); rendre() }
        }
        return {
            dernier: function () { return dernier },
            recevoir: function (liste2) {
                if (!liste2 || !liste2.length) return
                messages = messages.filter(function (m) { return !m.provisoire })
                let nouveaux = 0
                liste2.forEach(function (m) {
                    if (m.n <= dernier) return
                    dernier = m.n
                    messages.push(m)
                    if (m.de !== monNom()) {
                        nouveaux++
                        // on n'anime que les réactions récentes (pas tout l'historique au retour)
                        if (estReaction(m.texte) && maintenantServeur() - m.t < 15000) voler(m)
                    }
                })
                if (messages.length > 150) messages = messages.slice(-150)
                if (ouvert) rendre()

            },
            vider: function () { messages = []; dernier = 0; nonLus = 0; majBadge(); ouvrir(false) },
            afficherBouton: function (v) { bouton.hidden = !v; document.documentElement.classList.toggle("avec-chat", !!v); if (!v) ouvrir(false) }
        }
    })()
    window.ChatPartie = Chat

    // =====================================================
    // CÔTÉ HÔTE
    // =====================================================
    let hote = lire(CLE_HOTE)           // { code, cleHote, seq, vj }
    // Au lancement : une salle sans soirée en cours et sans aucun joueur est un reste (bouton touché pour essayer) → on la ferme
    let verifOrpheline = !!hote && !(window.Soiree && Soiree.enCours && Soiree.enCours())
    if (verifOrpheline) hote.vj = 0
    let joueursSalle = []                // [{ id, nom, photo, enLigne }]
    let partage = {}
    let dernierPublie = "", minuteurPub = null, minuteurBoucle = null, dernierAnnuaire = ""
    let enErreur = false

    const Salle = {
        rapide: function (v) { rapide = !!v },
        actif: function () { return !!hote },
        code: function () { return hote ? hote.code : null },
        estConnecte: function (nom) {
            if (!hote) return false
            const n = bas(nom)
            return joueursSalle.some(function (j) { return bas(j.nom) === n && j.enLigne })
        },
        connectes: function () { return joueursSalle.filter(function (j) { return j.enLigne }).map(function (j) { return j.nom }) },
        statut: function (nom) {
            if (!hote) return null
            const j = joueursSalle.filter(function (x) { return bas(x.nom) === bas(nom) })[0]
            return j ? (j.enLigne ? "enligne" : "horsligne") : null
        },
        inscrits: function () { return joueursSalle.slice() },
        creer: creerSalle,
        fermer: function () { fermerSalle(true); majAccueilJoueur() },
        diffuser: diffuser,
        partage: function () { return partage },
        ecrirePartage: function (champ, valeur) {
            if (!hote) return
            partage[champ] = { valeur: valeur, par: "hôte", t: maintenantServeur() }
            appel("partager", { code: hote.code, cleHote: hote.cleHote, champ: champ, valeur: valeur }).catch(function () {})
        },
        viderPartage: function () {
            partage = {}
            if (hote) appel("publier", { code: hote.code, cleHote: hote.cleHote, viderPartage: true }).catch(function () {})
        },
        annuaire: function (carte) {
            if (!hote) return
            const sig = JSON.stringify(carte)
            if (sig === dernierAnnuaire) return
            dernierAnnuaire = sig
            appel("publier", { code: hote.code, cleHote: hote.cleHote, annuaire: carte }).catch(function () { dernierAnnuaire = "" })
        },
        // Retire des joueurs de la salle (ils ont quitté la soirée) : leur téléphone est prévenu
        retirer: function (noms) {
            if (!hote || !noms.length) return
            const bas2 = noms.map(bas)
            const ids = joueursSalle.filter(function (j) { return bas2.indexOf(bas(j.nom)) !== -1 }).map(function (j) { return j.id })
            joueursSalle = joueursSalle.filter(function (j) { return ids.indexOf(j.id) === -1 })
            majPanneaux()
            if (ids.length) appel("publier", { code: hote.code, cleHote: hote.cleHote, retirer: ids }).catch(function () {})
        },
        versServeur: function (msLocal) { return msLocal + decalage },
        maintenantServeur: maintenantServeur
    }
    window.Salle = Salle

    function creerSalle(nomHote) {
        return appel("creer", { nomHote: nomHote || "" }).then(function (r) {
            hote = { code: r.code, cleHote: r.cleHote, seq: 0, vj: 0 }
            Chat.vider()
            ecrire(CLE_HOTE, hote)
            dernierPublie = ""; dernierAnnuaire = ""
            Chat.afficherBouton(true)
            boucleHote()
            diffuser()
            majPanneaux()
            return r.code
        })
    }
    function fermerSalle(prevenir) {
        if (prevenir && hote) appel("fermer", { code: hote.code, cleHote: hote.cleHote }).catch(function () {})
        hote = null
        Chat.vider()
        ecrire(CLE_HOTE, null)
        joueursSalle = []
        clearTimeout(minuteurBoucle)
        Chat.afficherBouton(routeJoueur() && !!moi)
        majPanneaux()
    }

    function boucleHote() {
        clearTimeout(minuteurBoucle)
        if (!hote) return
        const h = hote
        appel("etat", { code: h.code, cleHote: h.cleHote, vj: h.vj, depuis: h.seq, chat: Chat.dernier() }).then(function (r) {
            if (hote !== h) return
            enErreur = false
            Chat.recevoir(r.chat)
            if (r.joueurs) {
                const avant = joueursSalle.map(function (j) { return j.id + j.enLigne + (j.photo ? j.photo.length : 0) }).join()
                joueursSalle = r.joueurs
                h.vj = r.vj
                joueursSalle.forEach(function (j) { if (window.Soiree && Soiree.joueurEnLigne) Soiree.joueurEnLigne(j) })
                if (avant !== joueursSalle.map(function (j) { return j.id + j.enLigne + (j.photo ? j.photo.length : 0) }).join()) {
                    majPanneaux()
                    if (window.Soiree && Soiree.rafraichirConnexions) Soiree.rafraichirConnexions()
                }
            }
            if (verifOrpheline) {
                verifOrpheline = false
                if (!joueursSalle.length && ["ecran-soiree-joueurs", "ecran-soiree"].indexOf(ecranActuel) === -1) { fermerSalle(true); majAccueilJoueur(); return }
            }
            if (r.partage) {
                const sig = JSON.stringify(r.partage)
                if (sig !== JSON.stringify(partage)) {
                    partage = Array.isArray(r.partage) ? {} : r.partage
                    const p = fournisseur()
                    if (p && p.surPartage) p.surPartage(partage)
                }
            }
            ;(r.messages || []).forEach(function (m) {
                if (m.n <= h.seq) return
                h.seq = m.n
                try { recevoir(m) } catch (e) { console.error(e) }
            })
            ecrire(CLE_HOTE, h)
            diffuser()
        }).catch(function (e) {
            if (e.statut === 404 && hote === h) { fermerSalle(); return }
            enErreur = true
        }).then(function () {
            if (hote === h) minuteurBoucle = setTimeout(boucleHote, rapide ? RYTHME_RAPIDE : RYTHME)
        })
    }

    function recevoir(m) {
        if (m.type === "coeur") { if (window.Soiree && Soiree.voteEnLigne) Soiree.voteEnLigne(m.de, m.donnees); return }
        if (m.type === "envie") { if (window.Soiree && Soiree.envie) Soiree.envie(m.de, m.donnees); return }
        if (m.type === "profil") { if (window.Profil) Profil.joueurEnLigne(m.de, m.donnees && m.donnees.id); return }
        const p = fournisseur()
        if (p && p.surMessage) p.surMessage(m.type, m.de, m.donnees, m)
    }

    function fournisseur() {
        const id = jeuDe(ecranActuel)
        return id && JEUX_SOIREE[id] ? JEUX_SOIREE[id] : null
    }

    function composer() {
        const pub = { vue: "attente", soiree: window.Soiree && Soiree.etatPublic ? Soiree.etatPublic() : null }
        // Les profils des joueurs présents (pour qu'ils puissent s'ajouter en amis)
        if (window.Profil && Profil.idsSalle) { const ids = Profil.idsSalle(); if (ids.length) pub.profils = ids }
        let prives = {}
        const id = jeuDe(ecranActuel)
        if (id && !(window.Soiree && Soiree.enCours() && ecranActuel === "ecran-regles")) {
            const p = JEUX_SOIREE[id] && JEUX_SOIREE[id].enLigne ? JEUX_SOIREE[id].enLigne(ecranActuel) : null
            pub.vue = "jeu"
            pub.jeu = Object.assign({ id: id, nom: NOMS_JEUX[id] }, (p && p.public) || {})
            prives = (p && p.prives) || {}
        } else if (window.Soiree && Soiree.vueEnLigne) {
            Object.assign(pub, Soiree.vueEnLigne(ecranActuel) || {})
        }
        return { public: pub, prives: prives }
    }

    function diffuser() {
        if (!hote) return
        clearTimeout(minuteurPub)
        minuteurPub = setTimeout(function () {
            if (!hote) return
            let etat
            try { etat = composer() } catch (e) { console.error(e); return }
            const sig = JSON.stringify(etat)
            if (sig === dernierPublie) return
            dernierPublie = sig
            appel("publier", { code: hote.code, cleHote: hote.cleHote, public: etat.public, prives: etat.prives })
                .catch(function () { dernierPublie = "" })
        }, 60)
    }
    window.diffuserJeu = diffuser
    // Après chaque toucher de l'hôte, on diffuse tout de suite (et une 2e fois quand les animations ont démarré)
    document.addEventListener("click", function () {
        if (!hote) return
        setTimeout(diffuser, 60)
        setTimeout(diffuser, 700)
    }, true)

    // ---------- Panneau « inviter » (écran des joueurs et écran central) ----------
    function majPanneaux() {
        document.querySelectorAll(".so-salle").forEach(rendrePanneau)
    }
    function rendrePanneau(el) {
        el.textContent = ""
        if (!hote) {
            const b = document.createElement("button")
            b.type = "button"
            b.className = "so-salle-inviter"
            b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"></rect><path d="M10.5 18.5h3"></path></svg><span><b>Jouer aussi sur vos téléphones</b><small>Chacun rejoint avec un code, suit la soirée et voit ses secrets.</small></span>'
            b.addEventListener("click", function () {
                b.disabled = true
                son("clic")
                creerSalle("").catch(function () {
                    b.disabled = false
                    const p = document.createElement("p"); p.className = "aide-champ alerte"; p.textContent = "Impossible d'ouvrir la salle. Vérifiez la connexion internet."
                    el.appendChild(p)
                })
            })
            el.appendChild(b)
            return
        }
        const box = document.createElement("div")
        box.className = "so-salle-code"
        const g = document.createElement("div")
        const l = document.createElement("p"); l.className = "so-salle-etiquette"; l.textContent = "Rejoindre sur blacksup.com"
        const c = document.createElement("p"); c.className = "so-salle-lettres"; c.textContent = hote.code
        g.appendChild(l); g.appendChild(c)
        const n = Salle.connectes().length
        const etat = document.createElement("p"); etat.className = "so-salle-etat"
        etat.textContent = n ? n + (n > 1 ? " téléphones connectés" : " téléphone connecté") : "En attente des joueurs…"
        if (enErreur) etat.textContent = "Connexion instable…"
        g.appendChild(etat)
        box.appendChild(g)
        const p = document.createElement("button")
        p.type = "button"
        p.className = "so-bandeau-btn"
        p.textContent = "Partager"
        p.addEventListener("click", function () {
            const url = location.origin + location.pathname + "?salle=" + hote.code
            const texte = "Rejoins la soirée Black's Up ! Code : " + hote.code
            if (navigator.share) navigator.share({ title: "Black's Up", text: texte, url: url }).catch(function () {})
            else if (navigator.clipboard) navigator.clipboard.writeText(texte + " " + url).then(function () { p.textContent = "Lien copié" })
        })
        box.appendChild(p)
        el.appendChild(box)
        const f = document.createElement("button")
        f.type = "button"; f.className = "lien-discret so-salle-fermer"; f.textContent = "Fermer la partie en ligne"
        boutonFermer(f)
        el.appendChild(f)
    }
    window.majPanneauxSalle = majPanneaux

    // =====================================================
    // CÔTÉ JOUEUR
    // =====================================================
    let moi = lire(CLE_JOUEUR)          // { code, id, cle, nom, photo }
    let vue = { v: 0, va: 0, public: null, prive: null, partage: {}, annuaire: {}, moi: "", hoteEnLigne: true }
    let minuteurJoueur = null
    let photoJoueur = null
    let messageSortie = ""

    function routeJoueur() { return location.hash === "#salle" }

    // ----- Rejoindre -----
    function preparerRejoindre() {
        const p = new URLSearchParams(location.search)
        const code = (p.get("salle") || (moi && moi.code) || "").toUpperCase()
        $("sl-code").value = code
        $("sl-nom").value = (moi && moi.nom) || (lire("blacksup-mon-prenom") || "")
        photoJoueur = (moi && moi.photo) || lire("blacksup-ma-photo")
        majPhotoJoueur()
        $("sl-erreur").textContent = ""
        majBoutonRejoindre()
    }
    function majBoutonRejoindre() {
        $("sl-rejoindre").disabled = !/^[A-Za-z]{4}$/.test($("sl-code").value.trim()) || !$("sl-nom").value.trim()
    }
    $("sl-code").addEventListener("input", function () {
        this.value = this.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4)
        majBoutonRejoindre()
        if (this.value.length === 4) $("sl-nom").focus({ preventScroll: true })
    })
    $("sl-nom").addEventListener("input", majBoutonRejoindre)
    $("sl-nom").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (!$("sl-rejoindre").disabled) $("sl-rejoindre").click() } })
    function majPhotoJoueur() {
        const b = $("sl-photo")
        b.innerHTML = ""
        if (photoJoueur) { const i = document.createElement("img"); i.src = photoJoueur; i.alt = ""; b.appendChild(i); b.classList.add("a-photo") }
        else { b.classList.remove("a-photo"); b.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>' }
    }
    $("sl-photo").addEventListener("click", function () { window.ouvrirCamera($("sl-fichier")) })
    // Refaire son selfie en cours de soirée
    $("sl-fichier-salle").addEventListener("change", function () {
        const f = this.photoPrise || (this.files && this.files[0])
        this.photoPrise = null
        this.value = ""
        if (!f || !window.lirePhotoCarree || !moi) return
        window.lirePhotoCarree(f).then(function (ph) {
            moi.photo = ph
            ecrire(CLE_JOUEUR, moi)
            ecrire("blacksup-ma-photo", ph)
            vue.annuaire[moi.nom] = ph
            appel("rejoindre", { code: moi.code, id: moi.id, cle: moi.cle, nom: moi.nom, photo: ph }).then(function () { son("trouve"); derniereCle = ""; rendre() })
        })
    })
    $("sl-fichier").addEventListener("change", function () {
        const f = this.photoPrise || (this.files && this.files[0])
        this.photoPrise = null
        this.value = ""
        if (!f || !window.lirePhotoCarree) return
        window.lirePhotoCarree(f).then(function (ph) { photoJoueur = ph; ecrire("blacksup-ma-photo", ph); majPhotoJoueur(); son("trouve") })
    })
    $("sl-rejoindre").addEventListener("click", function () {
        const code = $("sl-code").value.trim().toUpperCase()
        const nom = $("sl-nom").value.trim()
        const b = this
        b.disabled = true
        b.textContent = "Connexion…"
        $("sl-erreur").textContent = ""
        const ident = moi && moi.code === code ? { id: moi.id, cle: moi.cle } : {}
        appel("rejoindre", Object.assign({ code: code, nom: nom, photo: photoJoueur }, ident)).then(function (r) {
            if (!moi || moi.code !== code) Chat.vider()
            moi = { code: code, id: r.id, cle: r.cle, nom: nom, photo: photoJoueur }
            ecrire(CLE_JOUEUR, moi)
            ecrire("blacksup-mon-prenom", nom)
            son("lancer")
            vue = { v: 0, va: 0, public: null, prive: null, partage: {}, annuaire: {}, moi: nom, hoteEnLigne: true }
            if (location.search) history.replaceState(null, "", location.pathname + location.hash)
            if (location.hash === "#salle") surAdresse(); else location.hash = "#salle"
        }).catch(function (e) {
            $("sl-erreur").textContent = e.statut === 404 ? "Aucune partie avec ce code. Vérifie les 4 lettres." : (e.message || "Connexion impossible.")
            son("erreur")
        }).then(function () { b.textContent = "Rejoindre la partie"; majBoutonRejoindre() })
    })

    // ----- Suivre la partie -----
    let profilAnnonce = ""
    function boucleJoueur() {
        clearTimeout(minuteurJoueur)
        if (!moi || !routeJoueur()) return
        appel("etat", { code: moi.code, id: moi.id, cle: moi.cle, v: vue.v, va: vue.va, chat: Chat.dernier() }).then(function (r) {
            $("sl-connexion").classList.remove("perdue")
            Chat.recevoir(r.chat)
            vue.hoteEnLigne = r.hoteEnLigne
            $("sl-hote-absent").hidden = r.hoteEnLigne !== false
            // Une fois par partie : on dit au téléphone de l'hôte à quel profil ce joueur est relié (pour ses points)
            if (window.Profil && Profil.moi() && profilAnnonce !== moi.code + "|" + Profil.moi().id) { profilAnnonce = moi.code + "|" + Profil.moi().id; envoyer("profil", { id: Profil.moi().id }).catch(function () { profilAnnonce = "" }) }
            if (r.inchange) { rafraichirChronos(); return }
            vue.v = r.v
            vue.public = r.public
            vue.prive = r.prive
            vue.partage = Array.isArray(r.partage) ? {} : (r.partage || {})
            vue.moi = r.moi || moi.nom
            if (r.annuaire) { vue.annuaire = Array.isArray(r.annuaire) ? {} : r.annuaire; vue.va = r.va }
            rendre()
        }).catch(function (e) {
            if (e.statut === 404 || e.statut === 403) {
                quitterSalle()
                messageSortie = e.statut === 404 ? "La partie est terminée · Rejoindre une autre partie" : "Tu as quitté la partie · Rejoindre une partie"
                majAccueilJoueur()
                return
            }
            $("sl-connexion").classList.add("perdue")
        }).then(function () {
            if (moi && routeJoueur()) minuteurJoueur = setTimeout(boucleJoueur, RYTHME_JOUEUR)
        })
    }
    function quitterSalle() {
        moi = null
        Chat.vider()
        ecrire(CLE_JOUEUR, null)
        clearTimeout(minuteurJoueur)
        document.documentElement.classList.remove("mode-soiree")
        majAccueilJoueur()
        if (routeJoueur()) location.hash = ""
    }
    $("sl-quitter").addEventListener("click", function () {
        if (this.classList.contains("confirmer")) { quitterSalle(); return }
        this.classList.add("confirmer")
        this.textContent = "Toucher encore pour quitter"
        const b = this
        setTimeout(function () { b.classList.remove("confirmer"); b.textContent = "Quitter la partie" }, 3000)
    })
    function envoyer(type, donnees) {
        if (!moi) return Promise.reject(new Error("hors ligne"))
        return appel("envoyer", { code: moi.code, id: moi.id, cle: moi.cle, type: type, donnees: donnees })
    }
    let minuteursPartage = {}
    function partager(champ, valeur) {
        clearTimeout(minuteursPartage[champ])
        minuteursPartage[champ] = setTimeout(function () {
            appel("partager", { code: moi.code, id: moi.id, cle: moi.cle, champ: champ, valeur: valeur }).catch(function () {})
        }, 350)
    }

    // Accueil : bouton « rejoindre » / « revenir à la partie »
    function majAccueilJoueur() {
        const b = $("lien-rejoindre")
        if (!b) return
        b.textContent = moi ? "Revenir à la partie " + moi.code : (messageSortie || "Rejoindre avec un code")
        const c = $("lien-creer-en-ligne")
        if (c) c.querySelector("span").textContent = hote ? "Reprendre ma partie en ligne (" + hote.code + ")" : "Créer une partie en ligne"
        const f = $("lien-fermer-en-ligne")
        if (f && !f.classList.contains("confirmer")) { f.hidden = !hote; f.textContent = "Fermer la partie en ligne " + (hote ? hote.code : "") }
    }
    let minuteurFermer = null
    function boutonFermer(b) {
        b.addEventListener("click", function () {
            if (!b.classList.contains("confirmer")) {
                b.dataset.texte = b.textContent
                b.textContent = "Toucher encore : les téléphones seront déconnectés"
                b.classList.add("confirmer"); son("clic")
                clearTimeout(minuteurFermer)
                minuteurFermer = setTimeout(function () { b.classList.remove("confirmer"); b.textContent = b.dataset.texte }, 3500)
                return
            }
            clearTimeout(minuteurFermer)
            b.classList.remove("confirmer")
            Salle.fermer()
        })
    }
    if ($("lien-fermer-en-ligne")) boutonFermer($("lien-fermer-en-ligne"))
    $("lien-rejoindre").addEventListener("click", function () { location.hash = moi ? "#salle" : "#rejoindre" })
    // Raccourci : ouvre la soirée et la salle d'un coup
    // Créer une partie en ligne : l'hôte donne d'abord son prénom (il joue aussi), sauf s'il anime seulement
    let photoHote = null
    function lancerCreation(nom) {
        fermerHoteJoue()
        if (nom) {
            ecrire("blacksup-mon-prenom", nom)
            if (photoHote) ecrire("blacksup-ma-photo", photoHote)
            if (window.Soiree && Soiree.hoteJoue) Soiree.hoteJoue(nom, photoHote)
        }
        location.hash = "#soiree-joueurs"
        if (!hote) creerSalle("").catch(function () {})
    }
    function majPhotoHote() {
        const b = $("hote-photo")
        b.textContent = ""
        if (photoHote) { const i = document.createElement("img"); i.src = photoHote; i.alt = ""; b.appendChild(i); b.classList.add("a-photo") }
        else { b.classList.remove("a-photo"); b.innerHTML = '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"></path><circle cx="12" cy="13" r="3.5"></circle></svg>' }
    }
    function ouvrirHoteJoue() {
        const f = $("hote-joue")
        $("hote-nom").value = lire("blacksup-mon-prenom") || ""
        photoHote = lire("blacksup-ma-photo") || null
        majPhotoHote()
        $("hote-creer").disabled = !$("hote-nom").value.trim()
        f.classList.remove("part"); f.hidden = false
        setTimeout(function () { $("hote-nom").focus({ preventScroll: true }) }, 60)
    }
    function fermerHoteJoue() {
        const f = $("hote-joue")
        if (f.hidden) return
        f.classList.add("part")
        setTimeout(function () { f.hidden = true; f.classList.remove("part") }, 230)
    }
    $("hote-fermer").innerHTML = iconeCroix(20)
    $("hote-fermer").addEventListener("click", fermerHoteJoue)
    $("hote-nom").addEventListener("input", function () { $("hote-creer").disabled = !this.value.trim() })
    $("hote-nom").addEventListener("keydown", function (e) { if (e.key === "Enter" && this.value.trim()) { e.preventDefault(); $("hote-creer").click() } })
    $("hote-photo").addEventListener("click", function () { window.ouvrirCamera($("hote-fichier")) })
    $("hote-fichier").addEventListener("change", function () {
        const f = this.photoPrise || (this.files && this.files[0])
        this.photoPrise = null
        this.value = ""
        if (!f || !window.lirePhotoCarree) return
        window.lirePhotoCarree(f).then(function (ph) { photoHote = ph; majPhotoHote(); son("trouve") })
    })
    $("hote-creer").addEventListener("click", function () { const n = $("hote-nom").value.trim().slice(0, 15); if (n) lancerCreation(n) })
    $("hote-anime").addEventListener("click", function () { lancerCreation(null) })

    $("lien-creer-en-ligne").addEventListener("click", function () {
        const enCours = window.Soiree && Soiree.enCours()
        if (enCours || hote) { location.hash = enCours ? "#soiree" : "#soiree-joueurs"; if (!hote) creerSalle("").catch(function () {}); return }
        ouvrirHoteJoue()
    })

    // ---------- Rendu de la vue joueur ----------
    function el(tag, classe, texte) {
        const e = document.createElement(tag)
        if (classe) e.className = classe
        if (texte !== undefined && texte !== null) e.textContent = texte
        return e
    }
    function photoDe(nom) { return (vue.annuaire || {})[nom] || null }
    function av(nom, classe) {
        const a = el("span", "avatar" + (classe ? " " + classe : ""))
        a.dataset.nom = nom || ""
        const p = photoDe(nom)
        if (p) { const i = document.createElement("img"); i.src = p; i.alt = ""; a.appendChild(i) }
        else a.textContent = (nom || "?").charAt(0).toUpperCase()
        return a
    }
    function estMoi(nom) { return bas(nom) === bas(vue.moi) }
    function listeNoms(l) { return l.length > 1 ? l.slice(0, -1).join(", ") + " et " + l[l.length - 1] : (l[0] || "") }

    // Carte secrète : on touche, ça s'affiche 3 secondes, puis ça se cache
    function carteSecrete(contenu, consigne, auPremierCoup) {
        const b = el("button", "sl-secret")
        b.type = "button"
        b.dataset.son = "aucun"
        const cache = el("span", "sl-secret-cache")
        cache.innerHTML = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle></svg>'
        cache.appendChild(el("span", "", consigne || "Touche pour voir (3 secondes)"))
        const vu = el("span", "sl-secret-contenu")
        vu.appendChild(contenu)
        const barre = el("span", "sl-secret-barre")
        b.appendChild(cache); b.appendChild(vu); b.appendChild(barre)
        let minuteur = null
        b.addEventListener("click", function () {
            if (b.classList.contains("visible")) { b.classList.remove("visible"); clearTimeout(minuteur); return }
            son("clic")
            b.classList.add("visible")
            if (auPremierCoup) { auPremierCoup(); auPremierCoup = null }
            barre.style.animation = "none"; void barre.offsetWidth; barre.style.animation = ""
            clearTimeout(minuteur)
            minuteur = setTimeout(function () { b.classList.remove("visible") }, 3000)
        })
        return b
    }
    function texteSecret(grand, petit, fort) {
        const f = document.createDocumentFragment()
        const g = el("span", "sl-secret-grand" + (fort ? " fort" : ""), grand)
        f.appendChild(g)
        if (petit) f.appendChild(el("span", "sl-secret-petit", petit))
        return f
    }
    // Boutons d'action du joueur actif : il pilote son tour depuis son téléphone (l'hôte garde la main en secours)
    const actionsEnvoyees = {}
    function boutonsAction(f, j, liste, titre) {
        const box = el("div", "sl-actions-joueur")
        if (titre) box.appendChild(el("p", "sl-etiquette", titre))
        const ligne = el("div", liste.length > 1 ? "actions-tour" : "pile")
        liste.forEach(function (a) {
            const cle = j.id + "|" + j.etape + "|" + a.action
            const b = el("button", "btn btn-grand " + (a.classe || "btn-or"), actionsEnvoyees[cle] ? "Envoyé…" : a.texte)
            b.type = "button"
            b.disabled = !!actionsEnvoyees[cle]
            b.addEventListener("click", function () {
                if (a.confirmer && !b.classList.contains("confirmer")) { b.classList.add("confirmer"); b.textContent = a.confirmer; setTimeout(function () { if (!b.disabled) { b.classList.remove("confirmer"); b.textContent = a.texte } }, 3500); return }
                ligne.querySelectorAll(".btn").forEach(function (x) { x.disabled = true })
                b.textContent = "Envoyé…"
                actionsEnvoyees[cle] = true
                son("clic")
                envoyer("action", { action: a.action, etape: j.etape }).catch(function () {
                    delete actionsEnvoyees[cle]
                    ligne.querySelectorAll(".btn").forEach(function (x) { x.disabled = false }); b.textContent = a.texte
                })
            })
            ligne.appendChild(b)
        })
        box.appendChild(ligne)
        f.appendChild(box)
        return box
    }

    function carteInfo(etiquette, titre, detail) {
        const c = el("div", "sl-carte")
        if (etiquette) c.appendChild(el("p", "sl-etiquette", etiquette))
        if (titre) c.appendChild(el("p", "sl-titre", titre))
        if (detail) c.appendChild(el("p", "sl-detail", detail))
        return c
    }
    function scores(liste, titre) {
        const box = el("div", "sl-bloc")
        if (titre) box.appendChild(el("p", "etiquette", titre))
        const ol = el("ol", "so-classement")
        liste.forEach(function (s, i) {
            const li = el("li", "so-ligne" + (s.premier ? " premier" : "") + (s.noms && s.noms.some(estMoi) || estMoi(s.nom) ? " moi" : ""))
            li.appendChild(el("span", "so-rang", s.rang || i + 1))
            if (s.nom) li.appendChild(av(s.nom, "avatar-petit"))
            else li.appendChild(el("span", "sl-symbole " + (s.couleur || ""), s.signe || ""))
            const m = el("div", "so-milieu")
            m.appendChild(el("p", "so-nom", s.nom || s.equipe))
            if (s.detail) m.appendChild(el("p", "so-titres-ligne", s.detail))
            li.appendChild(m)
            li.appendChild(el("span", "so-points", s.points))
            ol.appendChild(li)
        })
        box.appendChild(ol)
        return box
    }
    function classementSoiree(compact) {
        const s = vue.public && vue.public.soiree
        if (!s || !s.classement) return null
        const box = el("details", "sl-repli")
        if (!compact) box.open = true
        box.appendChild(el("summary", "", "Classement de la soirée"))
        const ol = el("ol", "so-classement")
        s.classement.forEach(function (j) {
            const li = el("li", "so-ligne" + (j.rang === 1 && j.points > 0 ? " premier" : "") + (estMoi(j.nom) ? " moi" : ""))
            li.appendChild(el("span", "so-rang", s.personne ? "–" : j.rang))
            li.appendChild(av(j.nom, "avatar-petit"))
            const m = el("div", "so-milieu")
            m.appendChild(el("p", "so-nom", j.nom + (estMoi(j.nom) ? " (toi)" : "")))
            if (j.titres && j.titres.length) {
                const t = el("p", "so-titres-ligne")
                j.titres.forEach(function (x) { t.appendChild(el("span", "so-puce-titre", x)) })
                m.appendChild(t)
            }
            li.appendChild(m)
            li.appendChild(el("span", "so-points", j.points))
            ol.appendChild(li)
        })
        box.appendChild(ol)
        return box
    }

    let derniereCle = ""
    let dernierAvis = ""
    let buzzEnvoye = null
    const votesMytho = {}, votesQdn = {}
    let dernierCombo = 0
    let chronos = []   // éléments de compte à rebours à rafraîchir
    function rendre() {
        const pub = vue.public || { vue: "attente" }
        const racine = $("sl-contenu")
        $("sl-surtitre").textContent = "Partie " + moi.code
        document.documentElement.classList.add("mode-soiree")
        const jeu = pub.jeu || {}
        // Les vues avec des champs à remplir ne sont reconstruites que si leur étape change
        const cle = pub.vue + "|" + (jeu.id || "") + "|" + (jeu.phase || "") + "|" + (jeu.etape || "") + "|" + JSON.stringify(vue.prive || null) + "|" + (pub.vote ? pub.vote.id + (pub.vote.recus || []).indexOf(vue.moi) : "") +
            "|" + (jeu.vote ? jeu.vote.etape + "-" + (jeu.vote.votants || []).some(estMoi) + "-" + jeu.vote.candidats.join() : "") + "|" + (jeu.vus ? jeu.vus.partie : "")
        const peutVoter = jeu.vote && (jeu.vivants || []).some(estMoi) && !(jeu.vote.votants || []).some(estMoi)
        const voteMytho = jeu.id === "mytho" && jeu.phase === "vote" && !estMoi(jeu.conteur) && !(jeu.votants || []).some(estMoi) && votesMytho[jeu.position + "-" + jeu.conteur] === undefined
        const voteQdn = jeu.id === "qui-de-nous" && jeu.phase !== "resultats" && (jeu.candidats || []).length && !(jeu.votants || []).some(estMoi) && !votesQdn["q" + jeu.numero]
        const tourBU = jeu.id === "blacksup" && jeu.phase === "tour" && vue.prive && vue.prive.mots
        const tourNeuf = jeu.id === "neuf" && jeu.phase === "jeu" && !!document.getElementById("nf-tel-grille")
        // Les Z'amours : on ne reconstruit pas l'écran pendant qu'on écrit sa réponse libre
        const saisieZA = (jeu.id === "zamours" && jeu.phase === "question" && !!document.getElementById("za-tel-libre")) || (jeu.id === "sondage" && !!document.getElementById("sd-tel-saisie"))
        const forumTel = jeu.id === "forum" && !!document.getElementById("fs-tel-champ")
        // Jeux qui déclarent leur propre affichage (window.RENDUS_EXT) : ils disent s'il ne faut pas reconstruire (dessin, saisie en cours)
        const ext = (window.RENDUS_EXT || {})[jeu.id]
        const garderExt = pub.vue === "jeu" && !!(ext && ext.garder && ext.garder(jeu, vue.prive || {}, OUTILS_EXT))
        const avecChamps = pub.vue === "vote" || (pub.vue === "jeu" && (garderExt || forumTel || tourBU || tourNeuf || saisieZA || peutVoter || voteMytho || voteQdn || (jeu.id === "crea-mime" && jeu.phase === "ecriture" && (jeu.parallele ? (jeu.ecritures || []).some(function (x) { return !x.pret && x.auteurs.some(estMoi) }) : (jeu.auteurs || []).some(estMoi))) || (jeu.id === "infiltre" && jeu.phase === "white" && vue.prive && vue.prive.deviner)))
        if (avecChamps && cle === derniereCle) { if (forumTel) majForumTel(jeu); if (garderExt && ext.maj) ext.maj(jeu, vue.prive || {}, OUTILS_EXT); majChampsPartages(); return }
        derniereCle = cle
        chronos = []
        racine.textContent = ""
        const f = document.createDocumentFragment()
        const v = pub.vue
        if (v === "jeu") rendreJeu(f, jeu)
        else if (v === "hub") rendreHub(f, pub)
        else if (v === "gains") rendreGains(f, pub)
        else if (v === "vote") rendreVote(f, pub)
        else if (v === "ceremonie") rendreCeremonie(f, pub)
        else if (v === "bilan") rendreBilan(f, pub)
        else rendreAttente(f, pub)
        racine.appendChild(f)
        rafraichirChronos()
    }

    function boutonSelfie() {
        const b = el("button", "lien-discret sl-lien", "Changer ma photo")
        b.type = "button"
        b.addEventListener("click", function () { window.ouvrirCamera($("sl-fichier-salle")) })
        return b
    }
    function rendreAttente(f, pub) {
        f.appendChild(av(vue.moi, "avatar-grand sl-moi"))
        f.appendChild(boutonSelfie())
        f.appendChild(carteInfo("Tu es dans la partie", "Salut " + vue.moi + " !", "L'hôte prépare la soirée. Garde cet écran ouvert : tout s'affichera ici."))
        // Ceux qui sont déjà là
        if (pub.arrives && pub.arrives.length) {
            const box = el("div", "sl-bloc")
            box.appendChild(el("p", "etiquette", "Déjà là · " + pub.arrives.length))
            const g = el("div", "sl-arrives")
            pub.arrives.forEach(function (n) { const d = el("div", "sl-arrive" + (estMoi(n) ? " moi" : "")); d.appendChild(av(n, "avatar-moyen")); d.appendChild(el("span", "", n)); g.appendChild(d) })
            box.appendChild(g)
            f.appendChild(box)
        }
        const c = classementSoiree(false)
        if (c) f.appendChild(c)
        boutonAmisPartie(f, pub)
    }
    // « Ajouter des joueurs en amis » : seulement si on a un profil et que d'autres joueurs en ont un
    function boutonAmisPartie(f, pub) {
        const moiP = window.Profil && Profil.moi()
        const autres = (pub.profils || []).filter(function (id) { return !moiP || id !== moiP.id })
        if (!moiP || !autres.length || !window.Amis) return
        const b = el("button", "btn btn-contour", "Ajouter des joueurs en amis (" + autres.length + ")"); b.type = "button"
        b.addEventListener("click", function () { Amis.ouvrirPartie(autres) })
        f.appendChild(b)
    }
    function rendreHub(f, pub) {
        const s = pub.soiree || {}
        f.appendChild(carteInfo(s.nbJeux ? "Entre deux jeux" : "La soirée commence", "L'hôte choisit le prochain jeu…", s.finale ? "Finale annoncée : le prochain jeu compte double !" : null))
        // Proposer un jeu depuis son téléphone
        if (pub.jeux) {
            const envies = pub.envies || {}
            const box = el("div", "sl-bloc")
            box.appendChild(el("p", "etiquette", "Je veux jouer à…"))
            const g = el("div", "sl-envies")
            pub.jeux.filter(function (x) { return x.jouable }).forEach(function (x) {
                const fans = Object.keys(envies).filter(function (n) { return envies[n] === x.id })
                const b = el("button", "sl-envie" + (fans.some(estMoi) ? " choisi" : ""))
                b.type = "button"
                b.appendChild(el("span", "", x.nom))
                if (fans.length) b.appendChild(el("small", "", "♥ " + fans.length))
                b.addEventListener("click", function () {
                    g.querySelectorAll(".sl-envie").forEach(function (o) { o.classList.toggle("choisi", o === b) })
                    envoyer("envie", x.id).then(function () { son("clic") })
                })
                g.appendChild(b)
            })
            box.appendChild(g)
            f.appendChild(box)
        }
        f.appendChild(boutonSelfie())
        const c = classementSoiree(false)
        if (c) f.appendChild(c)
        boutonAmisPartie(f, pub)
    }
    function rendreGains(f, pub) {
        const g = pub.gains || {}
        f.appendChild(carteInfo(g.jeu || "Points de la soirée", g.liste && g.liste.length ? "Les points tombent" : "Personne ne marque", g.finale ? "Finale · points ×2" : null))
        const ul = el("ul", "so-gains")
        ;(g.liste || []).forEach(function (x) {
            const li = el("li", estMoi(x.nom) ? "moi" : "")
            li.appendChild(av(x.nom, "avatar-petit"))
            li.appendChild(el("span", "so-nom", x.nom))
            li.appendChild(el("span", "so-plus", "+" + x.points))
            ul.appendChild(li)
        })
        f.appendChild(ul)
        ;(g.titres || []).forEach(function (t) {
            const c = el("div", "so-titre-gagne")
            const tx = el("div")
            tx.appendChild(el("p", "so-titre-nom", t.titre))
            tx.appendChild(el("p", "so-titre-qui", listeNoms(t.noms) + (t.detail ? " · " + t.detail : "")))
            c.appendChild(tx)
            f.appendChild(c)
        })
        const c = classementSoiree(true)
        if (c) f.appendChild(c)
    }

    // ----- GOAT du cœur : chacun vote sur son téléphone -----
    let choixCoeur = null
    function rendreVote(f, pub) {
        const v = pub.vote || {}
        const aVote = (v.recus || []).indexOf(vue.moi) !== -1
        const peutVoter = (v.enLigne || []).some(estMoi)
        if (!peutVoter) { f.appendChild(carteInfo("GOAT du cœur", "Vote en cours", "Tu votes sur le téléphone de l'hôte.")); return }
        if (aVote) { f.appendChild(carteInfo("GOAT du cœur", "A voté !", "Ton vote est secret. Place à la cérémonie dans un instant…")); return }
        f.appendChild(carteInfo("GOAT du cœur", "Pour qui vote ton cœur ?", "En secret. Pas toi, évidemment."))
        const g = el("div", "so-grille-avatars")
        ;(v.candidats || []).filter(function (n) { return !estMoi(n) }).forEach(function (n) {
            const b = el("button", "so-choix-avatar")
            b.type = "button"
            b.setAttribute("aria-pressed", choixCoeur === n ? "true" : "false")
            b.appendChild(av(n, "avatar-moyen"))
            b.appendChild(el("span", "", n))
            b.addEventListener("click", function () {
                choixCoeur = n
                g.querySelectorAll(".so-choix-avatar").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false") })
                ok.disabled = false
                ok.textContent = "Voter pour " + n
            })
            g.appendChild(b)
        })
        f.appendChild(g)
        const ok = el("button", "btn btn-or btn-grand btn-fete", "Choisis ton GOAT du cœur")
        ok.type = "button"
        ok.disabled = !choixCoeur
        if (choixCoeur) ok.textContent = "Voter pour " + choixCoeur
        ok.addEventListener("click", function () {
            if (!choixCoeur) return
            ok.disabled = true
            envoyer("coeur", choixCoeur).then(function () { son("trouve"); ok.textContent = "A voté !" }).catch(function () { ok.disabled = false; ok.textContent = "Réessayer" })
        })
        f.appendChild(ok)
    }
    function rendreCeremonie(f, pub) {
        const e = pub.etape || {}
        const s = el("div", "pile-centre so-cer-scene revele" + (e.goat ? " goat" : ""))
        s.appendChild(el("p", "etiquette", e.etiquette || "La cérémonie"))
        const g = el("span", "avatars" + ((e.noms || []).length > 1 ? " plusieurs" : ""))
        ;(e.noms || []).forEach(function (n) { g.appendChild(av(n, "avatar-geant")) })
        s.appendChild(g)
        s.appendChild(el("p", "so-cer-nom", listeNoms(e.noms || [])))
        s.appendChild(el("p", "so-cer-titre", e.titre || ""))
        if (e.detail) s.appendChild(el("p", "sl-detail", e.detail))
        f.appendChild(s)
        if (e.goat && (e.noms || []).some(estMoi)) setTimeout(confettis, 400)
        else if (e.goat) setTimeout(confettis, 400)
    }
    function rendreBilan(f, pub) {
        const b = pub.bilan || {}
        f.appendChild(carteInfo("Fin de la soirée", "Le GOAT : " + listeNoms(b.goats || []), "Merci d'avoir joué. Le bilan est gardé sur ton téléphone."))
        const c = classementSoiree(false)
        if (c) f.appendChild(c)
        // On garde le bilan dans l'historique du joueur
        if (b.entree && window.Soiree && Soiree.garderBilan) Soiree.garderBilan(b.entree, vue.annuaire)
    }

    // ----- Les jeux -----
    function rendreJeu(f, j) {
        const p = vue.prive || {}
        const ext = (window.RENDUS_EXT || {})[j.id]
        const R = RENDUS[j.id] || (ext && function (f2, j2, p2) { ext.rendre(f2, j2, p2, OUTILS_EXT) })
        f.appendChild(el("p", "sl-jeu-nom", j.nom || ""))
        // C'est à toi / c'est bientôt toi
        const ACTIFS = { "blacksup": ["joueur", ["intro", "tour"]], "songs-up": ["fredonneur", ["revelation", "tour"]], "crea-mime": ["mime", ["tour", "mime"]], "mytho": ["conteur", ["secret", "recit"]] }
        const regle = ACTIFS[j.id]
        if (regle && j.phase !== "fin" && !(j.id === "blacksup" && j.phase === "tour" && p.mots)) {
            const actif = j[regle[0]], phaseActive = regle[1].indexOf(j.phase) !== -1
            let etat = null
            if (actif && estMoi(actif) && phaseActive) etat = "toi"
            else if (j.prochain && estMoi(j.prochain)) etat = "bientot"
            if (etat) {
                const b = el("div", "sl-a-toi " + etat)
                b.appendChild(el("p", "sl-a-toi-titre", etat === "toi" ? "C'est à toi !" : "Prépare-toi, c'est bientôt toi"))
                b.appendChild(el("p", "sl-a-toi-detail", etat === "toi" ? { "blacksup": "Les mots s'affichent sur ton téléphone. Fais-en deviner un max !", "songs-up": "Regarde ton son et fredonne.", "crea-mime": "Regarde ta phrase et mime !", "mytho": "Regarde ta consigne et raconte." }[j.id] : "Tu passes juste après."))
                f.appendChild(b)
            }
            const cleTour = j.id + "|" + (j.etape || "") + "|" + (actif || "") + "|" + (etat || "")
            if (etat && cleTour !== dernierAvis) { if (typeof Sons !== "undefined" && Sons.aToi) Sons.aToi(etat === "bientot") }
            dernierAvis = cleTour
        }
        // Ton équipe (jeux en équipes)
        const mienne = (j.equipes || []).filter(function (e) { return (e.noms || []).some(estMoi) })[0]
        if (mienne && j.phase !== "fin") {
            const c = el("div", "sl-equipe")
            c.appendChild(el("span", "sl-symbole " + (mienne.couleur || ""), mienne.signe || ""))
            const t = el("div")
            const avec = mienne.noms.filter(function (n) { return !estMoi(n) })
            if (!avec.length && mienne.noms.length === 1) {
                // Seul dans son camp (à deux par exemple) : pas d'équipe, juste ses adversaires
                const autres = j.equipes.filter(function (e) { return e !== mienne }).map(function (e) { return e.nom })
                t.appendChild(el("p", "sl-etiquette", "Toi"))
                t.appendChild(el("p", "sl-equipe-nom", autres.length ? "Contre " + listeNoms(autres) : mienne.nom))
                c.appendChild(t); f.appendChild(c)
            } else {
            t.appendChild(el("p", "sl-etiquette", "Ton équipe"))
            // Un nom d'équipe fait de prénoms (« Nadia & Wil ») ne se répète pas
            const nomPrenoms = mienne.noms.every(function (n) { return mienne.nom.indexOf(n) !== -1 })
            t.appendChild(el("p", "sl-equipe-nom", nomPrenoms ? (avec.length ? "Avec " + listeNoms(avec) : mienne.nom) : mienne.nom + (avec.length ? " · avec " + listeNoms(avec) : "")))
            c.appendChild(t)
            f.appendChild(c)
            }
        } else if (j.equipes && j.equipes.length && j.phase === "preparation") {
            f.appendChild(carteInfo("", "Les équipes se forment…", "Tu n'es pas encore dans une équipe."))
        }
        if (R) R(f, j, p)
        else f.appendChild(carteInfo("", "Partie en cours", null))
        const c = classementSoiree(true)
        if (c) f.appendChild(c)
    }

    function listeJoueursEtat(titre, vivants, elimines, roleLibelle) {
        const box = el("div", "sl-bloc")
        box.appendChild(el("p", "etiquette", titre))
        const ul = el("ul", "dx-vivants")
        ;(vivants || []).forEach(function (n) { ul.appendChild(el("li", estMoi(n) ? "moi" : "", n)) })
        ;(elimines || []).forEach(function (x) { ul.appendChild(el("li", "mort" + (x.or ? " dieu" : ""), x.nom + (roleLibelle && x.role ? " · " + x.role : ""))) })
        box.appendChild(ul)
        return box
    }
    function chrono(finServeur, libelle) {
        const p = el("p", "sl-chrono", "")
        p.dataset.fin = finServeur
        if (libelle) p.dataset.libelle = libelle
        chronos.push(p)
        return p
    }
    function chronoMontant(debutServeur, cumul, actif) {
        const p = el("p", "sl-chrono montant", "")
        p.dataset.debut = debutServeur || 0
        p.dataset.cumul = cumul || 0
        p.dataset.actif = actif ? "1" : ""
        chronos.push(p)
        return p
    }
    function rafraichirChronos() {
        const t = maintenantServeur()
        chronos.forEach(function (c) {
            if (c.dataset.fin === "0") c.textContent = "…"
            else if (c.dataset.fin) {
                const s = Math.max(0, Math.ceil((+c.dataset.fin - t) / 1000))
                c.textContent = (c.dataset.libelle ? c.dataset.libelle + " " : "") + s + " s"
            } else {
                let ms = +c.dataset.cumul + (c.dataset.actif ? t - +c.dataset.debut : 0)
                ms = Math.max(0, ms)
                const tot = Math.floor(ms / 1000)
                c.textContent = Math.floor(tot / 60) + ":" + String(tot % 60).padStart(2, "0")
            }
        })
    }
    setInterval(function () { if (routeJoueur() && chronos.length) rafraichirChronos() }, 250)

    const RENDUS = {}
    // Outils prêtés aux jeux qui ont leur affichage dans leur propre fichier
    const OUTILS_EXT = {
        el: el, av: av, estMoi: estMoi, carteInfo: carteInfo, scores: scores, chrono: chrono, listeNoms: listeNoms,
        envoyer: function (t, d) { return envoyer(t, d) }, maintenantServeur: maintenantServeur, moi: function () { return vue.moi },
        reconstruire: function () { derniereCle = ""; rendre() }
    }

    function coulissesJoueur(c) {
        const boite = el("div", "coulisses")
        rendreCoulisses(boite, c)
        // ta propre ligne en évidence
        boite.querySelectorAll(".coulisses-bilan li").forEach(function (li) { if (estMoi(li.querySelector(".coulisses-nom").textContent)) li.classList.add("moi") })
        return boite
    }

    // Qui a vu son mot / son rôle (visible par tous)
    function listeVus(v, quoi) {
        const box = el("div", "sl-bloc")
        box.appendChild(el("p", "etiquette", "Qui a vu " + quoi + " ?"))
        const ul = el("ul", "vus-liste")
        ;(v.joueurs || []).forEach(function (n) {
            const ok = (v.vus || []).indexOf(n) !== -1
            const li = el("li", ok ? "vu" : "")
            const c = el("span", "vus-coche")
            if (ok) c.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>'
            li.appendChild(c)
            li.appendChild(document.createTextNode(n + (estMoi(n) ? " (toi)" : "")))
            li.appendChild(el("small", "", ok ? "c'est fait" : "en attente…"))
            ul.appendChild(li)
        })
        box.appendChild(ul)
        return box
    }
    function signalerVu(v) {
        const cle = "vu-" + v.partie
        return function () { if (!envoyes[cle]) { envoyes[cle] = true; envoyer("vu", { partie: v.partie }).catch(function () { envoyes[cle] = false }) } }
    }
    const envoyes = {}
    // Vote d'élimination sur son téléphone (définitif, avec confirmation)
    const mesVotes = {}
    function blocVote(j) {
        const v = j.vote
        const box = el("div", "sl-vote")
        if (v.message) box.appendChild(el("p", "vote-message", v.message))
        const moiVivant = (j.vivants || []).some(estMoi)
        const aVote = (v.votants || []).some(estMoi)
        const participe = moiVivant || (j.elimines || []).some(function (x) { return estMoi(x.nom) })
        if (!participe) { box.appendChild(el("p", "sl-detail", "Tu ne joues pas cette partie : regarde les autres s'accuser. Tu entreras dans la prochaine.")); return box }
        if (!moiVivant) { box.appendChild(el("p", "sl-detail", "Tu ne votes plus : tu as été éliminé.")); return box }
        if (aVote) {
            box.appendChild(el("p", "sl-titre", mesVotes[v.etape] ? "Tu as voté pour " + mesVotes[v.etape] : "Tu as voté"))
            box.appendChild(el("p", "sl-detail", "Ton vote est définitif. Résultat quand tout le monde aura voté."))
        } else {
            box.appendChild(el("p", "sl-etiquette", "Ton vote · quand tu veux, mais c'est définitif"))
            const g = el("div", "grille-vote")
            let choix = null
            const ok = el("button", "btn btn-erreur", "Choisis qui éliminer")
            ok.type = "button"; ok.disabled = true
            v.candidats.filter(function (n) { return !estMoi(n) }).forEach(function (n) {
                const b = el("button", "choix-vote", n)
                b.type = "button"
                b.setAttribute("aria-pressed", "false")
                b.addEventListener("click", function () {
                    choix = n
                    g.querySelectorAll(".choix-vote").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false") })
                    ok.disabled = false
                    ok.classList.remove("confirmer")
                    ok.textContent = "Voter contre " + n
                })
                g.appendChild(b)
            })
            ok.addEventListener("click", function () {
                if (!choix) return
                if (!ok.classList.contains("confirmer")) { ok.classList.add("confirmer"); ok.textContent = "Sûr ? Toucher encore : vote définitif contre " + choix; return }
                ok.disabled = true
                const pour = choix
                envoyer("vote", { etape: v.etape, pour: pour }).then(function () { mesVotes[v.etape] = pour; son("trouve"); ok.textContent = "Vote envoyé" })
                    .catch(function () { ok.disabled = false; ok.textContent = "Réessayer" })
            })
            box.appendChild(g)
            box.appendChild(ok)
        }
        const p = el("p", "sl-detail", "Votes reçus : " + (v.votants || []).length + " / " + (j.vivants || []).length)
        p.id = "sl-vote-progres"
        box.appendChild(p)
        if (v.votes) {
            const d = el("div", "votes-direct"); d.id = "sl-votes-direct"
            rendreVotesDirect(d, v.votes)
            box.appendChild(d)
        }
        return box
    }

    RENDUS["infiltre"] = function (f, j, p) {
        const elimine = (j.elimines || []).some(function (x) { return estMoi(x.nom) })
        if (j.phase !== "fin" && (p.mot || p.white)) {
            f.appendChild(carteSecrete(p.white ? texteSecret("Mister White", "Tu n'as pas de mot. Écoute bien et bluffe !", true) : texteSecret(p.mot, "Ton mot"), "Touche pour voir ton mot (3 secondes)", j.vus ? signalerVu(j.vus) : null))
        }
        if (j.phase === "vus" && j.vus) f.appendChild(listeVus(j.vus, "son mot"))
        if (j.vote && j.phase !== "fin") f.appendChild(blocVote(j))
        if (elimine && j.phase !== "fin" && !p.deviner) f.appendChild(carteInfo("", "Tu es éliminé", "Tu te tais jusqu'à la fin de la partie."))
        if (j.phase === "distribution" || j.phase === "preparation") f.appendChild(carteInfo("Tour 1", "Chacun découvre son mot…", null))
        if (j.phase === "tour") {
            const c = carteInfo("Tour " + j.tour, "Décrivez votre mot, dans cet ordre", null)
            const ol = el("ol", "ordre-parole sl-ordre")
            ;(j.ordre || []).forEach(function (n, i) { const li = el("li", estMoi(n) ? "moi" : "", n); ol.appendChild(li) })
            c.appendChild(ol)
            const k = (j.ordre || []).findIndex(estMoi)
            if (k !== -1) c.appendChild(el("p", "sl-detail", k === 0 ? "Tu commences !" : "Tu parles en " + (k + 1) + "e position."))
            f.appendChild(c)
        }
        if (j.phase === "vote" && !j.vote) f.appendChild(carteInfo("Tour " + j.tour, "Le vote", "Débattez puis désignez l'éliminé : l'hôte valide sur son téléphone."))
        if (j.phase === "revelation" || j.phase === "white") {
            const r = j.revelation || {}
            f.appendChild(carteInfo(r.nom + " était", r.role, j.phase === "white" ? (p.deviner ? "C'est à toi : tape le mot des civils. Une seule chance !" : "Mister White tente de trouver le mot des civils…") : r.detail))
            if (j.phase === "white" && p.deviner) {
                const box = el("div", "sl-bloc")
                const champ = el("input", "saisie")
                champ.type = "text"; champ.id = "sl-white-mot"; champ.placeholder = "Le mot des civils"; champ.autocomplete = "off"
                champ.setAttribute("autocorrect", "off"); champ.setAttribute("autocapitalize", "off"); champ.spellcheck = false
                const b = el("button", "btn btn-or", "Valider ma réponse")
                b.type = "button"
                b.addEventListener("click", function () {
                    if (!champ.value.trim()) return
                    b.disabled = true
                    envoyer("white", champ.value.trim()).then(function () { champ.value = ""; b.textContent = "Réponse envoyée…" }).catch(function () { b.disabled = false })
                })
                box.appendChild(champ); box.appendChild(b)
                f.appendChild(box)
            }
        }
        if (j.phase === "fin") {
            const c = carteInfo("Fin de partie", j.fin && j.fin.titre, j.fin && j.fin.mots)
            f.appendChild(c)
            if (j.fin && j.fin.roles) {
                const ul = el("ul", "bilan-roles")
                j.fin.roles.forEach(function (r) { const li = el("li", estMoi(r.nom) ? "moi" : ""); li.appendChild(el("span", "bilan-nom", r.nom)); li.appendChild(el("span", "bilan-role", r.role)); ul.appendChild(li) })
                f.appendChild(ul)
            }
            if (j.fin && j.fin.coulisses) f.appendChild(coulissesJoueur(j.fin.coulisses))
        }
        if (j.phase !== "fin" && j.phase !== "preparation" && j.phase !== "vus") f.appendChild(listeJoueursEtat("Les joueurs", j.vivants, j.elimines, true))
    }

    RENDUS["dieux"] = function (f, j, p) {
        if (j.phase !== "fin" && j.phase !== "nuit" && p.role) f.appendChild(carteSecrete(p.role === "dieu" ? texteSecret("Tu es un Dieu", p.autres ? (p.autres.length ? "Les autres dieux : " + listeNoms(p.autres) + ". Pas besoin d'ouvrir les yeux cette nuit." : "Tu es le seul dieu.") : "Pendant la nuit, ouvre les yeux pour voir les autres dieux.", true) : texteSecret("Tu es Humain", "Démasquez les dieux avant qu'il soit trop tard."), "Touche pour voir ton rôle (3 secondes)", j.vus ? signalerVu(j.vus) : null))
        if (j.phase === "vus" && j.vus) f.appendChild(listeVus(j.vus, "son rôle"))
        if (j.vote && j.phase === "vote") f.appendChild(carteInfo("Jour " + j.jour, "Le vote est ouvert", "Tout le monde voit qui vote contre qui, en direct."))
        if (j.vote && j.phase !== "fin") f.appendChild(blocVote(j))
        if ((j.elimines || []).some(function (x) { return estMoi(x.nom) }) && j.phase !== "fin") f.appendChild(carteInfo("", "Tu es éliminé", "Tu te tais jusqu'à la fin."))
        if (j.phase === "nuit") {
            const c = carteInfo(j.nuit && j.nuit.surtitre || "La nuit", j.nuit && j.nuit.texte || "Tout le monde ferme les yeux.", "Écoutez la voix du téléphone de l'hôte.")
            c.classList.add("sl-nuit")
            f.appendChild(c)
        }
        if (j.phase === "jour") f.appendChild(carteInfo("Jour " + j.jour, "Débat libre", j.dieuxRestants + (j.dieuxRestants > 1 ? " dieux se cachent encore parmi vous." : " dieu se cache encore parmi vous.") + " Le vote s'ouvrira quand l'hôte le lancera."))
        if (j.phase === "vote" && !j.vote) f.appendChild(carteInfo("Jour " + j.jour, "La sentence", "L'hôte désigne la personne éliminée."))
        if (j.phase === "revelation" && j.revelation) f.appendChild(carteInfo(j.revelation.nom + " était", j.revelation.role, j.revelation.detail || null))
        if (j.phase === "distribution" || j.phase === "preparation") f.appendChild(carteInfo("", "Les rôles sont distribués…", "Regarde ton rôle en secret."))
        if (j.phase === "fin" && j.fin) {
            f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
            if (j.fin.coulisses) f.appendChild(coulissesJoueur(j.fin.coulisses))
        }
        if (j.phase !== "fin" && j.phase !== "nuit" && j.phase !== "vus") f.appendChild(listeJoueursEtat("Sur Terre", j.vivants, j.elimines, true))
    }

    RENDUS["mytho"] = function (f, j, p) {
        if (p.consigne) {
            f.appendChild(carteSecrete(texteSecret(p.consigne === "mytho" ? "Raconte un mytho" : "Dis la vérité", p.theme, p.consigne === "mytho"), "Touche pour voir ta consigne (3 secondes)"))
            if (j.phase === "secret") {
                const b = el("button", "lien-discret sl-lien", "Changer de thème")
                b.type = "button"
                b.addEventListener("click", function () { b.disabled = true; envoyer("theme", 1).then(function () { setTimeout(function () { b.disabled = false }, 1500) }) })
                f.appendChild(b)
            }
        }
        if (j.phase === "secret" || j.phase === "recit") f.appendChild(carteInfo("Histoire " + j.histoire, j.conteur + (j.phase === "secret" ? " découvre sa consigne…" : " raconte"), j.theme))
        if (j.phase === "secret" && estMoi(j.conteur)) boutonsAction(f, j, [{ texte: "C'est vu, je raconte", action: "go" }])
        if (j.phase === "recit" && estMoi(j.conteur)) boutonsAction(f, j, [{ texte: "Fin de l'histoire, on vote", action: "vote" }])
        if (j.phase === "vote") {
            const joue = (j.scores || []).some(function (s) { return estMoi(s.nom) })
            if (!joue || estMoi(j.conteur)) f.appendChild(carteInfo("Le verdict", "Vrai ou mytho ?", estMoi(j.conteur) ? "Les autres votent… garde ton sérieux." : "Les joueurs votent."))
            else {
                const cle = j.position + "-" + j.conteur
                const deja = (j.votants || []).some(estMoi) || votesMytho[cle] !== undefined
                const box = el("div", "sl-vote")
                box.appendChild(el("p", "sl-titre", deja ? "Tu as voté : " + (votesMytho[cle] === undefined ? "c'est noté" : (votesMytho[cle] ? "Mytho" : "Vrai")) : "Vrai ou mytho ?"))
                if (!deja) {
                    box.appendChild(el("p", "sl-detail", j.conteur + " dit-il la vérité ? Vote en secret, c'est définitif."))
                    const ligne = el("div", "sl-vrai-mytho")
                    ;[["Vrai", false], ["Mytho", true]].forEach(function (x) {
                        const b = el("button", "btn " + (x[1] ? "btn-erreur" : "btn-or") + " btn-grand", x[0])
                        b.type = "button"
                        b.addEventListener("click", function () {
                            if (!b.classList.contains("confirmer")) { ligne.querySelectorAll(".btn").forEach(function (o) { o.classList.remove("confirmer") }); b.classList.add("confirmer"); b.textContent = "Sûr ? " + x[0]; return }
                            ligne.querySelectorAll(".btn").forEach(function (o) { o.disabled = true })
                            votesMytho[cle] = x[1]
                            envoyer("mytho-vote", { position: j.position, mytho: x[1] }).then(function () { son("trouve"); b.textContent = "Voté : " + x[0] }).catch(function () { delete votesMytho[cle]; ligne.querySelectorAll(".btn").forEach(function (o) { o.disabled = false }) })
                        })
                        ligne.appendChild(b)
                    })
                    box.appendChild(ligne)
                } else box.appendChild(el("p", "sl-detail", "Réponse dès que tout le monde a voté."))
                f.appendChild(box)
            }
        }
        if (j.phase === "resultat" && j.resultat) { const c = carteInfo(j.conteur + " · c'était", j.resultat.verdict, j.resultat.gain); if (j.resultat.detail) c.appendChild(el("p", "sl-detail", j.resultat.detail)); f.appendChild(c) }
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, "Les scores"))
    }

    RENDUS["songs-up"] = function (f, j, p) {
        if (p.titre) {
            f.appendChild(carteSecrete(texteSecret(p.titre, p.artiste, true), "Touche pour voir ton son (3 secondes)"))
            if (j.phase === "revelation") {
                const b = el("button", "lien-discret sl-lien", "Je ne connais pas, un autre son")
                b.type = "button"
                b.addEventListener("click", function () { b.disabled = true; envoyer("autre-son", 1).then(function () { setTimeout(function () { b.disabled = false }, 1500) }) })
                f.appendChild(b)
            }
        }
        if (j.phase === "revelation") f.appendChild(carteInfo("Son " + j.numero, j.fredonneur + " découvre le son…", estMoi(j.fredonneur) ? null : j.fredonneur + " lance le chrono quand il est prêt."))
        if (j.phase === "revelation" && estMoi(j.fredonneur)) boutonsAction(f, j, [{ texte: "Je fredonne !", action: "go" }])
        if (j.phase === "tour") {
            const c = carteInfo("Son " + j.numero, j.buzz ? j.buzz + " a buzzé !" : j.fredonneur + " fredonne", j.buzz ? (estMoi(j.fredonneur) ? "Chrono en pause : à toi de dire si c'est bon." : "Chrono en pause, " + j.fredonneur + " vérifie…") : (estMoi(j.fredonneur) ? "Fredonne ! Les autres buzzent sur leur téléphone." : "Buzze dès que tu as le titre !"))
            if (j.finServeur && !j.buzz) c.appendChild(chrono(j.finServeur))
            f.appendChild(c)
            const joue = (j.scores || []).some(function (s) { return estMoi(s.nom) })
            if (estMoi(j.fredonneur)) {
                // Le fredonneur connaît le son : c'est lui qui valide
                if (j.buzz) boutonsAction(f, j, [{ texte: "Raté", action: "non", classe: "btn-erreur" }, { texte: "Bonne réponse", action: "oui" }], j.buzz + " a buzzé : c'est le bon son ?")
                else {
                    const sans = (j.sansTelephone || []).filter(function (n) { return !estMoi(n) })
                    if (sans.length) boutonsAction(f, j, sans.map(function (n) { return { texte: n + " a trouvé", action: "trouve:" + n, classe: "btn-contour" } }), "Trouvé par quelqu'un sans téléphone ?")
                    boutonsAction(f, j, [{ texte: "Personne ne trouve, on arrête", action: "personne", classe: "btn-erreur", confirmer: "Sûr ? Toucher encore" }])
                }
            }
            if (joue && !estMoi(j.fredonneur)) {
                const refuse = (j.refuses || []).some(estMoi)
                const b = el("button", "sl-buzzer", refuse ? "Raté… les autres cherchent" : (j.buzz ? (estMoi(j.buzz) ? "Ton buzz est vérifié…" : j.buzz + " a buzzé") : "J'AI TROUVÉ !"))
                b.type = "button"
                b.disabled = refuse || !!j.buzz || buzzEnvoye === j.numero
                if (buzzEnvoye === j.numero && !j.buzz && !refuse) b.textContent = "Buzz envoyé !"
                b.addEventListener("click", function () {
                    b.disabled = true; b.textContent = "Buzz envoyé !"
                    buzzEnvoye = j.numero
                    if (typeof Sons !== "undefined" && Sons.buzzer) Sons.buzzer()
                    envoyer("buzz", { numero: j.numero }).catch(function () { b.disabled = false; buzzEnvoye = null; b.textContent = "J'AI TROUVÉ !" })
                })
                f.appendChild(b)
            }
        }
        if (j.phase === "qui") f.appendChild(carteInfo("Son " + j.numero, "Trouvé !", "L'hôte note qui a trouvé…"))
        if (j.phase === "resultat" && j.resultat) f.appendChild(carteInfo("C'était", j.resultat.titre, j.resultat.artiste + (j.resultat.gain ? " · " + j.resultat.gain : "")))
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, "Objectif : " + j.objectif + " points"))
    }

    RENDUS["passe-mot"] = function (f, j, p) {
        if (p.mot && (j.phase === "revelation" || j.phase === "duel")) f.appendChild(carteSecrete(texteSecret(p.mot, "Tu fais deviner ce mot", true), "Touche pour voir le mot (3 secondes)"))
        const donne = (j.donneurs || []).some(estMoi)
        if (j.phase === "revelation") f.appendChild(carteInfo("Mot " + j.numero, "Font deviner : " + listeNoms(j.donneurs || []), donne ? null : "Ne regardez pas les téléphones de ceux qui font deviner !"))
        if (j.phase === "revelation" && donne) {
            const prets = j.prets || [], nd = (j.donneurs || []).length
            if (prets.some(estMoi)) f.appendChild(el("p", "sl-detail", "Tu as vu le mot ✓ · " + prets.length + " / " + nd + " prêts. Le duel part quand tout le monde a vu."))
            else boutonsAction(f, j, [{ texte: "C'est bon, j'ai vu", action: "go" }], nd > 1 ? prets.length + " / " + nd + " prêts" : null)
            const n = (j.donneurs || []).length, oui = (j.changer || []).length
            if ((j.changer || []).some(estMoi)) f.appendChild(el("p", "sl-detail", "Tu as demandé un autre mot · " + oui + " / " + n + " d'accord. Il change si tout le monde est d'accord."))
            else boutonsAction(f, j, [{ texte: "Je ne connais pas ce mot", action: "changer", classe: "btn-contour" }], n > 1 ? "Personne ne le connaît ? Il change à l'unanimité" + (oui ? " · " + oui + " / " + n + " d'accord" : "") : null)
        }
        if (j.phase === "duel") { const c = carteInfo("Mot " + j.numero + " · " + j.points, j.roles, null); if (j.finServeur) c.appendChild(chrono(j.finServeur)); f.appendChild(c) }
        if (j.phase === "duel" && j.donneurActif && estMoi(j.donneurActif)) boutonsAction(f, j, [{ texte: "Raté", action: "rate", classe: "btn-erreur" }, { texte: "Trouvé", action: "trouve" }], "La réponse de " + (j.devineur || "ton partenaire") + " ?")
        if (j.phase === "resultat" && j.resultat) f.appendChild(carteInfo("C'était", j.resultat.mot, j.resultat.gain))
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, null))
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, "Les duos"))
    }

    RENDUS["crea-mime"] = function (f, j, p) {
        if (j.phase === "ecriture" && j.parallele) {
            const m = (j.ecritures || []).filter(function (x) { return x.auteurs.some(estMoi) })[0]
            const autreE = (j.ecritures || []).filter(function (x) { return x !== m })[0]
            if (m && !m.pret) {
                f.appendChild(carteInfo(m.nom, "Écrivez " + j.nb + " phrases pour " + m.cible, "Chacun peut écrire depuis son téléphone, tout se met à jour chez vos coéquipiers. Au moins 3 mots par phrase, puis validez."))
                const zone = el("div", "cm-phrases sl-phrases")
                const valider = el("button", "btn btn-or btn-fete", "Valider nos phrases")
                valider.type = "button"
                const majValider = function () {
                    const tous = Array.from(zone.querySelectorAll("textarea")).every(function (t) { return t.value.trim().split(/\s+/).filter(Boolean).length >= 3 })
                    valider.disabled = !tous
                }
                for (let i = 0; i < j.nb; i++) {
                    const bloc = el("div", "cm-phrase-champ")
                    const lab = el("label")
                    lab.appendChild(el("span", "", "Phrase " + (i + 1)))
                    const compte = el("span", "", "")
                    lab.appendChild(compte)
                    const t = el("textarea")
                    t.rows = 2; t.maxLength = 160
                    t.dataset.champ = m.prefixe + "-" + i
                    t.placeholder = "Une phrase à faire mimer…"
                    t.addEventListener("input", function () { majCompte(t, compte); partager(t.dataset.champ, t.value); majValider() })
                    bloc.appendChild(lab); bloc.appendChild(t)
                    zone.appendChild(bloc)
                }
                valider.addEventListener("click", function () {
                    valider.disabled = true
                    // On envoie d'abord les dernières frappes, puis la validation
                    zone.querySelectorAll("textarea").forEach(function (t) { clearTimeout(minuteursPartage[t.dataset.champ]); appel("partager", { code: moi.code, id: moi.id, cle: moi.cle, champ: t.dataset.champ, valeur: t.value }).catch(function () {}) })
                    setTimeout(function () {
                        envoyer("cm-valider", { equipe: m.equipe }).then(function () { valider.textContent = "Validation envoyée…" }).catch(function () { valider.disabled = false })
                    }, 600)
                })
                zone.addEventListener("input", majValider)
                f.appendChild(zone)
                f.appendChild(valider)
                setTimeout(function () { majChampsPartages(); majValider() }, 0)
                zone.dataset.valider = "1"
            } else if (m && m.pret) {
                f.appendChild(carteInfo(m.nom, "Phrases validées ✓", autreE && !autreE.pret ? autreE.nom + " écrit encore vos phrases… " + (autreE.pretes || 0) + " / " + j.nb + " prêtes." : "Toutes les phrases sont créées ! Place au spectacle."))
            } else {
                f.appendChild(carteInfo("Créa'Mime", "Les équipes écrivent…", null))
            }
            if (m && !m.pret && autreE) f.appendChild(el("p", "sl-detail", autreE.pret ? autreE.nom + " a déjà validé ses phrases !" : autreE.nom + " écrit aussi vos phrases (" + (autreE.pretes || 0) + " / " + j.nb + " prêtes)."))
        } else if (j.phase === "ecriture") {
            const dansEquipe = (j.auteurs || []).some(estMoi)
            if (dansEquipe) {
                f.appendChild(carteInfo(j.equipeAuteur, "Écrivez " + j.nb + " phrases pour " + j.equipeCible, "Chacun peut écrire depuis son téléphone : tout se met à jour chez vos coéquipiers. Au moins 3 mots par phrase."))
                const zone = el("div", "cm-phrases sl-phrases")
                for (let i = 0; i < j.nb; i++) {
                    const bloc = el("div", "cm-phrase-champ")
                    const lab = el("label")
                    lab.appendChild(el("span", "", "Phrase " + (i + 1)))
                    const compte = el("span", "", "")
                    lab.appendChild(compte)
                    const t = el("textarea")
                    t.rows = 2; t.maxLength = 160
                    t.dataset.champ = j.prefixe + "-" + i
                    t.placeholder = "Une phrase à faire mimer…"
                    t.addEventListener("input", function () { majCompte(t, compte); partager(t.dataset.champ, t.value) })
                    bloc.appendChild(lab); bloc.appendChild(t)
                    zone.appendChild(bloc)
                }
                f.appendChild(zone)
                setTimeout(majChampsPartages, 0)
            } else {
                const pret = j.pretes || 0
                f.appendChild(carteInfo(j.equipeAuteur + " écrit", "Vos phrases se préparent…", pret + " / " + j.nb + " phrases prêtes. Soyez prêts à souffrir."))
            }
        }
        if (p.phrase && (j.phase === "tour" || j.phase === "mime")) f.appendChild(carteSecrete(texteSecret(p.phrase, "Ta phrase à mimer", true), "Touche pour voir ta phrase (3 secondes)"))
        if (j.phase === "tour") f.appendChild(carteInfo("Tour " + j.tour, j.mime + " va mimer", "Pour " + j.equipe))
        if (j.phase === "tour" && estMoi(j.mime)) boutonsAction(f, j, [{ texte: "Lancer le chrono", action: "go" }])
        if (j.phase === "mime") { const c = carteInfo("Tour " + j.tour, j.mime + " mime", "Pour " + j.equipe + ". Trouvez la phrase exacte !"); c.appendChild(chronoMontant(j.debutServeur, j.cumul, j.chronoActif)); f.appendChild(c) }
        if (j.phase === "mime" && estMoi(j.mime)) boutonsAction(f, j, [{ texte: "Abandon", action: "abandon", classe: "btn-erreur", confirmer: "+10 min ? Confirmer" }, { texte: "Trouvé", action: "trouve" }], "Ton équipe a trouvé la phrase exacte ?")
        if (j.phase === "resultat" && j.resultat) f.appendChild(carteInfo(j.resultat.titre, j.resultat.phrase, j.resultat.detail))
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, "Temps cumulés (le plus bas gagne)"))
    }
    function compterPretes(j) {
        let n = 0
        for (let i = 0; i < j.nb; i++) {
            const v = (vue.partage[j.prefixe + "-" + i] || {}).valeur || ""
            if (v.trim().split(/\s+/).filter(Boolean).length >= 3) n++
        }
        return n
    }
    function majCompte(t, compte) {
        const k = t.value.trim().split(/\s+/).filter(Boolean).length
        compte.textContent = k + (k > 1 ? " mots" : " mot")
        compte.classList.toggle("ok", k >= 3)
    }
    // Les phrases écrites par les coéquipiers arrivent ; on ne touche pas au champ en cours d'écriture
    function majChampsPartages() {
        const jn = vue.public && vue.public.jeu
        if (jn && jn.id === "neuf" && jn.phase === "jeu") majNeuf(jn)
        setTimeout(function () { document.querySelectorAll("#sl-contenu .sl-phrases").forEach(function (z) { z.dispatchEvent(new Event("input")) }) }, 0)
        const pv = document.getElementById("sl-vote-progres")
        const jv = vue.public && vue.public.jeu && vue.public.jeu.vote
        if (pv && jv) pv.textContent = "Votes reçus : " + (jv.votants || []).length + " / " + (vue.public.jeu.vivants || []).length
        const vd = document.getElementById("sl-votes-direct")
        if (vd && jv) rendreVotesDirect(vd, jv.votes)
        document.querySelectorAll("#sl-contenu textarea[data-champ]").forEach(function (t) {
            if (document.activeElement === t) return
            const v = (vue.partage[t.dataset.champ] || {}).valeur
            if (typeof v === "string" && v !== t.value) { t.value = v; majCompte(t, t.parentNode.querySelector("label span:last-child")) }
            if (!t.dataset.vu) { t.dataset.vu = "1"; majCompte(t, t.parentNode.querySelector("label span:last-child")) }
        })
    }

    // Black's Up : le joueur fait deviner sur son propre téléphone
    let buTour = null   // { etape, k, fini }
    function tourBlacksUp(f, j, p) {
        if (!buTour || buTour.etape !== p.etape) buTour = { etape: p.etape, k: 0, fini: false }
        const box = el("div", "sl-bu-tour")
        const haut = el("div", "sl-bu-haut")
        const ch = chrono(p.fin); ch.classList.add("sl-bu-chrono")
        haut.appendChild(ch)
        const compte = el("p", "sl-bu-compte", "")
        haut.appendChild(compte)
        box.appendChild(haut)
        const carte = el("div", "sl-bu-carte")
        carte.appendChild(el("p", "sl-etiquette", "Fais deviner"))
        const mot = el("p", "sl-bu-mot", "")
        carte.appendChild(mot)
        box.appendChild(carte)
        const combo = el("p", "combo", "")
        box.appendChild(combo)
        const ligne = el("div", "actions-tour")
        const err = el("button", "btn btn-erreur btn-grand", "Erreur"); err.type = "button"
        const ok = el("button", "btn btn-or btn-grand", "Trouvé"); ok.type = "button"
        ligne.appendChild(err); ligne.appendChild(ok)
        box.appendChild(ligne)
        let efface = null
        function envoyerEtat(fin) { envoyer("bu", { etape: buTour.etape, n: buTour.k, fin: fin || null }).catch(function () { setTimeout(function () { envoyerEtat(fin) }, 600) }) }
        function maj(anime) {
            const n = buTour.k
            compte.textContent = n + (n > 1 ? " mots trouvés" : " mot trouvé")
            combo.textContent = nomCombo(n); combo.className = "combo niveau-" + Math.min(n, 8) + (anime && n ? " eclate" : "")
            clearTimeout(efface); carte.classList.remove("efface")
            if (buTour.fini) { mot.textContent = buTour.k >= p.mots.length ? "Chapeau vide !" : "Tour terminé"; err.disabled = ok.disabled = true; return }
            const m = p.mots[buTour.k] || ""
            mot.textContent = m
            mot.classList.toggle("long", m.length > 18)
            // Manche 3 (Mimez) : le mot s'efface après 2 s, garder le doigt pour le revoir
            if (p.manche === 2) efface = setTimeout(function () { carte.classList.add("efface") }, 2000)
        }
        carte.addEventListener("pointerdown", function () { carte.classList.add("revoir") })
        ;["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { carte.addEventListener(t, function () { carte.classList.remove("revoir") }) })
        ok.addEventListener("click", function () {
            if (buTour.fini) return
            buTour.k++
            if (typeof Sons !== "undefined" && Sons.combo && !Sons.estMuet()) Sons.combo(buTour.k); else son("trouve")
            if (buTour.k >= p.mots.length) { buTour.fini = true; envoyerEtat("tous") } else envoyerEtat(null)
            maj(true)
        })
        err.addEventListener("click", function () {
            if (buTour.fini) return
            if (!err.classList.contains("confirmer")) { err.classList.add("confirmer"); err.textContent = "Sûr ? Fin du tour"; setTimeout(function () { err.classList.remove("confirmer"); err.textContent = "Erreur" }, 2500); return }
            buTour.fini = true; son("erreur"); envoyerEtat("erreur"); maj(false)
        })
        // Fin du temps : on envoie le compte final
        const veille = setInterval(function () {
            if (!document.body.contains(box)) { clearInterval(veille); return }
            if (!buTour.fini && p.fin && maintenantServeur() >= p.fin) { buTour.fini = true; envoyerEtat("temps"); maj(false); clearInterval(veille) }
        }, 200)
        maj(false)
        f.appendChild(box)
    }

    // ---------- Les 9 ----------
    const voulusNeuf = {}   // validations de l'arbitre en attente de confirmation de l'hôte
    function roleNeuf(j) {
        if (j.equipeActive && (j.equipeActive.noms || []).some(estMoi)) return "joue"
        if (j.equipeArbitre && (j.equipeArbitre.noms || []).some(estMoi)) return "arbitre"
        return "regarde"
    }
    function ligneNeuf(texte, pts, classe) {
        const d = el("div", "nf-ligne " + (classe || ""))
        d.appendChild(el("span", "nf-ligne-texte", texte))
        d.appendChild(el("span", "nf-ligne-points", pts))
        return d
    }
    RENDUS["neuf"] = function (f, j, p) {
        const ea = j.equipeActive, ar = j.equipeArbitre
        const role = roleNeuf(j)
        if ((j.phase === "tour" || j.phase === "jeu") && j.question) {
            const c = el("div", "nf-carte-question")
            c.appendChild(el("p", "sl-etiquette", "Round " + j.round + " · " + (ea ? ea.signe + " " + ea.nom : "") + " répond"))
            c.appendChild(el("p", "nf-theme", j.question.t))
            c.appendChild(el("p", "nf-q", j.question.q))
            c.appendChild(el("p", "sl-detail", "Arbitre : " + (ar ? ar.signe + " " + ar.nom : "")))
            if (j.joker) { const k = (j.jokers || []).filter(function (x) { return x.id === j.joker })[0]; if (k) c.appendChild(el("p", "nf-joker-actif", "Joker : " + k.nom)) }
            f.appendChild(c)
        }
        if (j.phase === "tour") {
            if (role === "joue") {
                if (!j.passe) {
                    const zj = el("div", "nf-jokers")
                    ;(j.jokers || []).forEach(function (k) {
                        const choisi = j.joker === k.id
                        const b = el("button", "nf-joker" + (k.dispo ? "" : " utilise") + (choisi ? " arme" : ""), "")
                        b.type = "button"; b.disabled = !k.dispo
                        b.appendChild(el("b", "", k.nom)); b.appendChild(el("small", "", choisi ? "Choisi" : (k.dispo ? k.aide : "Déjà utilisé")))
                        b.addEventListener("click", function () { b.disabled = true; son("clic"); envoyer("action", { action: "joker:" + k.id, etape: j.etape }).catch(function () { b.disabled = false }) })
                        zj.appendChild(b)
                    })
                    f.appendChild(el("p", "sl-etiquette", "Un joker pour cette question ? (un seul, facultatif)"))
                    f.appendChild(zj)
                } else f.appendChild(el("p", "sl-detail", "Question changée : plus de joker pour celle-ci."))
                boutonsAction(f, j, [{ texte: "C'est parti !", action: "go" }], "Prêts à répondre ?")
            } else if (role === "arbitre" && p && p.reponses) {
                f.appendChild(el("p", "sl-etiquette", "Vous arbitrez · ne montrez pas l'écran !"))
                const l = el("div", "nf-liste")
                p.reponses.forEach(function (r) { l.appendChild(ligneNeuf(r.texte, "+" + r.points, "")) })
                ;(p.bombes || []).forEach(function (t) { l.appendChild(ligneNeuf("💣 " + t, "−5", "bombe")) })
                f.appendChild(l)
                f.appendChild(el("p", "sl-detail", "Quand ils lancent : lisez la question à voix haute, puis touchez chaque réponse dite."))
            } else f.appendChild(el("p", "sl-detail", (ea ? ea.nom : "L'équipe") + " choisit son joker…"))
        }
        if (j.phase === "jeu" && j.question) {
            const box = el("div", "nf-tel")
            const haut = el("div", "sl-bu-haut")
            const info = el("p", "nf-info", ""); info.id = "nf-tel-info"
            const ch = chrono(j.finServeur || 0); ch.classList.add("sl-bu-chrono"); ch.id = "nf-tel-chrono"
            haut.appendChild(info); haut.appendChild(ch)
            box.appendChild(haut)
            const l = el("div", "nf-liste"); l.id = "nf-tel-grille"
            if (role === "arbitre" && p && p.reponses) {
                const ajouter = function (texte, pts, cle, estBombe) {
                    const b = el("button", "nf-ligne" + (estBombe ? " bombe" : ""), ""); b.type = "button"; b.dataset.cle = cle
                    b.appendChild(el("span", "nf-ligne-texte", (estBombe ? "💣 " : "") + texte))
                    b.appendChild(el("span", "nf-ligne-points", pts))
                    b.addEventListener("click", function () {
                        const k = j.etape + "|" + cle
                        const veut = !b.classList.contains("ok")
                        voulusNeuf[k] = veut
                        b.classList.toggle("ok", veut)
                        if (veut) { if (estBombe) son("erreur"); else son("trouve") } else son("clic")
                        envoyer("action", { action: cle + ":" + (veut ? 1 : 0), etape: j.etape }).catch(function () { delete voulusNeuf[k] })
                    })
                    l.appendChild(b)
                }
                p.reponses.forEach(function (r, i) { ajouter(r.texte, "+" + r.points, "valider:" + i, false) })
                ;(p.bombes || []).forEach(function (t, i) { ajouter(t, "−5", "bombe:" + i, true) })
                box.appendChild(el("p", "sl-etiquette", "Vous arbitrez : touchez chaque réponse dite"))
                box.appendChild(l)
                const st = el("button", "btn btn-contour", "Terminer le tour"); st.type = "button"; st.id = "nf-tel-stop"
                st.addEventListener("click", function () {
                    if (!st.classList.contains("confirmer")) { st.classList.add("confirmer"); st.textContent = "Sûr ? Toucher encore"; setTimeout(function () { if (!st.disabled) { st.classList.remove("confirmer"); st.textContent = "Terminer le tour" } }, 3000); return }
                    st.disabled = true; st.textContent = "Envoyé…"
                    envoyer("action", { action: "stop", etape: j.etape }).catch(function () { st.disabled = false })
                })
                box.appendChild(st)
            } else {
                box.appendChild(el("p", "sl-etiquette", role === "joue" ? "À vous : répondez à voix haute !" : "Les réponses validées"))
                box.appendChild(l)
            }
            f.appendChild(box)
            setTimeout(function () { majNeuf(vue.public && vue.public.jeu && vue.public.jeu.id === "neuf" ? vue.public.jeu : j) }, 0)
        }
        if (j.phase === "resultat" && j.resultat) {
            const c = carteInfo(ea ? ea.nom : "", j.resultat.titre, (j.resultat.total > 0 ? "+" : (j.resultat.total < 0 ? "−" : "")) + Math.abs(j.resultat.total) + (Math.abs(j.resultat.total) > 1 ? " points" : " point"))
            if (j.resultat.detail) c.appendChild(el("p", "sl-detail", j.resultat.detail))
            f.appendChild(c)
            if (j.question) f.appendChild(el("p", "nf-q petit", j.question.q))
            const l = el("div", "nf-liste")
            if (role === "arbitre") {
                // L'arbitre peut encore corriger : valider un oubli ou annuler une erreur
                const corr = function (texte, pts, ok, type, i) {
                    const b = el("button", "nf-ligne corrigeable" + (type === "bombe" ? " bombe" : "") + (ok ? " ok" : " manque"), ""); b.type = "button"
                    b.appendChild(el("span", "nf-ligne-texte", texte))
                    b.appendChild(el("span", "nf-ligne-points", pts))
                    b.addEventListener("click", function () {
                        b.classList.toggle("ok"); b.classList.toggle("manque")
                        son("clic")
                        envoyer("action", { action: "corriger:" + type + ":" + i, etape: j.etape }).catch(function () { derniereCle = ""; rendre() })
                    })
                    l.appendChild(b)
                }
                ;(j.resultat.reponses || []).forEach(function (r, i) { corr(r.texte, "+" + r.points, r.ok, "reponse", i) })
                ;(j.resultat.bombes || []).forEach(function (x, i) { corr("💣 " + x.texte, "−5", x.ok, "bombe", i) })
                f.appendChild(el("p", "sl-etiquette", "Une erreur ? Touchez une réponse pour la corriger"))
            } else {
                ;(j.resultat.reponses || []).forEach(function (r) { l.appendChild(ligneNeuf(r.texte, "+" + r.points, r.ok ? "ok" : "manque")) })
                ;(j.resultat.bombes || []).forEach(function (b) { l.appendChild(ligneNeuf("💣 " + b.texte, "−5", "bombe " + (b.ok ? "ok" : "manque"))) })
            }
            f.appendChild(l)
        }
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, j.phase === "fin" ? "Score final" : "Les scores"))
    }
    function majNeuf(j) {
        const l = document.getElementById("nf-tel-grille")
        if (!l || j.phase !== "jeu") return
        const info = document.getElementById("nf-tel-info")
        if (info) info.textContent = j.nb + " / " + (j.question ? j.question.nb : 9) + " trouvées" + (j.nbBombes ? " · " + j.nbBombes + " 💣" : "") + " · " + (j.total > 0 ? "+" : (j.total < 0 ? "−" : "")) + Math.abs(j.total) + " pts"
        const ch = document.getElementById("nf-tel-chrono")
        if (ch && j.finServeur && ch.dataset.fin !== String(j.finServeur)) ch.dataset.fin = j.finServeur
        const valides = {}
        ;(j.trouvees || []).forEach(function (x) { valides["valider:" + x.i] = true })
        ;(j.bombesDites || []).forEach(function (x) { valides["bombe:" + x.i] = true })
        if (l.querySelector("button")) {
            // L'arbitre : on garde son choix tant que l'hôte ne l'a pas confirmé
            Array.from(l.children).forEach(function (b) {
                const k = j.etape + "|" + b.dataset.cle
                const serveur = !!valides[b.dataset.cle]
                if (voulusNeuf[k] !== undefined && voulusNeuf[k] === serveur) delete voulusNeuf[k]
                b.classList.toggle("ok", voulusNeuf[k] !== undefined ? voulusNeuf[k] : serveur)
                b.disabled = !!j.fini
            })
            const st = document.getElementById("nf-tel-stop")
            if (st && j.fini) st.disabled = true
            return
        }
        // Les autres : la liste de ce qui a été trouvé
        l.textContent = ""
        ;(j.trouvees || []).forEach(function (x) { l.appendChild(ligneNeuf(x.texte, "+" + x.points, "ok")) })
        ;(j.bombesDites || []).forEach(function (x) { l.appendChild(ligneNeuf("💣 " + x.texte, "−5", "bombe ok")) })
        if (!l.children.length) l.appendChild(el("p", "info-bas", "Rien encore… les réponses validées apparaîtront ici."))
    }

    // ---------- Les Z'amours ----------
    const envoisZA = {}
    const miseZA = {}
    function monDuoZA(j) { return (j.duos || []).findIndex(function (d) { return d.noms.some(estMoi) }) }
    function texteZA(j, i) {
        const q = j.q
        if (q.tous) return q.tous
        const cible = j.cibles[i]
        if (estMoi(cible)) return q.moi
        return (q.lui || q.moi).replace("{nom}", cible)
    }
    function consigneZA(j, i) {
        const q = j.q
        if (q.type === "pancarte") return "Lève la même pancarte que " + autreZA(j, i) + " !"
        if (q.tous) return "Question sur votre duo : donnez la même réponse que " + autreZA(j, i) + " !"
        if (estMoi(j.cibles[i])) return "C'est sur toi : réponds sincèrement, " + autreZA(j, i) + " doit deviner."
        return "Devine la réponse de " + j.cibles[i] + "."
    }
    function autreZA(j, i) { return j.duos[i].noms.filter(function (n) { return !estMoi(n) })[0] }
    // La question telle qu'on la lit à la révélation (à la 3e personne)
    function texteRevZA(j, r) {
        const q = j.q
        if (q.tous) return q.tous
        const t = (q.lui || q.moi).replace("{nom}", r.cible)
        return t.charAt(0).toUpperCase() + t.slice(1)
    }
    function envoyerZA(type, j, donnees, cle) {
        envoisZA[cle] = true
        son("clic")
        donnees.etape = j.etape
        envoyer(type, donnees).catch(function () { delete envoisZA[cle]; derniereCle = ""; rendre() })
        derniereCle = ""
        rendre()
    }
    // ---------- Forum secret ----------
    let brouillonFS = ""
    const envoisFS = {}
    let reponseFS = null
    function repondreTel(m) {
        reponseFS = m
        const barre = document.getElementById("fs-tel-reponse")
        if (barre) window.ForumUI.majBarreReponse(barre, m, function () { reponseFS = null; window.ForumUI.majBarreReponse(barre, null) })
        const c = document.getElementById("fs-tel-champ"); if (c) c.focus()
    }
    function filForumTel(ul, msgs) { if (window.ForumUI) window.ForumUI.rendreFil(ul, msgs, repondreTel) }
    function majForumTel(j) {
        const ul = document.getElementById("fs-tel-fil")
        if (ul) filForumTel(ul, j.messages || [])
        const st = document.getElementById("fs-tel-statut")
        if (st && j.phase === "ecriture") st.textContent = j.tousOntEcrit ? "Tout le monde a écrit ✓" : "Tout le monde n'a pas encore écrit"
    }
    RENDUS["forum"] = function (f, j) {
        const p = vue.prive || {}
        if (j.phase === "ecriture") {
            const c = el("div", "fs-panneau")
            c.appendChild(el("p", "etiquette", "Tournée des secrets"))
            const st = el("p", "sl-detail", j.tousOntEcrit ? "Tout le monde a écrit ✓" : "Tout le monde n'a pas encore écrit"); st.id = "fs-tel-statut"
            c.appendChild(st)
            // Autant de secrets qu'on veut : la zone reste là après chaque envoi
            const deja = envoisFS[j.etape] || (p.ecrit ? 1 : 0)
            const info = el("p", "consigne", deja ? "Ton secret est dans la pile 🤐 Tu peux en ajouter d'autres." : "Écris un secret. Il sera peut-être tiré au sort… mais personne ne saura qu'il est à toi. Tu peux en écrire plusieurs.")
            info.id = "fs-tel-info"
            c.appendChild(info)
            const z = el("textarea", "saisie fs-zone"); z.maxLength = 280; z.rows = 3; z.placeholder = deja ? "Un autre secret ?" : "Ton secret…"; z.setAttribute("aria-label", "Ton secret")
            z.id = "fs-tel-secret"
            const b = el("button", "btn btn-or", deja ? "Ajouter ce secret" : "Envoyer mon secret"); b.type = "button"
            b.addEventListener("click", function () {
                const t = z.value.trim()
                if (!t) { z.focus(); return }
                z.value = ""
                son("clic")
                envoyer("fs-secret", { etape: j.etape, texte: t }).then(function () {
                    envoisFS[j.etape] = (envoisFS[j.etape] || 0) + 1
                    info.textContent = "Envoyé ✓ (" + envoisFS[j.etape] + (envoisFS[j.etape] > 1 ? " secrets" : " secret") + " dans la pile). Tu peux en ajouter d'autres."
                    z.placeholder = "Un autre secret ?"; b.textContent = "Ajouter ce secret"
                }).catch(function () { z.value = t })
            })
            c.appendChild(z); c.appendChild(b)
            f.appendChild(c)
        }
        if (j.phase === "revele" && j.secret) {
            const c = el("div", "fs-panneau")
            c.appendChild(el("p", "etiquette", "Le secret tiré au sort"))
            c.appendChild(el("p", "fs-secret", "« " + j.secret + " »"))
            c.appendChild(el("p", "sl-detail", "À qui est-il ? Discutez-en ci-dessous… sans vous trahir 😏"))
            f.appendChild(c)
        }
        const ul = el("ul", "fs-fil"); ul.id = "fs-tel-fil"; ul.setAttribute("aria-label", "Messages anonymes")
        f.appendChild(ul)
        filForumTel(ul, j.messages || [])
        setTimeout(function () { ul.scrollTop = ul.scrollHeight }, 0)
        const barre = el("div", "fs-reponse"); barre.id = "fs-tel-reponse"; barre.hidden = true
        f.appendChild(barre)
        if (reponseFS && window.ForumUI) window.ForumUI.majBarreReponse(barre, reponseFS, function () { reponseFS = null; window.ForumUI.majBarreReponse(barre, null) })
        const ligne = el("div", "fs-ecrire")
        const champ = el("input", "saisie"); champ.type = "text"; champ.id = "fs-tel-champ"; champ.maxLength = 280; champ.autocomplete = "off"
        champ.placeholder = "Écrire anonymement…"; champ.setAttribute("enterkeyhint", "send"); champ.setAttribute("aria-label", "Écrire un message anonyme")
        champ.value = brouillonFS
        champ.addEventListener("input", function () { brouillonFS = champ.value })
        const b = el("button", "btn btn-or", "Envoyer"); b.type = "button"
        const go = function () {
            const t = champ.value.trim()
            if (!t) return
            champ.value = ""; brouillonFS = ""
            const r = reponseFS
            reponseFS = null
            if (window.ForumUI) window.ForumUI.majBarreReponse(barre, null)
            envoyer("fs-msg", { texte: t, rep: r ? r.id : 0 }).catch(function () { champ.value = t; brouillonFS = t; reponseFS = r })
            champ.focus()
        }
        b.addEventListener("click", go)
        champ.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go() } })
        ligne.appendChild(champ); ligne.appendChild(b)
        f.appendChild(ligne)
        f.appendChild(el("p", "sl-detail sl-centre", "Personne ne voit qui écrit quoi. Rien n'est enregistré."))
    }
    // ---------- 100 personnes ont dit ----------
    const envoisSD = {}
    function envoyerSD(j, a, extra) {
        const k = j.etape + "|" + a
        if (envoisSD[k]) return
        envoisSD[k] = true
        son("clic")
        envoyer("sd", Object.assign({ a: a, etape: j.etape }, extra || {})).catch(function () { delete envoisSD[k]; derniereCle = ""; rendre() })
        derniereCle = ""; rendre()
    }
    function tableauSD(liste) {
        const ol = el("ol", "sd-tableau petit")
        ;(liste || []).forEach(function (r, i) {
            const li = el("li", "sd-case" + (r ? (r.trouve === false ? " devoile" : " revele") : ""))
            li.appendChild(el("span", "sd-case-rang", String(i + 1)))
            li.appendChild(el("span", "sd-case-texte", r ? r.texte : ""))
            li.appendChild(el("span", "sd-case-points", r ? String(r.points) : ""))
            ol.appendChild(li)
        })
        return ol
    }
    function saisieSD(f, j, a, libelle, extra) {
        if (envoisSD[j.etape + "|" + a]) { f.appendChild(carteInfo("", "Réponse envoyée…", null)); return }
        const z = el("div", "sd-saisie"); z.id = "sd-tel-saisie"
        z.appendChild(el("p", "sd-saisie-libelle", libelle))
        const ligne = el("div", "sd-saisie-ligne")
        const champ = el("input", "saisie"); champ.type = "text"; champ.maxLength = 60; champ.autocomplete = "off"; champ.placeholder = "Tape la réponse"; champ.setAttribute("enterkeyhint", "send"); champ.setAttribute("aria-label", "Réponse")
        const b = el("button", "btn btn-or", "Valider"); b.type = "button"
        const go = function () { const t = champ.value.trim(); if (!t) { champ.focus(); return } envoyerSD(j, a, Object.assign({ texte: t }, extra || {})) }
        b.addEventListener("click", go)
        champ.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); go() } })
        ligne.appendChild(champ); ligne.appendChild(b)
        z.appendChild(ligne)
        f.appendChild(z)
        setTimeout(function () { try { champ.focus({ preventScroll: true }) } catch (e) { } }, 80)
    }
    RENDUS["sondage"] = function (f, j) {
        const monE = (j.equipes || []).findIndex(function (e) { return (e.noms || []).some(estMoi) })
        const nomE = function (e) { const q = j.equipes[e]; return q ? q.signe + " " + q.nom : "" }
        if (j.phase === "preparation") return
        if (j.manche && j.phase !== "finale" && j.phase !== "fin") f.appendChild(el("p", "sl-etiquette", "Manche " + j.manche.num + " / " + j.manche.total + (j.manche.multi > 1 ? " · points ×" + j.manche.multi : "")))
        if (j.question && j.phase !== "manche") {
            const c = el("div", "sd-carte-q")
            c.appendChild(el("p", "sd-cent", "On a demandé à 100 personnes :"))
            c.appendChild(el("p", "sd-q", j.question))
            f.appendChild(c)
        }
        if (j.phase === "manche") {
            f.appendChild(carteInfo("Face-à-face", j.duel.joueurs.join(" contre "), j.duel.joueurs.some(estMoi) ? "C'est toi ! Prépare ton doigt : le premier qui buzze répond." : "La question arrive…"))
        }
        if (j.phase === "duel") {
            const d = j.duel
            const moiDuel = d.joueurs.findIndex(estMoi)
            if (d.buzz === -1) {
                if (moiDuel >= 0) {
                    if (envoisSD[j.etape + "|buzz"]) f.appendChild(carteInfo("", "Buzz envoyé…", null))
                    else {
                        const b = el("button", "sd-buzz-btn grand " + (j.equipes[moiDuel] ? j.equipes[moiDuel].couleur : ""), ""); b.type = "button"
                        b.appendChild(el("span", "sd-buzz-mot", "BUZZ"))
                        b.addEventListener("pointerdown", function (ev) { ev.preventDefault(); if (typeof Sons !== "undefined" && Sons.buzzer) Sons.buzzer(); envoyerSD(j, "buzz") })
                        f.appendChild(b)
                    }
                } else f.appendChild(carteInfo("Face-à-face", d.joueurs.join(" contre "), "Le premier qui buzze répond."))
            } else {
                ;(d.essais || []).forEach(function (x) { f.appendChild(el("p", "sd-retour " + (x.idx >= 0 ? "ok" : "non"), x.nom + " : « " + x.texte + " » " + (x.idx >= 0 ? "✓ n°" + (x.idx + 1) : "✕"))) })
                const parle = d.joueurs[d.tour]
                if (estMoi(parle)) saisieSD(f, j, "rep", "À toi de répondre !")
                else f.appendChild(carteInfo("", parle + " répond…", null))
            }
        }
        if (j.phase === "choix") {
            if (monE === j.main) {
                f.appendChild(carteInfo("Vous avez la main", "On joue ou on passe ?", "Si vous passez, l'autre équipe joue et vous pourrez voler la banque."))
                const r = el("div", "pile")
                const b1 = el("button", "btn btn-or", "On joue"); b1.type = "button"; b1.addEventListener("click", function () { envoyerSD(j, "choix", { v: "jouer" }) })
                const b2 = el("button", "btn btn-contour", "On passe"); b2.type = "button"; b2.addEventListener("click", function () { envoyerSD(j, "choix", { v: "passer" }) })
                if (envoisSD[j.etape + "|choix"]) r.appendChild(el("p", "sl-detail", "Choix envoyé…")); else { r.appendChild(b1); r.appendChild(b2) }
                f.appendChild(r)
            } else f.appendChild(carteInfo("", nomE(j.main) + " a la main", "Ils choisissent de jouer ou de passer…"))
        }
        if (j.phase === "plateau" || j.phase === "vol") {
            const vol = j.phase === "vol"
            const eq = vol ? 1 - j.main : j.main
            const x = el("p", "sd-erreurs")
            for (let i = 0; i < 3; i++) x.appendChild(el("span", "sd-croix" + (i < j.erreurs ? " pleine" : ""), "✕"))
            const barre = el("div", "sd-barre")
            barre.appendChild(el("p", "etiquette", (vol ? "Vol : " : "") + nomE(eq)))
            barre.appendChild(x)
            f.appendChild(barre)
        }
        if (j.tableau && j.phase !== "manche") f.appendChild(tableauSD(j.tableau))
        if (j.phase === "plateau" || j.phase === "vol") {
            const vol = j.phase === "vol"
            const eq = vol ? 1 - j.main : j.main
            f.appendChild(el("p", "sd-banque-ligne", "Banque : " + j.banque + (j.manche.multi > 1 ? " × " + j.manche.multi : "")))
            if (j.retour) f.appendChild(el("p", "sd-retour " + j.retour.type, j.retour.texte))
            if (monE === eq) saisieSD(f, j, "rep", vol ? "Vol ! Concertez-vous : une seule réponse" : (estMoi(j.parole) ? "À toi de répondre !" : "À " + j.parole + " de répondre (tu peux aider)"))
            else f.appendChild(carteInfo("", vol ? nomE(eq) + " tente le vol…" : nomE(eq) + " répond", vol ? null : "À " + j.parole + " de répondre."))
        }
        if (j.phase === "resultat" && j.resultat) {
            const r = j.resultat
            const c = carteInfo(nomE(r.equipe), r.titre, "+" + r.gain + " points")
            c.appendChild(el("p", "sl-detail", r.detail))
            f.appendChild(c)
            // Réponses refusées : l'équipe adverse peut les valider (le tableau est maintenant visible)
            if (j.refus && j.refus.length) {
                const box = el("div", "sd-refus-bloc")
                box.appendChild(el("p", "etiquette", "Réponses refusées"))
                const ul = el("ul", "sd-refus-liste")
                j.refus.forEach(function (x, k) {
                    const li = el("li", "sd-refus" + (x.corrige >= 0 ? " corrige" : ""))
                    const rep = x.corrige >= 0 ? (j.tableau[x.corrige] || {}) : null
                    li.appendChild(el("p", "sd-refus-texte", nomE(x.equipe).split(" ")[0] + " « " + x.texte + " » " + (rep ? "→ " + rep.texte + " ✓" : "✕")))
                    if (monE === 1 - x.equipe) {
                        if (x.corrige >= 0) {
                            const b = el("button", "sd-refus-btn", "Annuler"); b.type = "button"
                            b.addEventListener("click", function () { envoyerSD(j, "corriger", { k: k, i: -1 }) })
                            li.appendChild(b)
                        } else if ((j.reponsesRestantes || []).length) {
                            const ch = el("div", "sd-refus-choix")
                            ch.appendChild(el("p", "sd-refus-aide", "C'était au tableau ? Touchez la bonne réponse :"))
                            j.reponsesRestantes.forEach(function (o) {
                                const b = el("button", "sig-puce", o.texte + " (" + o.points + ")"); b.type = "button"
                                b.addEventListener("click", function () { envoyerSD(j, "corriger", { k: k, i: o.i }) })
                                ch.appendChild(b)
                            })
                            li.appendChild(ch)
                        }
                    }
                    ul.appendChild(li)
                })
                box.appendChild(ul)
                f.appendChild(box)
            }
        }
        if (j.phase === "finale" && j.finale) {
            const fi = j.finale
            const moiFin = estMoi(fi.joueur)
            f.appendChild(carteInfo("La finale · " + nomE(fi.equipe), fi.joueur + (fi.passage ? " (2e passage)" : ""), "Total : " + fi.total + " / " + fi.objectif))
            if (!fi.enCours && !fi.bilan) {
                if (moiFin) {
                    f.appendChild(el("p", "consigne", fi.passage ? "Mêmes questions, 25 secondes. Si ta réponse est déjà prise : « Déjà dit ! »" : "5 questions, 20 secondes. « Passer » si tu sèches."))
                    const b = el("button", "btn btn-or btn-grand", "Lancer le chrono"); b.type = "button"
                    b.addEventListener("click", function () { envoyerSD(j, "go") })
                    if (!envoisSD[j.etape + "|go"]) f.appendChild(b)
                } else f.appendChild(carteInfo("", fi.joueur + " se prépare…", fi.passage ? "Chut ! Ne lui souffle pas les réponses." : null))
            }
            if (fi.enCours) {
                f.appendChild(chrono(fi.finServeur || 0, ""))
                const pts = el("div", "sd-points")
                ;(fi.faites || []).forEach(function (v, i) { pts.appendChild(el("span", "sd-point" + (i === fi.qi ? " actuel" : "") + (v > 0 ? " ok" : (v < 0 ? " rate" : "")))) })
                f.appendChild(pts)
                const c = el("div", "sd-carte-q"); c.appendChild(el("p", "sd-q", (fi.qi + 1) + "/5 · " + fi.question)); f.appendChild(c)
                if (moiFin) {
                    if (fi.retour) f.appendChild(el("p", "sd-retour neutre", fi.retour))
                    saisieSD(f, j, "rep", "Vite !")
                    const p = el("button", "btn btn-contour", "Passer"); p.type = "button"
                    p.addEventListener("click", function () { envoyerSD(j, "passer") })
                    if (!envoisSD[j.etape + "|passer"] && !envoisSD[j.etape + "|rep"]) f.appendChild(p)
                } else f.appendChild(carteInfo("", fi.joueur + " répond…", null))
            }
            if (fi.bilan && fi.liste) {
                const ul = el("ul", "sd-fin-liste")
                fi.liste.forEach(function (x) {
                    const li = el("li", "")
                    li.appendChild(el("p", "sd-fin-ligne-q", x.q))
                    x.r.forEach(function (r) { li.appendChild(el("p", "sd-fin-ligne-r" + (r && r.ok ? " ok" : ""), (r && r.texte ? r.texte : "—") + "  ·  " + (r ? r.points : 0))) })
                    ul.appendChild(li)
                })
                f.appendChild(ul)
            }
        }
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, j.phase === "fin" ? "Score final" : "Les scores"))
    }
    RENDUS["zamours"] = function (f, j) {
        const i = monDuoZA(j)
        const d = i >= 0 ? j.duos[i] : null
        if (d && j.seul && j.phase === "manche" && j.manche.num === 1) f.appendChild(carteInfo("Test de compatibilité", "Rien que vous deux", "Votre score final sera sur 100."))
        if ((j.jures || []).some(estMoi)) f.appendChild(carteInfo("Tu es juré", "Tu votes pour les réponses libres", null))
        if (j.phase === "scores") f.appendChild(carteInfo("Fin de la manche " + (j.manche.num - 1), j.seul ? j.points + " point" + (j.points > 1 ? "s" : "") + " pour votre duo" : "Pause", "Prochaine manche : " + j.manche.nom))
        else if (j.manche && j.phase !== "fin" && j.phase !== "preparation") f.appendChild(el("p", "sl-etiquette", "Manche " + j.manche.num + " / " + j.manche.total + " · " + j.manche.nom + (j.phase === "manche" || j.phase === "scores" ? "" : " · question " + j.numero)))
        if (j.phase === "manche") f.appendChild(carteInfo(j.manche.nom, j.manche.regle, null))
        if (j.phase === "mise") {
            if (d) {
                const m = (j.mises || [])[i]
                if (m) f.appendChild(carteInfo("Finale", "Votre mise : " + m, "Vous êtes d'accord ! Attendez les autres duos."))
                else {
                    // Chacun propose ; la mise est validée quand les deux choisissent le même chiffre
                    const props = (j.propositions || [])[i] || [0, 0]
                    const k = d.noms.findIndex(estMoi)
                    const autre = d.noms[1 - k]
                    const voulu = miseZA[j.etape] || props[k]
                    const sienne = props[1 - k]
                    f.appendChild(carteInfo("Finale · Tout ou rien", "Combien misez-vous ?", "Mettez-vous d'accord avec " + autre + " : la mise est validée quand vous choisissez le même chiffre. Accord sur la question : vous gagnez la mise. Sinon, vous la perdez."))
                    const r = el("div", "za-mises")
                    ;[1, 2, 3].forEach(function (v) {
                        const b = el("button", "za-mise" + (voulu === v ? " choisie" : "") + (sienne === v ? " partenaire" : ""), String(v)); b.type = "button"
                        b.setAttribute("aria-pressed", voulu === v ? "true" : "false")
                        b.addEventListener("click", function () {
                            if (miseZA[j.etape] === v) return
                            miseZA[j.etape] = v
                            son("clic")
                            envoyer("za-mise", { v: v, etape: j.etape }).catch(function () { delete miseZA[j.etape] })
                            derniereCle = ""; rendre()
                        })
                        r.appendChild(b)
                    })
                    f.appendChild(r)
                    f.appendChild(el("p", "sl-detail sl-centre", sienne ? autre + " propose " + sienne + (voulu && voulu !== sienne ? " : pas d'accord !" : "") : autre + " n'a pas encore choisi…"))
                }
            } else f.appendChild(el("p", "sl-detail", "Les duos font leurs mises…"))
        }
        if (j.phase === "question" && j.q) {
            const repondu = (j.repondu || []).some(estMoi) || envoisZA[j.etape + "|rep"]
            if (!d) f.appendChild(carteInfo("Question", j.q.tous || (j.q.lui || "").replace("{nom}", "…"), "Les duos répondent en secret…"))
            else if (repondu) f.appendChild(carteInfo("Réponse envoyée ✓", "Pas un mot, pas un regard !", "On attend les autres…"))
            else {
                const c = el("div", "za-carte-q")
                c.appendChild(el("p", "za-q", texteZA(j, i)))
                c.appendChild(el("p", "sl-detail", consigneZA(j, i)))
                if (j.mises && j.mises[i]) c.appendChild(el("p", "sl-detail", "Votre mise : " + j.mises[i]))
                f.appendChild(c)
                const type = j.q.type
                const opts = type === "choix" ? j.q.o : (type === "pancarte" ? d.noms : (type === "echelle" ? ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"] : null))
                if (opts) {
                    const z = el("div", "za-options" + (type === "echelle" ? " echelle" : (type === "pancarte" ? " pancarte" : "")))
                    opts.forEach(function (o) {
                        const b = el("button", "za-option", o); b.type = "button"
                        b.addEventListener("click", function () { envoyerZA("za-rep", j, { v: o }, j.etape + "|rep") })
                        z.appendChild(b)
                    })
                    f.appendChild(z)
                } else {
                    const z = el("div", "za-libre")
                    const inp = el("input", "saisie", ""); inp.type = "text"; inp.maxLength = 60; inp.autocomplete = "off"; inp.placeholder = "Ta réponse"; inp.id = "za-tel-libre"
                    const ok = el("button", "btn btn-or", "Valider"); ok.type = "button"
                    ok.addEventListener("click", function () { if (inp.value.trim()) envoyerZA("za-rep", j, { v: inp.value.trim() }, j.etape + "|rep") })
                    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok.click() } })
                    z.appendChild(inp); z.appendChild(ok)
                    f.appendChild(z)
                }
            }
            f.appendChild(el("p", "sl-detail", (j.repondu || []).length + " réponse" + ((j.repondu || []).length > 1 ? "s" : "") + " reçue" + ((j.repondu || []).length > 1 ? "s" : "")))
        }
        if ((j.phase === "revelation" || j.phase === "vote") && j.rev) {
            const r = j.rev, dd = j.duos[r.duo]
            f.appendChild(el("p", "sl-etiquette", "Révélation · " + dd.signe + " " + r.noms.join(" & ")))
            if (j.q) { const cq = el("div", "za-carte-q"); cq.appendChild(el("p", "za-q petit", texteRevZA(j, r))); f.appendChild(cq) }
            const cartes = el("div", "za-pancartes")
            const parCible = j.q && !j.q.tous && j.q.type !== "pancarte"
            r.noms.forEach(function (n, k) {
                const c = el("div", "za-pancarte")
                c.appendChild(el("p", "za-pancarte-nom", n + (parCible ? (n === r.cible ? " · sa réponse" : " · devine") : "")))
                c.appendChild(el("p", "za-pancarte-rep", r.reponses[k] || "— pas de réponse —"))
                cartes.appendChild(c)
            })
            f.appendChild(cartes)
            if (r.vote && !r.resultat) {
                const peut = (r.vote.votants || []).some(estMoi) && !(r.vote.faits || []).some(function (x) { return estMoi(x) }) && !envoisZA[j.etape + "|vote"]
                if (peut) {
                    const l = el("div", "actions-tour")
                    const non = el("button", "btn btn-erreur btn-grand", "Pas du tout"); non.type = "button"
                    const oui = el("button", "btn btn-or btn-grand", "Ça matche"); oui.type = "button"
                    non.addEventListener("click", function () { envoyerZA("za-vote", j, { oui: false }, j.etape + "|vote") })
                    oui.addEventListener("click", function () { envoyerZA("za-vote", j, { oui: true }, j.etape + "|vote") })
                    l.appendChild(non); l.appendChild(oui)
                    f.appendChild(el("p", "sl-etiquette", "Ça matche ?"))
                    f.appendChild(l)
                } else f.appendChild(el("p", "sl-detail", "Vote en cours : " + (r.vote.faits || []).length + " / " + (r.vote.votants || []).length))
            }
            if (r.resultat) {
                const v = r.resultat
                f.appendChild(carteInfo(v.accord ? "Accord !" : "Raté", v.texte, (v.pts > 0 ? "+" + v.pts : (v.pts < 0 ? "−" + Math.abs(v.pts) : "0")) + (v.bonus ? " · Fusion ! +1" : "")))
            }
        }
        if (j.phase === "fin" && j.fin) f.appendChild(carteInfo("Fin de partie", j.fin.titre, j.fin.detail))
        if (j.scores && j.scores.length && (j.phase === "manche" || j.phase === "scores" || j.phase === "fin")) f.appendChild(scores(j.scores, j.phase === "fin" ? "Score final" : "Les scores"))
    }

    RENDUS["blacksup"] = function (f, j, p) {
        if (j.phase === "tour" && p && p.mots && estMoi(j.delegue)) { tourBlacksUp(f, j, p); return }
        if (j.phase === "intro" && j.joueur && estMoi(j.joueur)) boutonsAction(f, j, [{ texte: "C'est parti !", action: "go" }], "Tu fais deviner sur ton téléphone")
        if (j.phase === "preparation" && !(j.equipes || []).length) f.appendChild(carteInfo("", "Les équipes se forment…", null))
        if (j.manche && !j.fin) {
            const c = carteInfo("Manche " + j.numeroManche + " · " + j.manche, j.joueur ? j.joueur + " fait deviner" : "Au tour de " + j.equipe, j.equipe ? "Pour " + j.equipe + " · " + j.restants + " mots restants" : null)
            if (j.finServeur) c.appendChild(chrono(j.finServeur))
            // Combo en direct : le compteur de mots du tour grimpe sur tous les téléphones
            if (j.phase === "tour") {
                const n = j.trouvesTour || 0
                const k = el("div", "sl-combo niveau-" + Math.min(n, 8) + (n > dernierCombo ? " eclate" : ""))
                k.appendChild(el("span", "sl-combo-n", n))
                k.appendChild(el("span", "sl-combo-txt", n ? nomCombo(n) : "mot trouvé ce tour"))
                c.appendChild(k)
                dernierCombo = n
            } else dernierCombo = 0
            f.appendChild(c)
        }
        if (j.scores && j.scores.length) f.appendChild(scores(j.scores, j.fin ? "Score final" : "Les scores"))
        if (j.fin) f.appendChild(carteInfo("Fin de partie", j.fin, null))
    }

    RENDUS["qui-de-nous"] = function (f, j) {
        if (j.phase === "resultats" && j.resultats) {
            f.appendChild(carteInfo("Question " + j.numero, j.question, null))
            const ol = el("ol", "qdn-resultats")
            const max = j.resultats.length ? j.resultats[0].voix : 1
            j.resultats.forEach(function (r) {
                const li = el("li", r.voix === max ? "premier" : "")
                li.appendChild(av(r.nom, "avatar-petit"))
                li.appendChild(el("span", "qdn-res-nom", r.nom + (estMoi(r.nom) ? " (toi)" : "")))
                const b = el("span", "qdn-res-barre"); b.style.setProperty("--part", (r.voix / max * 100) + "%"); li.appendChild(b)
                li.appendChild(el("span", "qdn-res-voix", r.voix))
                ol.appendChild(li)
            })
            f.appendChild(ol)
            f.appendChild(el("p", "sl-detail", "Entracte · sans points"))
            return
        }
        const c = el("div", "qdn-carte sl-qdn")
        c.appendChild(el("p", "qdn-question", j.question || ""))
        f.appendChild(c)
        // Désigner quelqu'un en secret
        if (j.candidats && j.candidats.length) {
            const cle = "q" + j.numero
            const deja = (j.votants || []).some(estMoi) || votesQdn[cle]
            if (deja) f.appendChild(el("p", "sl-detail sl-centre", "Tu as désigné " + (votesQdn[cle] || "quelqu'un") + ". Résultats bientôt !"))
            else {
                const g = el("div", "so-grille-avatars")
                j.candidats.forEach(function (n) {
                    const b = el("button", "so-choix-avatar")
                    b.type = "button"
                    b.appendChild(av(n, "avatar-moyen"))
                    b.appendChild(el("span", "", estMoi(n) ? n + " (toi)" : n))
                    b.addEventListener("click", function () {
                        votesQdn[cle] = n
                        g.querySelectorAll("button").forEach(function (x) { x.disabled = true; x.setAttribute("aria-pressed", x === b ? "true" : "false") })
                        envoyer("qdn", { numero: j.numero, pour: n }).then(function () { son("clic") }).catch(function () { delete votesQdn[cle]; g.querySelectorAll("button").forEach(function (x) { x.disabled = false }) })
                    })
                    g.appendChild(b)
                })
                f.appendChild(el("p", "sl-etiquette sl-centre", "Désigne quelqu'un en secret"))
                f.appendChild(g)
            }
        }
        if (j.pointezServeur) {
            const d = el("p", "sl-pointez", "")
            d.dataset.pointez = j.pointezServeur
            f.appendChild(d)
            let tours = 0
            const maj = function () {
                const reste = +d.dataset.pointez - maintenantServeur()
                if (!d.isConnected && tours++ > 2) return
                if (reste > 0) { d.textContent = String(Math.ceil(reste / 900)); setTimeout(maj, 100) }
                else d.textContent = "Pointez !"
            }
            setTimeout(maj, 0)
        }
        f.appendChild(el("p", "sl-detail", "Entracte · sans points"))
    }

    // ---------- Navigation ----------
    function surAdresse() {
        if (location.hash === "#rejoindre") preparerRejoindre()
        document.documentElement.classList.toggle("vue-joueur", routeJoueur() || location.hash === "#rejoindre")
        Chat.afficherBouton((routeJoueur() && !!moi) || !!hote)
        if (routeJoueur()) {
            if (!moi) { location.replace("#rejoindre"); return }
            derniereCle = ""
            musique(false)
            boucleJoueur()
        } else {
            clearTimeout(minuteurJoueur)
            if (!(window.Soiree && Soiree.enCours())) document.documentElement.classList.toggle("mode-soiree", false)
        }
        majAccueilJoueur()
    }
    window.addEventListener("hashchange", surAdresse)

    // Lien partagé : blacksup.com/?salle=KZPT
    if (new URLSearchParams(location.search).get("salle") && location.hash !== "#salle") location.hash = "#rejoindre"
    surAdresse()
    if (hote) { boucleHote(); diffuser() }
    majPanneaux()
})()
