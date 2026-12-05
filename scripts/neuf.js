// =========================================================
// LES 9 — une question, 9 cases : des bonnes réponses… et des pièges.
// De 2 à 4 équipes, chacune son tour. Chaque bonne réponse remplit la cagnotte.
// Un piège : la cagnotte est perdue et le tour s'arrête. On peut s'arrêter
// avant pour garder ses points. Toutes les bonnes trouvées : +3 en bonus.
// Trois jokers par équipe et par partie : Indice, Bouclier, +20 s.
//
// En ligne : l'équipe qui joue touche les cases sur ses téléphones ;
// les autres suivent en direct sans pouvoir toucher (pas de sabotage).
// Les bonnes réponses ne quittent jamais le téléphone de l'hôte avant la fin du tour.
// =========================================================

;(function () {

    const CLE_NF = "blacksup-neuf"
    const BONUS_PARFAIT = 3
    const BONUS_TEMPS = 20
    const JOKERS = [
        { id: "indice", nom: "Indice", aide: "Montre un piège" },
        { id: "bouclier", nom: "Bouclier", aide: "Protège du prochain piège" },
        { id: "temps", nom: "+20 s", aide: "Du temps en plus" }
    ]

    let nf = null
    let enJeuNF = false
    const chronoNF = { fin: 0, finServeur: 0, actif: false, minuteur: null }
    let armeStop = false, minuteurStop = null

    // ---------- Préparation : les équipes ----------
    function nbEquipes() { const r = document.querySelector('input[name="nf-nb"]:checked'); return r ? parseInt(r.value, 10) : 2 }
    function nbQuestions() { const r = document.querySelector('input[name="nf-questions"]:checked'); return r ? parseInt(r.value, 10) : 3 }
    function duree() { const r = document.querySelector('input[name="nf-duree"]:checked'); return r ? parseInt(r.value, 10) : 60 }

    function joueursDe(e) { return Array.from(document.querySelectorAll("#nf-joueurs-" + e + " .puce-texte")).map(function (t) { return t.textContent }) }
    function tousLesJoueurs() { const t = []; for (let e = 0; e < 4; e++) if ($("nf-joueurs-" + e)) joueursDe(e).forEach(function (n) { t.push(n) }); return t }
    function aide(texte, alerte) { const a = $("nf-aide"); a.textContent = texte; a.classList.toggle("alerte", !!alerte) }

    function construireEquipes(n, garder) {
        const avant = []
        for (let e = 0; e < 4; e++) if ($("nf-joueurs-" + e)) avant.push({ nom: $("nf-nom-" + e).value, joueurs: joueursDe(e) })
        const zone = $("nf-equipes")
        zone.textContent = ""
        for (let e = 0; e < n; e++) {
            const bloc = document.createElement("div")
            bloc.className = "cm-equipe"
            bloc.innerHTML = '<div class="ligne-equipe"><span class="symbole-equipe symbole" aria-hidden="true"></span>' +
                '<input type="text" class="saisie cm-nom-equipe" maxlength="20" autocomplete="off"></div>' +
                '<div class="puces cm-puces"></div>' +
                '<div class="ajout-joueur"><input type="text" class="champ-joueur" maxlength="15" autocomplete="off" enterkeyhint="done" placeholder="Prénom d\'un joueur"></div>'
            const sym = bloc.querySelector(".symbole")
            sym.classList.add(SYMBOLES[e].couleur); sym.textContent = SYMBOLES[e].signe
            const nom = bloc.querySelector(".cm-nom-equipe")
            nom.id = "nf-nom-" + e
            nom.value = (garder && avant[e] && avant[e].nom) || "Équipe " + (e + 1)
            nom.setAttribute("aria-label", "Nom de l'équipe " + (e + 1))
            nom.addEventListener("change", sauver)
            bloc.querySelector(".puces").id = "nf-joueurs-" + e
            const champ = bloc.querySelector(".champ-joueur")
            champ.id = "nf-champ-" + e
            champ.setAttribute("aria-label", "Ajouter un joueur à l'équipe " + (e + 1))
            champ.addEventListener("keydown", function (ev) {
                if (ev.key !== "Enter") return
                ev.preventDefault()
                if (ajouterJoueur(e, champ.value, true)) { son("clic"); champ.value = ""; sauver() }
                champ.focus({ preventScroll: true })
            })
            zone.appendChild(bloc)
        }
        // Les joueurs des équipes supprimées rejoignent les équipes restantes
        if (garder) {
            const orphelins = []
            avant.forEach(function (q, e) { q.joueurs.forEach(function (j) { if (e < n) ajouterJoueur(e, j, false); else orphelins.push(j) }) })
            orphelins.forEach(function (j) { ajouterJoueur(plusPetite(n), j, false) })
        }
        majPrep()
    }
    function plusPetite(n) { let m = 0; for (let e = 1; e < n; e++) if (joueursDe(e).length < joueursDe(m).length) m = e; return m }

    function ajouterJoueur(e, nom, anime) {
        nom = String(nom || "").trim().slice(0, 15)
        if (!nom || !$("nf-joueurs-" + e)) return false
        if (tousLesJoueurs().some(function (n) { return n.toLowerCase() === nom.toLowerCase() })) { aide("« " + nom + " » joue déjà.", true); return false }
        const puce = document.createElement("span"); puce.className = "puce"
        const t = document.createElement("span"); t.className = "puce-texte"; t.textContent = nom
        const x = document.createElement("button"); x.type = "button"; x.className = "puce-retirer"; x.setAttribute("aria-label", "Retirer " + nom); x.innerHTML = iconeCroix(12)
        x.addEventListener("click", function () {
            son("clic")
            animer(puce, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.8)" }], { duration: 180, easing: "ease-in" }).then(function () { puce.remove(); majPrep(); sauver() })
        })
        puce.appendChild(t); puce.appendChild(x)
        $("nf-joueurs-" + e).appendChild(puce)
        if (anime) animer(puce, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" })
        majPrep()
        return true
    }

    function majPrep() {
        const n = nbEquipes()
        let vides = 0
        for (let e = 0; e < n; e++) if (!joueursDe(e).length) vides++
        $("nf-lancer").disabled = vides > 0
        if (vides) aide("Il faut au moins un joueur dans chaque équipe.", false)
        else aide(n + " équipes · " + nbQuestions() + " questions chacune.", false)
    }

    function sauver() {
        const n = nbEquipes(), noms = [], joueurs = []
        for (let e = 0; e < n; e++) { noms.push($("nf-nom-" + e).value); joueurs.push(joueursDe(e)) }
        memoire(CLE_NF, JSON.stringify({ nb: n, questions: nbQuestions(), duree: duree(), noms: noms, joueurs: joueurs }))
    }
    function cocher(nom, v) { const r = document.querySelector('input[name="' + nom + '"][value="' + v + '"]'); if (r) r.checked = true }
    function charger() {
        let r = null
        try { r = JSON.parse(memoire(CLE_NF) || "null") } catch (e) { r = null }
        if (r) { cocher("nf-nb", r.nb); cocher("nf-questions", r.questions); cocher("nf-duree", r.duree) }
        construireEquipes(nbEquipes(), false)
        if (r && Array.isArray(r.noms)) r.noms.forEach(function (x, e) { if ($("nf-nom-" + e) && x) $("nf-nom-" + e).value = String(x).slice(0, 20) })
        if (r && Array.isArray(r.joueurs)) r.joueurs.forEach(function (l, e) { (l || []).forEach(function (j) { ajouterJoueur(e, j, false) }) })
        majPrep()
    }
    document.querySelectorAll('input[name="nf-nb"]').forEach(function (r) { r.addEventListener("change", function () { construireEquipes(nbEquipes(), true); sauver() }) })
    document.querySelectorAll('input[name="nf-questions"], input[name="nf-duree"]').forEach(function (r) { r.addEventListener("change", function () { majPrep(); sauver() }) })

    // ---------- Lancement ----------
    function lancer() {
        const n = nbEquipes()
        const equipes = []
        for (let e = 0; e < n; e++) equipes.push({ nom: $("nf-nom-" + e).value.trim() || "Équipe " + (e + 1), joueurs: joueursDe(e) })
        if (equipes.some(function (q) { return !q.joueurs.length })) return
        sauver()
        const ordre = []
        const depart = Math.floor(Math.random() * n)
        for (let t = 0; t < nbQuestions(); t++) for (let e = 0; e < n; e++) ordre.push((depart + e) % n)
        nf = {
            partie: Date.now() % 1000000,
            equipes: equipes.map(function (q) { return { nom: q.nom, joueurs: q.joueurs, points: 0, parfaits: 0, pieges: 0, jokers: { indice: true, bouclier: true, temps: true } } }),
            ordre: ordre,
            position: 0,
            duree: duree(),
            pioche: melanger(NEUF_QUESTIONS.map(function (_, i) { return i }))
        }
        enJeuNF = true
        musique(false)
        if (window.garderEcranAllume) window.garderEcranAllume(true)
        preparerTour()
    }
    $("nf-lancer").addEventListener("click", lancer)
    $("nf-rejouer").addEventListener("click", function () { son("lancer"); lancer() })

    function equipeActive() { return nf.equipes[nf.ordre[nf.position]] }
    function remplirEquipe(el, e, avant) {
        el.textContent = ""
        if (avant) el.append(avant)
        const s = document.createElement("span"); s.className = "symbole " + SYMBOLES[e].couleur; s.textContent = SYMBOLES[e].signe; s.setAttribute("aria-hidden", "true")
        el.appendChild(s)
        el.append(" " + nf.equipes[e].nom)
    }
    // L'équipe qui joue a-t-elle quelqu'un sans téléphone ? (l'hôte, ou un joueur sans l'appli) : alors elle joue aussi ici
    function joueIci() {
        if (!(window.Salle && Salle.actif())) return true
        return equipeActive().joueurs.some(function (n) { return !estEnLigne(n) })
    }

    // ---------- Avant le tour ----------
    function preparerTour() {
        const e = nf.ordre[nf.position]
        const q = equipeActive()
        if (!nf.pioche.length) nf.pioche = melanger(NEUF_QUESTIONS.map(function (_, i) { return i }))
        const brute = NEUF_QUESTIONS[nf.pioche.pop()]
        nf.q = {
            t: brute.t, q: brute.q, nbBons: brute.b.length,
            cases: melanger(brute.b.map(function (x) { return { texte: x, bon: true } }).concat(brute.p.map(function (x) { return { texte: x, bon: false } })))
        }
        nf.etats = nf.q.cases.map(function () { return null })   // null | "bon" | "piege" | "grise" | "bouclier"
        nf.pot = 0
        nf.bouclier = false
        nf.fini = false
        nf.resultat = null
        $("nf-tour-numero").textContent = "Question " + (nf.position + 1) + " sur " + nf.ordre.length
        remplirEquipe($("nf-tour-nom"), e)
        $("nf-tour-joueurs").textContent = q.joueurs.join(" · ")
        const dispo = JOKERS.filter(function (j) { return q.jokers[j.id] }).map(function (j) { return j.nom })
        $("nf-tour-jokers").textContent = dispo.length ? "Jokers : " + dispo.join(" · ") : "Plus de jokers"
        const surTel = !joueIci()
        $("nf-go").textContent = surTel ? "Lancer à leur place" : "C'est parti"
        $("nf-go").classList.toggle("btn-or", !surTel); $("nf-go").classList.toggle("btn-contour", surTel)
        $("nf-tour-consigne").textContent = surTel ? "Ils jouent sur leurs téléphones : l'un d'eux lance quand l'équipe est prête." : "Toute l'équipe autour du téléphone. Les autres, pas de souffle !"
        rendreScores($("nf-tour-scores"))
        afficher("ecran-nf-tour")
    }

    // ---------- Le tour ----------
    $("nf-go").addEventListener("click", function () {
        if (!ecranActif("ecran-nf-tour")) return
        const e = nf.ordre[nf.position]
        remplirEquipe($("nf-jeu-equipe"), e)
        $("nf-theme").textContent = nf.q.t
        $("nf-q").textContent = nf.q.q
        construireGrille()
        majJeu()
        afficher("ecran-nf-jeu")
        lancerChrono(nf.duree * 1000)
        if (window.Salle && Salle.rapide) Salle.rapide(true)
    })

    function construireGrille() {
        const g = $("nf-grille")
        g.textContent = ""
        nf.q.cases.forEach(function (c, i) {
            const b = document.createElement("button")
            b.type = "button"
            b.className = "nf-case"
            b.dataset.son = "aucun"
            b.style.animationDelay = (i * 0.04) + "s"
            const t = document.createElement("span"); t.textContent = c.texte
            b.appendChild(t)
            b.addEventListener("click", function () { if (joueIci()) toucher(i) })
            g.appendChild(b)
        })
    }

    function majJeu() {
        const q = equipeActive()
        const ici = joueIci()
        const trouves = nf.etats.filter(function (x) { return x === "bon" }).length
        $("nf-info").textContent = trouves + " / " + nf.q.nbBons + " bonnes réponses · cagnotte " + nf.pot + (nf.pot > 1 ? " pts" : " pt")
        Array.from($("nf-grille").children).forEach(function (b, i) {
            const etat = nf.etats[i]
            b.className = "nf-case" + (etat ? " " + etat : "") + (ici ? "" : " lecture")
            b.disabled = !!etat || nf.fini || !ici
        })
        $("nf-note").hidden = ici
        if (!ici) $("nf-note").textContent = q.nom + " joue sur ses téléphones. Regardez, mais pas un mot !"
        const zj = $("nf-jokers")
        zj.textContent = ""
        JOKERS.forEach(function (j) {
            const b = document.createElement("button")
            b.type = "button"
            b.className = "nf-joker" + (q.jokers[j.id] ? "" : " utilise") + (j.id === "bouclier" && nf.bouclier ? " arme" : "")
            b.disabled = !ici || !q.jokers[j.id] || nf.fini
            const n = document.createElement("b"); n.textContent = j.nom
            const a = document.createElement("small"); a.textContent = j.id === "bouclier" && nf.bouclier ? "Activé" : (q.jokers[j.id] ? j.aide : "Utilisé")
            b.appendChild(n); b.appendChild(a)
            b.addEventListener("click", function () { joker(j.id) })
            zj.appendChild(b)
        })
        const s = $("nf-stop")
        s.hidden = !ici
        s.disabled = nf.fini || nf.pot === 0
        if (!armeStop) s.textContent = nf.pot ? "On s'arrête et on garde " + nf.pot + (nf.pot > 1 ? " pts" : " pt") : "On s'arrête"
        if (window.diffuserJeu) diffuserJeu()
    }

    function toucher(i) {
        if (nf.fini || nf.etats[i] || !ecranActif("ecran-nf-jeu")) return
        const c = nf.q.cases[i]
        const b = $("nf-grille").children[i]
        if (c.bon) {
            nf.etats[i] = "bon"
            nf.pot++
            const trouves = nf.etats.filter(function (x) { return x === "bon" }).length
            if (typeof Sons !== "undefined" && Sons.combo && !Sons.estMuet()) Sons.combo(trouves); else son("trouve")
            if (b) animer(b, [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 260, easing: "ease-out" })
            majJeu()
            if (trouves === nf.q.nbBons) finTour("parfait")
            return
        }
        if (nf.bouclier) {
            nf.etats[i] = "bouclier"
            nf.bouclier = false
            son("erreur")
            if (b) animer(b, [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 })
            majJeu()
            return
        }
        nf.etats[i] = "piege"
        son("erreur")
        if (navigator.vibrate) navigator.vibrate(200)
        finTour("piege")
    }

    function joker(id) {
        const q = equipeActive()
        if (nf.fini || !q.jokers[id] || !ecranActif("ecran-nf-jeu")) return
        if (id === "indice") {
            const pieges = []
            nf.q.cases.forEach(function (c, i) { if (!c.bon && !nf.etats[i]) pieges.push(i) })
            if (!pieges.length) return
            nf.etats[pieges[Math.floor(Math.random() * pieges.length)]] = "grise"
        } else if (id === "bouclier") {
            nf.bouclier = true
        } else if (id === "temps") {
            const reste = Math.max(0, chronoNF.fin - Date.now()) + BONUS_TEMPS * 1000
            lancerChrono(reste)
        }
        q.jokers[id] = false
        son("lancer")
        majJeu()
    }

    function stop() {
        if (nf.fini || !nf.pot || !ecranActif("ecran-nf-jeu")) return
        finTour("stop")
    }
    $("nf-stop").addEventListener("click", function () {
        if (!armeStop) {
            armeStop = true
            $("nf-stop").classList.add("confirmer")
            $("nf-stop").textContent = "Sûr ? Toucher encore pour garder " + nf.pot + (nf.pot > 1 ? " pts" : " pt")
            clearTimeout(minuteurStop)
            minuteurStop = setTimeout(desarmerStop, 3000)
            return
        }
        desarmerStop()
        stop()
    })
    function desarmerStop() { armeStop = false; clearTimeout(minuteurStop); $("nf-stop").classList.remove("confirmer"); if (nf && !nf.fini && ecranActif("ecran-nf-jeu")) majJeu() }

    // ---------- Le chrono ----------
    function lancerChrono(ms) {
        clearInterval(chronoNF.minuteur)
        chronoNF.fin = Date.now() + ms
        chronoNF.finServeur = window.Salle ? Salle.versServeur(chronoNF.fin) : 0
        chronoNF.actif = true
        chronoNF.minuteur = setInterval(tic, 200)
        tic()
        if (window.diffuserJeu) diffuserJeu()
    }
    function arreterChrono() { clearInterval(chronoNF.minuteur); chronoNF.actif = false }
    function tic() {
        const reste = Math.max(0, chronoNF.fin - Date.now())
        const s = Math.ceil(reste / 1000)
        const c = $("nf-chrono")
        if (c.textContent !== String(s)) {
            c.textContent = s
            c.classList.toggle("urgent", s <= 10)
            if (s <= 5 && s > 0) son("tic")
        }
        if (reste <= 0) finTour("temps")
    }
    enregistrerPause({
        geler: function () {
            if (!chronoNF.actif || !ecranActif("ecran-nf-jeu")) return null
            const reste = Math.max(0, chronoNF.fin - Date.now())
            arreterChrono()
            return reste
        },
        relancer: function (reste) { lancerChrono(reste) }
    })

    // ---------- Fin du tour ----------
    function finTour(raison) {
        if (nf.fini) return
        nf.fini = true
        arreterChrono()
        desarmerStop()
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        const e = nf.ordre[nf.position]
        const q = nf.equipes[e]
        let gain = nf.pot
        let titre = "", detail = ""
        if (raison === "piege") { gain = 0; q.pieges++; titre = "Piégés !"; detail = nf.pot ? "La cagnotte de " + nf.pot + (nf.pot > 1 ? " points s'envole." : " point s'envole.") : "Aucun point ce tour-ci." }
        else if (raison === "parfait") { gain = nf.pot + BONUS_PARFAIT; q.parfaits++; titre = "Sans faute !"; detail = "Toutes les bonnes réponses : +" + BONUS_PARFAIT + " de bonus." }
        else if (raison === "stop") { titre = "Bien joué"; detail = "L'équipe s'arrête à temps." }
        else { titre = "Temps écoulé"; detail = gain ? "L'équipe garde sa cagnotte." : "Aucun point ce tour-ci." }
        q.points += gain
        nf.resultat = { titre: titre, detail: detail, gain: gain, raison: raison }
        if (raison === "temps") son("temps-ecoule")
        setTimeout(function () { afficherResultat() }, raison === "piege" ? 900 : 500)
        majJeu()
    }

    function afficherResultat() {
        if (!nf || !enJeuNF) return
        const e = nf.ordre[nf.position]
        const r = nf.resultat
        $("nf-res-surtitre").textContent = "Question " + (nf.position + 1) + " sur " + nf.ordre.length
        remplirEquipe($("nf-res-equipe"), e)
        $("nf-res-titre").textContent = r.titre
        $("nf-res-titre").className = "role-revele " + (r.raison === "piege" ? "mytho" : "vrai")
        const g = $("nf-res-gain")
        g.textContent = ""
        if (r.gain) { g.append(nf.equipes[e].nom + " marque "); const b = document.createElement("b"); b.textContent = "+" + r.gain; g.appendChild(b) }
        else g.append(nf.equipes[e].nom + " ne marque rien.")
        $("nf-res-detail").textContent = r.detail
        $("nf-res-q").textContent = nf.q.q
        const grille = $("nf-res-grille")
        grille.textContent = ""
        nf.q.cases.forEach(function (c, i) {
            const d = document.createElement("div")
            const etat = nf.etats[i]
            d.className = "nf-case revele " + (c.bon ? (etat === "bon" ? "bon" : "bon-manque") : (etat === "piege" ? "piege" : (etat === "bouclier" ? "bouclier" : "piege-evite")))
            d.textContent = c.texte
            grille.appendChild(d)
        })
        rendreScores($("nf-res-scores"))
        $("nf-suivant").textContent = nf.position === nf.ordre.length - 1 ? "Voir le classement final" : "Question suivante"
        if (r.raison === "parfait") confettis()
        afficher("ecran-nf-resultat")
    }

    $("nf-suivant").addEventListener("click", function () {
        nf.position++
        if (nf.position < nf.ordre.length) preparerTour()
        else terminer()
    })

    // ---------- Scores ----------
    function classementEquipes() {
        return nf.equipes.map(function (q) {
            const d = []
            if (q.parfaits) d.push(q.parfaits + (q.parfaits > 1 ? " sans-faute" : " sans-faute"))
            if (q.pieges) d.push(q.pieges + (q.pieges > 1 ? " pièges" : " piège"))
            return { nom: q.nom, points: q.points, detail: d.join(" · ") }
        })
    }
    function rendreScores(ol) { rendreClassementJoueurs(ol, classementEquipes(), false) }

    // ---------- Fin ----------
    function terminer() {
        enJeuNF = false
        arreterChrono()
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        if (window.garderEcranAllume) window.garderEcranAllume(false)
        const gagnants = rendreClassementJoueurs($("nf-fin-classement"), classementEquipes(), true)
        const noms = gagnants.map(function (i) { return nf.equipes[i].nom })
        $("nf-fin-titre").textContent = noms.length === nf.equipes.length ? "Égalité parfaite" : (noms.length > 1 ? "Égalité : " + noms.join(" & ") : noms[0] + " gagne")
        const meilleur = Math.max.apply(null, nf.equipes.map(function (q) { return q.parfaits }))
        $("nf-fin-sous-titre").textContent = meilleur ? "Record de sans-faute : " + nf.equipes.filter(function (q) { return q.parfaits === meilleur }).map(function (q) { return q.nom }).join(", ") + " (" + meilleur + ")." : "Aucun sans-faute… les pièges ont bien fait leur travail."
        // Rangs (les égalités partagent le rang)
        const points = nf.equipes.map(function (q) { return q.points })
        const rangs = points.map(function (p) { return 1 + points.filter(function (x) { return x > p }).length })
        const titres = []
        if (meilleur) titres.push({ titre: "Les Encyclopédies", noms: [].concat.apply([], nf.equipes.filter(function (q) { return q.parfaits === meilleur }).map(function (q) { return q.joueurs })), detail: meilleur + (meilleur > 1 ? " grilles parfaites" : " grille parfaite") })
        finSoiree("neuf", {
            type: "equipes",
            equipes: nf.equipes.map(function (q, i) { return { noms: q.joueurs.slice(), rang: rangs[i] } }),
            titres: titres
        }, "ecran-nf-fin")
        afficher("ecran-nf-fin")
        setTimeout(function () {
            confettis()
            son("victoire", { ensuite: function () { musique(true) } })
        }, reduit ? 0 : 500)
    }

    // ---------- Mode soirée et parties en ligne ----------
    function equipesPubliques() {
        return nf.equipes.map(function (q, e) { return { nom: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur } })
    }
    function scoresPublics() {
        const pts = nf.equipes.map(function (q) { return q.points })
        return nf.equipes.map(function (q, e) { return { equipe: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur, points: q.points, rang: 1 + pts.filter(function (x) { return x > q.points }).length } })
            .sort(function (a, b) { return b.points - a.points })
    }

    JEUX_SOIREE.neuf = {
        enLigne: function (ecran) {
            const phase = { "ecran-nf-tour": "tour", "ecran-nf-jeu": "jeu", "ecran-nf-resultat": "resultat", "ecran-nf-fin": "fin" }[ecran] || "preparation"
            if (phase === "preparation" || !nf) {
                const eq = []
                for (let e = 0; e < nbEquipes(); e++) eq.push({ nom: $("nf-nom-" + e).value, noms: joueursDe(e), signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur })
                return { public: { phase: "preparation", equipes: eq } }
            }
            const e = nf.ordre[Math.min(nf.position, nf.ordre.length - 1)]
            const q = nf.equipes[e]
            const montrer = phase === "jeu" || phase === "resultat"
            return {
                public: {
                    phase: phase,
                    etape: nf.partie + "-" + nf.position,
                    numero: (Math.min(nf.position, nf.ordre.length - 1) + 1) + " / " + nf.ordre.length,
                    equipeActive: { nom: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur },
                    prochaine: nf.ordre[nf.position + 1] !== undefined ? nf.equipes[nf.ordre[nf.position + 1]].nom : null,
                    question: montrer ? { t: nf.q.t, q: nf.q.q, nbBons: nf.q.nbBons } : null,
                    // Pendant le tour : seulement les cases déjà touchées. La vérité complète n'arrive qu'au résultat.
                    cases: montrer ? nf.q.cases.map(function (c, i) {
                        const o = { texte: c.texte, etat: nf.etats[i] }
                        if (phase === "resultat") o.bon = c.bon
                        return o
                    }) : null,
                    pot: nf.pot,
                    bouclier: !!nf.bouclier,
                    jokers: JOKERS.map(function (j) { return { id: j.id, nom: j.nom, aide: j.aide, dispo: !!q.jokers[j.id] } }),
                    finServeur: phase === "jeu" && chronoNF.actif ? chronoNF.finServeur : null,
                    fini: !!nf.fini,
                    resultat: phase === "resultat" && nf.resultat ? { titre: nf.resultat.titre, detail: nf.resultat.detail, gain: $("nf-res-gain").textContent } : null,
                    fin: phase === "fin" ? { titre: $("nf-fin-titre").textContent, detail: $("nf-fin-sous-titre").textContent } : null,
                    equipes: equipesPubliques(),
                    scores: scoresPublics()
                },
                prives: {}
            }
        },
        surMessage: function (type, de, d) {
            if (type !== "action" || !d || !nf || d.etape !== nf.partie + "-" + nf.position) return
            // Seule l'équipe qui joue peut agir sur son tour
            if (!equipeActive().joueurs.some(function (n) { return memeNom(n, de) })) return
            const a = String(d.action || "")
            if (a === "go" && ecranActif("ecran-nf-tour")) { cliquerPour("nf-go"); return }
            if (!ecranActif("ecran-nf-jeu") || nf.fini) return
            if (a.indexOf("case:") === 0) toucher(parseInt(a.slice(5), 10))
            else if (a.indexOf("joker:") === 0) joker(a.slice(6))
            else if (a === "stop") stop()
        },
        remplir: function (equipes) {
            const n = Math.max(2, Math.min(4, equipes.length))
            cocher("nf-nb", n)
            const noms = []
            for (let e = 0; e < n; e++) noms.push($("nf-nom-" + e) ? $("nf-nom-" + e).value : "")
            for (let e = 0; e < 4; e++) if ($("nf-joueurs-" + e)) $("nf-joueurs-" + e).textContent = ""
            construireEquipes(n, false)
            noms.forEach(function (x, e) { if (x && $("nf-nom-" + e)) $("nf-nom-" + e).value = x })
            equipes.forEach(function (l, e) { (l || []).forEach(function (j) { ajouterJoueur(e, j, false) }) })
            majPrep(); sauver()
        },
        presents: tousLesJoueurs,
        ajouter: function (nom) { if (ajouterJoueur(plusPetite(nbEquipes()), nom, true)) sauver() },
        nbEquipes: nbEquipes
    }

    window.abandonnerNeuf = function () {
        if (!enJeuNF) return
        enJeuNF = false
        arreterChrono()
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        if (window.garderEcranAllume) window.garderEcranAllume(false)
    }

    charger()
})()
