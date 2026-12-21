// =========================================================
// LES 9 — « Citez des… » : 9 bonnes réponses cachées, et des bombes.
// De 2 à 4 équipes. À chaque tour, une équipe répond de vive voix pendant que
// l'équipe suivante arbitre : elle seule voit les 9 réponses (1, 2 ou 5 points
// selon la difficulté) et les bombes (−5). Le tour continue après une bombe.
// Chaque équipe a 3 jokers pour toute la partie, un seul par question, choisi
// avant de répondre : Compte double, +2 par bonne réponse, Passer la question.
//
// En ligne : l'équipe qui joue choisit son joker et lance sur ses téléphones ;
// l'équipe arbitre valide sur les siens. Les réponses ne vont qu'aux arbitres.
// =========================================================

;(function () {

    const CLE_NF = "blacksup-neuf"
    const MALUS_BOMBE = 5
    const JOKERS = [
        { id: "double", nom: "Compte double", aide: "Les points ×2" },
        { id: "plus2", nom: "+2", aide: "+2 par bonne réponse" },
        { id: "passer", nom: "Passer", aide: "Autre question" }
    ]

    let nf = null
    let enJeuNF = false
    const chronoNF = { fin: 0, finServeur: 0, actif: false, minuteur: null, total: 60000 }
    let armeStop = false, minuteurStop = null

    // ---------- Préparation : les équipes ----------
    function nbEquipes() { const r = document.querySelector('input[name="nf-nb"]:checked'); return r ? parseInt(r.value, 10) : 2 }
    function nbRounds() { const r = document.querySelector('input[name="nf-rounds"]:checked'); return r ? parseInt(r.value, 10) : 5 }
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
                '<input type="text" class="saisie cm-nom-equipe" maxlength="20" autocomplete="off"><span class="nf-nom-solo" hidden></span></div>' +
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

    // Une « équipe » d'un seul joueur porte simplement son prénom (pas de nom d'équipe à choisir)
    function nomEquipe(e) {
        const j = joueursDe(e)
        if (j.length === 1) return j[0]
        return ($("nf-nom-" + e) && $("nf-nom-" + e).value.trim()) || "Équipe " + (e + 1)
    }
    function majPrep() {
        const n = nbEquipes()
        let vides = 0, solos = 0
        for (let e = 0; e < n; e++) {
            const j = joueursDe(e)
            if (!j.length) vides++
            if (j.length === 1) solos++
            const champ = $("nf-nom-" + e), solo = champ && champ.parentNode.querySelector(".nf-nom-solo")
            if (champ && solo) { champ.hidden = j.length === 1; solo.hidden = j.length !== 1; solo.textContent = j[0] || "" }
        }
        $("nf-lancer").disabled = vides > 0
        if (vides) aide("Il faut au moins un joueur dans chaque équipe.", false)
        else if (solos === n) aide((n === 2 ? nomEquipe(0) + " contre " + nomEquipe(1) : n + " joueurs, chacun pour soi") + " · " + nbRounds() + " rounds : chacun joue " + nbRounds() + " questions.", false)
        else aide(n + " équipes · " + nbRounds() + " rounds : chaque équipe joue " + nbRounds() + " questions.", false)
    }

    function sauver() {
        const n = nbEquipes(), noms = [], joueurs = []
        for (let e = 0; e < n; e++) { noms.push($("nf-nom-" + e).value); joueurs.push(joueursDe(e)) }
        memoire(CLE_NF, JSON.stringify({ nb: n, rounds: nbRounds(), duree: duree(), noms: noms, joueurs: joueurs }))
    }
    function cocher(nom, v) { const r = document.querySelector('input[name="' + nom + '"][value="' + v + '"]'); if (r) r.checked = true }
    function charger() {
        let r = null
        try { r = JSON.parse(memoire(CLE_NF) || "null") } catch (e) { r = null }
        if (r) { cocher("nf-nb", r.nb); cocher("nf-rounds", r.rounds); cocher("nf-duree", r.duree) }
        construireEquipes(nbEquipes(), false)
        if (r && Array.isArray(r.noms)) r.noms.forEach(function (x, e) { if ($("nf-nom-" + e) && x) $("nf-nom-" + e).value = String(x).slice(0, 20) })
        if (r && Array.isArray(r.joueurs)) r.joueurs.forEach(function (l, e) { (l || []).forEach(function (j) { ajouterJoueur(e, j, false) }) })
        majPrep()
    }
    document.querySelectorAll('input[name="nf-nb"]').forEach(function (r) { r.addEventListener("change", function () { construireEquipes(nbEquipes(), true); sauver() }) })
    document.querySelectorAll('input[name="nf-rounds"], input[name="nf-duree"]').forEach(function (r) { r.addEventListener("change", function () { majPrep(); sauver() }) })

    // ---------- Lancement ----------
    function lancer() {
        const n = nbEquipes()
        const equipes = []
        for (let e = 0; e < n; e++) equipes.push({ nom: nomEquipe(e), joueurs: joueursDe(e) })
        if (equipes.some(function (q) { return !q.joueurs.length })) return
        sauver()
        const ordre = []
        const depart = Math.floor(Math.random() * n)
        for (let t = 0; t < nbRounds(); t++) for (let e = 0; e < n; e++) ordre.push((depart + e) % n)
        nf = {
            partie: Date.now() % 1000000,
            equipes: equipes.map(function (q) { return { nom: q.nom, joueurs: q.joueurs, points: 0, trouvees: 0, bombes: 0, jokers: { double: true, plus2: true, passer: true } } }),
            ordre: ordre, n: n, rounds: nbRounds(),
            position: 0, version: 0,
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

    function indiceJoueuse() { return nf.ordre[nf.position] }
    function indiceArbitre() { return (indiceJoueuse() + 1) % nf.n }
    function joueuse() { return nf.equipes[indiceJoueuse()] }
    function arbitre() { return nf.equipes[indiceArbitre()] }
    function etape() { return nf.partie + "-" + nf.position + "-" + nf.version }
    function remplirEquipe(el, e) {
        el.textContent = ""
        const s = document.createElement("span"); s.className = "symbole " + SYMBOLES[e].couleur; s.textContent = SYMBOLES[e].signe; s.setAttribute("aria-hidden", "true")
        el.appendChild(s)
        el.append(" " + nf.equipes[e].nom)
    }
    function enLigne() { return !!(window.Salle && Salle.actif()) }
    // Une équipe « est ici » si quelqu'un n'a pas de téléphone connecté (l'hôte, ou un joueur sans l'appli) :
    // elle utilise alors le téléphone de l'hôte.
    function equipeIci(q) { return !enLigne() || q.joueurs.some(function (n) { return !estEnLigne(n) }) }
    function joueIci() { return equipeIci(joueuse()) }
    function arbitreIci() { return equipeIci(arbitre()) }

    function tirerQuestion() {
        if (!nf.pioche.length) nf.pioche = melanger(NEUF_QUESTIONS.map(function (_, i) { return i }))
        const brute = NEUF_QUESTIONS[nf.pioche.pop()]
        nf.q = {
            t: brute.t, q: brute.q,
            reponses: brute.r.map(function (x) { return { texte: x[0], points: x[1] } }),
            bombes: brute.b.slice()
        }
        nf.trouve = nf.q.reponses.map(function () { return false })
        nf.dites = nf.q.bombes.map(function () { return false })
        nf.version++
    }

    // ---------- Avant le tour : la question, le joker ----------
    function preparerTour() {
        tirerQuestion()
        nf.joker = null
        nf.passe = false
        nf.fini = false
        nf.resultat = null
        afficherTour()
    }
    function afficherTour() {
        const e = indiceJoueuse()
        const round = Math.floor(nf.position / nf.n) + 1
        $("nf-tour-numero").textContent = "Round " + round + " sur " + nf.rounds
        remplirEquipe($("nf-tour-nom"), e)
        $("nf-tour-joueurs").textContent = joueuse().joueurs.join(" · ")
        remplirEquipe($("nf-tour-arbitre"), indiceArbitre())
        $("nf-tour-arbitre").prepend("Arbitre : ")
        $("nf-tour-theme").textContent = nf.q.t
        $("nf-tour-q").textContent = nf.q.q
        majJokersTour()
        const ici = joueIci()
        $("nf-go").textContent = ici ? "C'est parti" : "Lancer à leur place"
        $("nf-go").classList.toggle("btn-or", ici); $("nf-go").classList.toggle("btn-contour", !ici)
        $("nf-tour-consigne").textContent = ici
            ? (arbitreIci() ? "Choisissez votre joker (ou pas), puis passez le téléphone à l'arbitre." : "Choisissez votre joker (ou pas). L'arbitre a les réponses sur ses téléphones.")
            : joueuse().nom + " choisit son joker et lance depuis ses téléphones."
        rendreScores($("nf-tour-scores"))
        if (!ecranActif("ecran-nf-tour")) afficher("ecran-nf-tour")
        else if (window.diffuserJeu) diffuserJeu()
    }
    function majJokersTour() {
        const q = joueuse()
        const ici = joueIci()
        const z = $("nf-tour-jokers")
        z.textContent = ""
        JOKERS.forEach(function (j) {
            const b = document.createElement("button")
            b.type = "button"
            const choisi = nf.joker === j.id
            b.className = "nf-joker" + (q.jokers[j.id] ? "" : " utilise") + (choisi ? " arme" : "")
            b.disabled = !ici || !q.jokers[j.id] || nf.passe
            b.setAttribute("aria-pressed", choisi ? "true" : "false")
            const n = document.createElement("b"); n.textContent = j.nom
            const a = document.createElement("small"); a.textContent = choisi ? "Choisi" : (q.jokers[j.id] ? j.aide : "Déjà utilisé")
            b.appendChild(n); b.appendChild(a)
            b.addEventListener("click", function () { choisirJoker(j.id) })
            z.appendChild(b)
        })
        $("nf-tour-joker-info").textContent = nf.passe ? "Question changée : plus de joker pour celle-ci." : (nf.joker ? "Joker choisi : " + JOKERS.filter(function (j) { return j.id === nf.joker })[0].nom : "Un seul joker par question, et chacun ne sert qu'une fois dans la partie.")
    }
    function choisirJoker(id) {
        const q = joueuse()
        if (!ecranActif("ecran-nf-tour") || nf.passe || !q.jokers[id]) return
        if (id === "passer") {
            q.jokers.passer = false
            nf.joker = null
            nf.passe = true
            son("lancer")
            tirerQuestion()
            afficherTour()
            animer($("nf-tour-carte"), [{ transform: "rotateY(0)" }, { transform: "rotateY(90deg)" }, { transform: "rotateY(0)" }], { duration: 420, easing: "ease-in-out" })
            return
        }
        nf.joker = nf.joker === id ? null : id
        son("clic")
        majJokersTour()
        if (window.diffuserJeu) diffuserJeu()
    }

    $("nf-go").addEventListener("click", function () {
        if (!ecranActif("ecran-nf-tour")) return
        if (nf.joker) joueuse().jokers[nf.joker] = false
        // Sur un seul téléphone : on le passe à l'arbitre avant de lancer le chrono
        if (joueIci() && arbitreIci()) {
            remplirEquipe($("nf-passage-nom"), indiceArbitre())
            afficher("ecran-nf-passage")
            return
        }
        demarrer()
    })
    $("nf-passage-ok").addEventListener("click", function () { if (ecranActif("ecran-nf-passage")) demarrer() })

    // ---------- Le tour ----------
    function demarrer() {
        remplirEquipe($("nf-jeu-equipe"), indiceJoueuse())
        $("nf-theme").textContent = nf.q.t
        $("nf-q").textContent = nf.q.q
        const j = JOKERS.filter(function (x) { return x.id === nf.joker })[0]
        $("nf-joker-actif").hidden = !j
        if (j) $("nf-joker-actif").textContent = "Joker : " + j.nom + " (" + j.aide.toLowerCase() + ")"
        construireListe()
        afficher("ecran-nf-jeu")
        lancerChrono(nf.duree * 1000, true)
        majJeu()
        if (window.Salle && Salle.rapide) Salle.rapide(true)
    }

    function construireListe() {
        const l = $("nf-liste")
        l.textContent = ""
        nf.q.reponses.forEach(function (r, i) {
            l.appendChild(ligneReponse(r.texte, "+" + r.points, function () { valider(i, !nf.trouve[i]) }, "nf-rep-" + i))
        })
        nf.q.bombes.forEach(function (t, i) {
            l.appendChild(ligneReponse(t, "−" + MALUS_BOMBE, function () { bombe(i, !nf.dites[i]) }, "nf-bombe-" + i, true))
        })
    }
    function ligneReponse(texte, pts, action, id, estBombe) {
        const b = document.createElement("button")
        b.type = "button"
        b.id = id
        b.className = "nf-ligne" + (estBombe ? " bombe" : "")
        b.dataset.son = "aucun"
        const t = document.createElement("span"); t.className = "nf-ligne-texte"; t.textContent = (estBombe ? "💣 " : "") + texte
        const p = document.createElement("span"); p.className = "nf-ligne-points"; p.textContent = pts
        b.appendChild(t); b.appendChild(p)
        b.addEventListener("click", function () { if (arbitreIci()) action() })
        return b
    }

    function calcul() {
        let base = 0, nb = 0
        nf.q.reponses.forEach(function (r, i) { if (nf.trouve[i]) { base += r.points; nb++ } })
        const bombes = nf.dites.filter(Boolean).length
        let total = base
        if (nf.joker === "double") total = base * 2
        if (nf.joker === "plus2") total = base + 2 * nb
        total -= MALUS_BOMBE * bombes
        return { base: base, nb: nb, bombes: bombes, total: total }
    }

    function valider(i, oui) {
        if (nf.fini || !ecranActif("ecran-nf-jeu") || !nf.q.reponses[i] || nf.trouve[i] === oui) return
        nf.trouve[i] = oui
        if (oui) {
            const nb = nf.trouve.filter(Boolean).length
            if (typeof Sons !== "undefined" && Sons.combo && !Sons.estMuet()) Sons.combo(nb); else son("trouve")
        } else son("clic")
        majJeu()
        if (nf.trouve.every(Boolean)) setTimeout(function () { finTour("toutes") }, 600)
    }
    function bombe(i, oui) {
        if (nf.fini || !ecranActif("ecran-nf-jeu") || nf.dites[i] === undefined || nf.dites[i] === oui) return
        nf.dites[i] = oui
        if (oui) { son("erreur"); if (navigator.vibrate) navigator.vibrate(200); const el = $("nf-q"); animer(el, [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 }) }
        else son("clic")
        majJeu()
    }

    function majJeu() {
        const c = calcul()
        const ici = arbitreIci()
        $("nf-info").textContent = c.nb + " / " + nf.q.reponses.length + " trouvées" + (c.bombes ? " · " + c.bombes + (c.bombes > 1 ? " bombes" : " bombe") : "") + " · " + (c.total > 0 ? "+" : (c.total < 0 ? "−" : "")) + Math.abs(c.total) + (Math.abs(c.total) > 1 ? " pts" : " pt")
        // L'arbitre voit tout ; les autres ne voient que ce qui a été trouvé
        $("nf-liste").hidden = !ici
        $("nf-trouvees").hidden = ici
        nf.q.reponses.forEach(function (r, i) {
            const b = $("nf-rep-" + i)
            b.classList.toggle("ok", nf.trouve[i]); b.disabled = !ici || nf.fini
            b.setAttribute("aria-pressed", nf.trouve[i] ? "true" : "false")
        })
        nf.q.bombes.forEach(function (_, i) {
            const b = $("nf-bombe-" + i)
            b.classList.toggle("ok", nf.dites[i]); b.disabled = !ici || nf.fini
            b.setAttribute("aria-pressed", nf.dites[i] ? "true" : "false")
        })
        if (!ici) {
            const z = $("nf-trouvees")
            z.textContent = ""
            nf.q.reponses.forEach(function (r, i) { if (nf.trouve[i]) z.appendChild(pastille(r.texte, "+" + r.points, false)) })
            nf.q.bombes.forEach(function (t, i) { if (nf.dites[i]) z.appendChild(pastille("💣 " + t, "−" + MALUS_BOMBE, true)) })
            if (!z.children.length) { const p = document.createElement("p"); p.className = "info-bas"; p.textContent = "Les réponses validées par l'arbitre apparaîtront ici."; z.appendChild(p) }
        }
        $("nf-note").hidden = ici
        if (!ici) $("nf-note").textContent = arbitre().nom + " arbitre sur ses téléphones."
        $("nf-stop").hidden = !ici
        $("nf-stop").disabled = nf.fini
        if (!armeStop) $("nf-stop").textContent = "Terminer le tour"
        if (window.diffuserJeu) diffuserJeu()
    }
    function pastille(texte, pts, estBombe) {
        const d = document.createElement("div")
        d.className = "nf-ligne ok" + (estBombe ? " bombe" : "")
        const t = document.createElement("span"); t.className = "nf-ligne-texte"; t.textContent = texte
        const p = document.createElement("span"); p.className = "nf-ligne-points"; p.textContent = pts
        d.appendChild(t); d.appendChild(p)
        return d
    }

    $("nf-stop").addEventListener("click", function () {
        if (!armeStop) {
            armeStop = true
            $("nf-stop").classList.add("confirmer")
            $("nf-stop").textContent = "Sûr ? Toucher encore pour finir"
            clearTimeout(minuteurStop)
            minuteurStop = setTimeout(desarmerStop, 3000)
            return
        }
        desarmerStop()
        finTour("arret")
    })
    function desarmerStop() { armeStop = false; clearTimeout(minuteurStop); $("nf-stop").classList.remove("confirmer"); if (nf && !nf.fini && ecranActif("ecran-nf-jeu")) $("nf-stop").textContent = "Terminer le tour" }

    // ---------- Le chrono ----------
    function lancerChrono(ms, nouveau) {
        clearInterval(chronoNF.minuteur)
        if (nouveau) chronoNF.total = ms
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
        $("nf-barre-remplie").style.width = (100 * reste / chronoNF.total) + "%"
        $("nf-barre").classList.toggle("urgent", s <= 10)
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
        relancer: function (reste) { lancerChrono(reste, false) }
    })

    // ---------- Fin du tour ----------
    function finTour(raison) {
        if (nf.fini) return
        nf.fini = true
        arreterChrono()
        desarmerStop()
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        const q = joueuse()
        const c = calcul()
        q.points += c.total
        q.trouvees += c.nb
        q.bombes += c.bombes
        nf.applique = c
        const titre = raison === "toutes" ? "Les 9 !" : (raison === "temps" ? "Temps écoulé" : "Tour terminé")
        nf.resultat = { titre: titre, total: c.total, detail: detailDe(c), raison: raison }
        if (raison === "temps") son("temps-ecoule")
        majJeu()
        setTimeout(afficherResultat, 600)
    }

    function detailDe(c) {
        const detail = []
        detail.push(c.nb + (c.nb > 1 ? " bonnes réponses" : " bonne réponse") + " (" + c.base + (c.base > 1 ? " pts)" : " pt)"))
        if (nf.joker === "double") detail.push("joker Compte double : ×2")
        if (nf.joker === "plus2") detail.push("joker +2 : +" + (2 * c.nb))
        if (c.bombes) detail.push(c.bombes + (c.bombes > 1 ? " bombes : −" : " bombe : −") + (MALUS_BOMBE * c.bombes))
        return detail.join(" · ")
    }

    // Après le chrono, l'arbitre peut encore corriger une erreur : valider un oubli, annuler une réponse validée par erreur
    function corriger(type, i) {
        if (!nf || !nf.resultat || !nf.applique || !ecranActif("ecran-nf-resultat")) return
        const liste = type === "bombe" ? nf.dites : nf.trouve
        if (i < 0 || i >= liste.length) return
        liste[i] = !liste[i]
        const q = joueuse(), avant = nf.applique, c = calcul()
        q.points += c.total - avant.total
        q.trouvees += c.nb - avant.nb
        q.bombes += c.bombes - avant.bombes
        nf.applique = c
        nf.resultat.total = c.total
        nf.resultat.detail = detailDe(c)
        nf.resultat.corrige = true
        if (liste[i]) son(type === "bombe" ? "erreur" : "trouve"); else son("clic")
        afficherResultat(true)
        if (typeof diffuserJeu === "function") diffuserJeu()
    }

    function afficherResultat(correction) {
        if (!nf || !enJeuNF) return
        const e = indiceJoueuse()
        const r = nf.resultat
        $("nf-res-surtitre").textContent = $("nf-tour-numero").textContent
        remplirEquipe($("nf-res-equipe"), e)
        $("nf-res-titre").textContent = r.titre
        $("nf-res-titre").className = "role-revele " + (r.total > 0 ? "vrai" : "mytho")
        $("nf-res-gain").textContent = ""
        const b = document.createElement("b"); b.textContent = (r.total > 0 ? "+" : (r.total < 0 ? "−" : "")) + Math.abs(r.total) + (Math.abs(r.total) > 1 ? " points" : " point")
        $("nf-res-gain").append(nf.equipes[e].nom + " : "); $("nf-res-gain").appendChild(b)
        $("nf-res-detail").textContent = r.detail
        $("nf-res-q").textContent = nf.q.q
        const l = $("nf-res-liste")
        l.textContent = ""
        const peut = arbitreIci()
        const ligne = function (texte, pts, ok, type, i) {
            const d = document.createElement(peut ? "button" : "div")
            if (peut) { d.type = "button"; d.addEventListener("click", function () { corriger(type, i) }); d.setAttribute("aria-pressed", ok ? "true" : "false") }
            d.className = "nf-ligne" + (type === "bombe" ? " bombe" : "") + (ok ? " ok" : " manque") + (peut ? " corrigeable" : "")
            const t = document.createElement("span"); t.className = "nf-ligne-texte"; t.textContent = texte
            const p = document.createElement("span"); p.className = "nf-ligne-points"; p.textContent = pts
            d.appendChild(t); d.appendChild(p)
            l.appendChild(d)
        }
        nf.q.reponses.forEach(function (x, i) { ligne(x.texte, "+" + x.points, nf.trouve[i], "reponse", i) })
        nf.q.bombes.forEach(function (t, i) { ligne("💣 " + t, "−" + MALUS_BOMBE, nf.dites[i], "bombe", i) })
        $("nf-res-corriger").textContent = peut
            ? (r.corrige ? "Score corrigé. Touchez une réponse pour la valider ou l'annuler." : "Une erreur de l'arbitre ? Touchez une réponse pour la valider ou l'annuler.")
            : (r.corrige ? "Score corrigé par l'arbitre." : "L'arbitre peut encore corriger depuis ses téléphones.")
        rendreScores($("nf-res-scores"))
        $("nf-suivant").textContent = nf.position === nf.ordre.length - 1 ? "Voir le classement final" : "Question suivante"
        if (correction) return
        if (r.raison === "toutes") confettis()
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
            const d = [q.trouvees + (q.trouvees > 1 ? " réponses" : " réponse")]
            if (q.bombes) d.push(q.bombes + (q.bombes > 1 ? " bombes" : " bombe"))
            const j = JOKERS.filter(function (x) { return q.jokers[x.id] }).length
            d.push(j + (j > 1 ? " jokers restants" : " joker restant"))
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
        const meilleur = Math.max.apply(null, nf.equipes.map(function (q) { return q.trouvees }))
        const bombes = nf.equipes.reduce(function (s, q) { return s + q.bombes }, 0)
        $("nf-fin-sous-titre").textContent = (meilleur ? "Le plus de réponses : " + nf.equipes.filter(function (q) { return q.trouvees === meilleur }).map(function (q) { return q.nom }).join(", ") + " (" + meilleur + "). " : "") + (bombes ? bombes + (bombes > 1 ? " bombes ont explosé." : " bombe a explosé.") : "Aucune bombe n'a explosé.")
        const points = nf.equipes.map(function (q) { return q.points })
        const rangs = points.map(function (p) { return 1 + points.filter(function (x) { return x > p }).length })
        const titres = []
        if (meilleur) titres.push({ titre: "Les Encyclopédies", noms: [].concat.apply([], nf.equipes.filter(function (q) { return q.trouvees === meilleur }).map(function (q) { return q.joueurs })), detail: meilleur + " bonnes réponses" })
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
    function infoEquipe(e) { const q = nf.equipes[e]; return { nom: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur } }
    function scoresPublics() {
        const pts = nf.equipes.map(function (q) { return q.points })
        return nf.equipes.map(function (q, e) { return { equipe: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur, points: q.points, rang: 1 + pts.filter(function (x) { return x > q.points }).length } })
            .sort(function (a, b) { return b.points - a.points })
    }

    JEUX_SOIREE.neuf = {
        enLigne: function (ecran) {
            const phase = { "ecran-nf-tour": "tour", "ecran-nf-passage": "tour", "ecran-nf-jeu": "jeu", "ecran-nf-resultat": "resultat", "ecran-nf-fin": "fin" }[ecran] || "preparation"
            if (phase === "preparation" || !nf) {
                const eq = []
                for (let e = 0; e < nbEquipes(); e++) eq.push({ nom: nomEquipe(e), noms: joueursDe(e), signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur })
                return { public: { phase: "preparation", equipes: eq } }
            }
            const pos = Math.min(nf.position, nf.ordre.length - 1)
            const ej = nf.ordre[pos], ea = (ej + 1) % nf.n
            const enCours = phase === "tour" || phase === "jeu"
            const c = nf.q ? calcul() : { nb: 0, bombes: 0, total: 0 }
            const prives = {}
            // Seuls les arbitres reçoivent les réponses, et seulement avant la fin du tour
            if (enCours && nf.q) nf.equipes[ea].joueurs.forEach(function (n) {
                prives[n] = { reponses: nf.q.reponses.map(function (r) { return { texte: r.texte, points: r.points } }), bombes: nf.q.bombes.slice() }
            })
            const pj = nf.equipes[ej]
            return {
                public: {
                    phase: phase,
                    etape: etape(),
                    round: (Math.floor(pos / nf.n) + 1) + " / " + nf.rounds,
                    equipeActive: infoEquipe(ej),
                    equipeArbitre: infoEquipe(ea),
                    question: nf.q ? { t: nf.q.t, q: nf.q.q, nb: nf.q.reponses.length } : null,
                    joker: nf.joker,
                    passe: !!nf.passe,
                    jokers: JOKERS.map(function (j) { return { id: j.id, nom: j.nom, aide: j.aide, dispo: !!pj.jokers[j.id] } }),
                    // Ce qui a été validé est public (ça a été dit à voix haute)
                    trouvees: phase === "jeu" ? nf.q.reponses.map(function (r, i) { return nf.trouve[i] ? { i: i, texte: r.texte, points: r.points } : null }).filter(Boolean) : [],
                    bombesDites: phase === "jeu" ? nf.q.bombes.map(function (t, i) { return nf.dites[i] ? { i: i, texte: t } : null }).filter(Boolean) : [],
                    nb: c.nb, nbBombes: c.bombes, total: c.total,
                    finServeur: phase === "jeu" && chronoNF.actif ? chronoNF.finServeur : null,
                    fini: !!nf.fini,
                    resultat: phase === "resultat" && nf.resultat ? {
                        titre: nf.resultat.titre, total: nf.resultat.total, detail: nf.resultat.detail,
                        reponses: nf.q.reponses.map(function (r, i) { return { texte: r.texte, points: r.points, ok: nf.trouve[i] } }),
                        bombes: nf.q.bombes.map(function (t, i) { return { texte: t, ok: nf.dites[i] } })
                    } : null,
                    fin: phase === "fin" ? { titre: $("nf-fin-titre").textContent, detail: $("nf-fin-sous-titre").textContent } : null,
                    equipes: nf.equipes.map(function (_, e) { return infoEquipe(e) }),
                    scores: scoresPublics()
                },
                prives: prives
            }
        },
        surMessage: function (type, de, d) {
            if (type !== "action" || !d || !nf || d.etape !== etape()) return
            const a = String(d.action || "")
            const deJoueuse = joueuse().joueurs.some(function (n) { return memeNom(n, de) })
            const deArbitre = arbitre().joueurs.some(function (n) { return memeNom(n, de) })
            // L'équipe qui joue choisit son joker et lance ; seule l'équipe arbitre valide (pas de sabotage)
            if (deJoueuse && ecranActif("ecran-nf-tour")) {
                if (a.indexOf("joker:") === 0) choisirJoker(a.slice(6))
                else if (a === "go") cliquerPour("nf-go")
                return
            }
            if (deArbitre && ecranActif("ecran-nf-passage") && a === "go") { cliquerPour("nf-passage-ok"); return }
            if (deArbitre && ecranActif("ecran-nf-resultat")) {
                const m = a.split(":")
                if (m[0] === "corriger" && (m[1] === "reponse" || m[1] === "bombe")) corriger(m[1], parseInt(m[2], 10))
                return
            }
            if (deArbitre && ecranActif("ecran-nf-jeu") && !nf.fini) {
                const m = a.split(":")
                if (m[0] === "valider") valider(parseInt(m[1], 10), m[2] === "1")
                else if (m[0] === "bombe") bombe(parseInt(m[1], 10), m[2] === "1")
                else if (a === "stop") finTour("arret")
            }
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
