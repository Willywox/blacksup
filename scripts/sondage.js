// =========================================================
// 100 PERSONNES ONT DIT — le jeu des sondages (façon jeu télé)
// Deux équipes. À chaque manche, une question posée à « 100 personnes » ;
// il faut trouver les réponses les plus données.
//  1. Face-à-face : un joueur de chaque équipe, le premier qui buzze répond.
//     La meilleure réponse donne la main à son équipe, qui choisit de jouer ou de passer.
//  2. L'équipe qui a la main répond chacun son tour. 3 erreurs et elle perd la main.
//  3. Le vol : l'autre équipe se concerte et donne une seule réponse.
//     Si elle est au tableau, elle rafle toute la banque. Sinon, la banque reste à l'équipe qui jouait.
//  Manches à points simples, puis doubles, puis triples.
//  Finale : l'équipe gagnante tente de faire 200 points en 5 questions chronométrées.
// Les réponses sont tapées et reconnues automatiquement (accents, pluriels, fautes légères).
// À la fin de la manche, tout le tableau est dévoilé : si le jeu a refusé une réponse qui y était
// (« portable » pour « Téléphone »), l'équipe adverse peut la valider et les points sont rendus.
// En ligne, chacun répond et buzze depuis son téléphone.
// =========================================================

;(function () {

    const CLE_SD = "blacksup-sondage"
    const MULTIS = { 4: [1, 1, 2, 3], 6: [1, 1, 1, 2, 2, 3] }
    const OBJECTIF_FINALE = 200
    const DUREES_FINALE = [20, 25]

    let sd = null
    let enJeuSD = false
    const chronoSD = { fin: 0, finServeur: 0, actif: false, minuteur: null, total: 20000 }

    // ---------- Reconnaissance des réponses ----------
    const MOTS_VIDES = ["le", "la", "les", "l", "un", "une", "des", "du", "de", "d", "mon", "ma", "mes", "ton", "ta", "tes", "son", "sa", "ses", "au", "aux", "a", "en", "et", "pour", "sur", "avec", "se", "s", "qu", "que", "the"]
    function norm(s) {
        return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
            .replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/['’`]/g, " ").replace(/[^a-z0-9 ]/g, " ")
            .split(/\s+/).filter(function (m) { return m && MOTS_VIDES.indexOf(m) === -1 })
            .map(function (m) { return m.length > 3 ? m.replace(/[sx]$/, "") : m })
            .join(" ")
    }
    function lev(a, b) {
        if (a === b) return 0
        const v = []
        for (let j = 0; j <= b.length; j++) v[j] = j
        for (let i = 1; i <= a.length; i++) {
            let prec = v[0]; v[0] = i
            for (let j = 1; j <= b.length; j++) {
                const t = v[j]
                v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prec + (a[i - 1] === b[j - 1] ? 0 : 1))
                prec = t
            }
        }
        return v[b.length]
    }
    // Note de 0 à 1 : à quel point la saisie correspond à une façon d'écrire la réponse
    function note(saisie, alt) {
        const a = norm(saisie), b = norm(alt)
        if (!a || !b) return 0
        if (a === b) return 1
        if (b.length >= 3 && (" " + a + " ").indexOf(" " + b + " ") !== -1) return .95
        if (a.length >= 4 && (" " + b + " ").indexOf(" " + a + " ") !== -1) return .9
        const tol = b.length >= 9 ? 2 : (b.length >= 5 ? 1 : 0)
        if (lev(a, b) <= tol) return .85
        // Un mot important de la réponse, écrit presque pareil
        const motsB = b.split(" ").filter(function (m) { return m.length >= 5 })
        const motsA = a.split(" ")
        if (motsB.length === 1 && motsA.some(function (m) { return lev(m, motsB[0]) <= 1 })) return .8
        return 0
    }
    function trouver(saisie, q) {
        let best = -1, top = 0
        q.reponses.forEach(function (r, i) {
            r.alts.forEach(function (alt) { const n = note(saisie, alt); if (n > top) { top = n; best = i } })
        })
        return top >= .8 ? best : -1
    }
    // Pour « Accepter quand même » : la réponse cachée la plus proche de ce qui a été dit
    function plusProche(saisie, q, revele) {
        const a = norm(saisie)
        let best = -1, top = 0
        q.reponses.forEach(function (r, i) {
            if (revele[i]) return
            r.alts.forEach(function (alt) {
                const b = norm(alt)
                if (!b) return
                const motsA = a.split(" "), motsB = b.split(" ")
                const communs = motsA.filter(function (m) { return m.length >= 3 && motsB.some(function (x) { return x.indexOf(m) === 0 || m.indexOf(x) === 0 }) }).length
                const s = Math.max(1 - lev(a, b) / Math.max(a.length, b.length), communs ? .5 + .1 * communs : 0)
                if (s > top) { top = s; best = i }
            })
        })
        return top >= .34 ? best : -1
    }

    // ---------- Préparation ----------
    function nbManches() { const r = document.querySelector('input[name="sd-manches"]:checked'); return r ? parseInt(r.value, 10) : 4 }
    function avecFinale() { const r = document.querySelector('input[name="sd-finale"]:checked'); return !r || r.value === "oui" }
    function joueursDe(e) { return Array.from(document.querySelectorAll("#sd-joueurs-" + e + " .puce-texte")).map(function (t) { return t.textContent }) }
    function tousLesJoueurs() { return joueursDe(0).concat(joueursDe(1)) }
    function nomEquipe(e) {
        const j = joueursDe(e)
        if (j.length === 1) return j[0]
        return ($("sd-nom-" + e) && $("sd-nom-" + e).value.trim()) || "Équipe " + (e + 1)
    }
    function aide(texte, alerte) { const a = $("sd-aide"); a.textContent = texte; a.classList.toggle("alerte", !!alerte) }

    function construireEquipes() {
        const zone = $("sd-equipes")
        zone.textContent = ""
        for (let e = 0; e < 2; e++) {
            const bloc = document.createElement("div")
            bloc.className = "cm-equipe"
            bloc.innerHTML = '<div class="ligne-equipe"><span class="symbole-equipe symbole" aria-hidden="true"></span>' +
                '<input type="text" class="saisie cm-nom-equipe" maxlength="20" autocomplete="off"><span class="nf-nom-solo" hidden></span></div>' +
                '<div class="puces cm-puces"></div>' +
                '<div class="ajout-joueur"><input type="text" class="champ-joueur" maxlength="15" autocomplete="off" enterkeyhint="done" placeholder="Prénom d\'un joueur"></div>'
            const sym = bloc.querySelector(".symbole")
            sym.classList.add(SYMBOLES[e].couleur); sym.textContent = SYMBOLES[e].signe
            const nom = bloc.querySelector(".cm-nom-equipe")
            nom.id = "sd-nom-" + e
            nom.value = "Équipe " + (e + 1)
            nom.setAttribute("aria-label", "Nom de l'équipe " + (e + 1))
            nom.addEventListener("change", sauver)
            bloc.querySelector(".puces").id = "sd-joueurs-" + e
            const champ = bloc.querySelector(".champ-joueur")
            champ.setAttribute("aria-label", "Ajouter un joueur à l'équipe " + (e + 1))
            champ.addEventListener("keydown", function (ev) {
                if (ev.key !== "Enter") return
                ev.preventDefault()
                if (ajouterJoueur(e, champ.value, true)) { son("clic"); champ.value = ""; sauver() }
                champ.focus({ preventScroll: true })
            })
            zone.appendChild(bloc)
        }
    }
    function ajouterJoueur(e, nom, anime) {
        nom = String(nom || "").trim().slice(0, 15)
        if (!nom || !$("sd-joueurs-" + e)) return false
        if (tousLesJoueurs().some(function (n) { return n.toLowerCase() === nom.toLowerCase() })) { aide("« " + nom + " » joue déjà.", true); return false }
        const puce = document.createElement("span"); puce.className = "puce"
        const t = document.createElement("span"); t.className = "puce-texte"; t.textContent = nom
        const x = document.createElement("button"); x.type = "button"; x.className = "puce-retirer"; x.setAttribute("aria-label", "Retirer " + nom); x.innerHTML = iconeCroix(12)
        x.addEventListener("click", function () {
            son("clic")
            animer(puce, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.8)" }], { duration: 180, easing: "ease-in" }).then(function () { puce.remove(); majPrep(); sauver() })
        })
        puce.appendChild(t); puce.appendChild(x)
        $("sd-joueurs-" + e).appendChild(puce)
        if (anime) animer(puce, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" })
        majPrep()
        return true
    }
    function majPrep() {
        let vides = 0, solos = 0
        for (let e = 0; e < 2; e++) {
            const j = joueursDe(e)
            if (!j.length) vides++
            if (j.length === 1) solos++
            const champ = $("sd-nom-" + e), solo = champ && champ.parentNode.querySelector(".nf-nom-solo")
            if (champ && solo) { champ.hidden = j.length === 1; solo.hidden = j.length !== 1; solo.textContent = j[0] || "" }
        }
        $("sd-lancer").disabled = vides > 0
        if (vides) aide("Il faut au moins un joueur dans chaque équipe.", false)
        else aide((solos === 2 ? nomEquipe(0) + " contre " + nomEquipe(1) : nomEquipe(0) + " contre " + nomEquipe(1)) + " · " + nbManches() + " manches" + (avecFinale() ? " + la finale" : "") + ".", false)
    }
    function sauver() {
        memoire(CLE_SD, JSON.stringify({ manches: nbManches(), finale: avecFinale() ? "oui" : "non", noms: [$("sd-nom-0").value, $("sd-nom-1").value], joueurs: [joueursDe(0), joueursDe(1)] }))
    }
    function cocher(nom, v) { const r = document.querySelector('input[name="' + nom + '"][value="' + v + '"]'); if (r) r.checked = true }
    function charger() {
        let r = null
        try { r = JSON.parse(memoire(CLE_SD) || "null") } catch (e) { r = null }
        construireEquipes()
        if (r) {
            cocher("sd-manches", r.manches); cocher("sd-finale", r.finale)
            ;(r.noms || []).forEach(function (x, e) { if (x && $("sd-nom-" + e)) $("sd-nom-" + e).value = String(x).slice(0, 20) })
            ;(r.joueurs || []).forEach(function (l, e) { (l || []).forEach(function (j) { ajouterJoueur(e, j, false) }) })
        }
        majPrep()
    }
    document.querySelectorAll('input[name="sd-manches"], input[name="sd-finale"]').forEach(function (r) { r.addEventListener("change", function () { majPrep(); sauver() }) })

    // ---------- Lancement ----------
    function lancer() {
        const equipes = [0, 1].map(function (e) { return { nom: nomEquipe(e), joueurs: joueursDe(e), points: 0, trouvees: 0, vols: 0 } })
        if (equipes.some(function (q) { return !q.joueurs.length })) return
        sauver()
        sd = {
            partie: Date.now() % 1000000, seq: 0,
            equipes: equipes,
            multis: MULTIS[nbManches()] || MULTIS[4],
            finale: avecFinale(),
            mi: -1,
            rot: [Math.floor(Math.random() * equipes[0].joueurs.length), Math.floor(Math.random() * equipes[1].joueurs.length)],
            pioche: melanger(SONDAGE_QUESTIONS.map(function (_, i) { return i })),
            phase: null
        }
        enJeuSD = true
        musique(false)
        if (window.garderEcranAllume) window.garderEcranAllume(true)
        mancheSuivante()
    }
    $("sd-lancer").addEventListener("click", lancer)
    $("sd-rejouer").addEventListener("click", function () { son("lancer"); lancer() })

    function etape() { return sd.partie + "-" + sd.seq }
    function changer(phase) { sd.phase = phase; sd.seq++ }
    function enLigne() { return !!(window.Salle && Salle.actif()) }
    function ici(nom) { return !enLigne() || !estEnLigne(nom) }
    function equipeIci(e) { return sd.equipes[e].joueurs.some(ici) }
    function equipeDe(nom) { for (let e = 0; e < 2; e++) if (sd.equipes[e].joueurs.some(function (n) { return memeNom(n, nom) })) return e; return -1 }
    function multi() { return sd.multis[sd.mi] }
    function signe(e) { return SYMBOLES[e].signe }
    function nomAvecSigne(e) { return signe(e) + " " + sd.equipes[e].nom }

    function tirer() {
        if (!sd.pioche.length) sd.pioche = melanger(SONDAGE_QUESTIONS.map(function (_, i) { return i }))
        const b = SONDAGE_QUESTIONS[sd.pioche.pop()]
        return {
            q: b.q,
            reponses: b.r.map(function (x) { const alts = x[0].split("|"); return { texte: alts[0], alts: alts, points: x[1] } })
        }
    }

    // ---------- Une manche ----------
    function mancheSuivante() {
        sd.mi++
        if (sd.mi >= sd.multis.length) { apresManches(); return }
        sd.q = tirer()
        sd.revele = sd.q.reponses.map(function () { return false })
        sd.parQui = sd.q.reponses.map(function () { return -1 })   // équipe qui a trouvé chaque réponse
        sd.banque = 0
        sd.erreurs = 0
        sd.main = -1
        sd.retour = null
        sd.echec = null
        sd.vol = null
        sd.resultat = null
        sd.refus = []      // réponses refusées par le jeu, corrigeables en fin de manche
        sd.duel = {
            joueurs: [0, 1].map(function (e) { return sd.equipes[e].joueurs[sd.rot[e] % sd.equipes[e].joueurs.length] }),
            buzz: -1, essais: [], tour: -1
        }
        sd.rot[0]++; sd.rot[1]++
        changer("manche")
        afficherManche()
    }
    function libelleMulti(m) { return m === 1 ? "Points simples" : (m === 2 ? "Points doubles" : "Points triples") }
    function afficherManche() {
        $("sd-manche-num").textContent = "Manche " + (sd.mi + 1) + " sur " + sd.multis.length
        $("sd-manche-multi").textContent = libelleMulti(multi())
        $("sd-manche-multi").classList.toggle("fort", multi() > 1)
        remplirDuel($("sd-manche-duel"))
        rendreScores($("sd-manche-scores"))
        const tousIci = sd.duel.joueurs.every(ici)
        $("sd-manche-consigne").textContent = tousIci
            ? "Face-à-face : posez le téléphone entre vous deux. Le premier qui buzze répond."
            : "Face-à-face : chacun buzze sur son téléphone dès que la question s'affiche."
        afficher("ecran-sd-manche")
    }
    function remplirDuel(el) {
        el.textContent = ""
        sd.duel.joueurs.forEach(function (n, e) {
            if (e) { const v = document.createElement("span"); v.className = "sd-contre"; v.textContent = "contre"; el.appendChild(v) }
            const s = document.createElement("span"); s.className = "sd-duelliste"
            const sy = document.createElement("span"); sy.className = "symbole " + SYMBOLES[e].couleur; sy.textContent = SYMBOLES[e].signe; sy.setAttribute("aria-hidden", "true")
            s.appendChild(sy); s.append(" " + n)
            el.appendChild(s)
        })
    }
    $("sd-manche-go").addEventListener("click", function () {
        if (sd.phase !== "manche") return
        changer("duel")
        afficherDuel()
        if (window.Salle && Salle.rapide) Salle.rapide(true)
    })

    // ---------- Le tableau ----------
    function rendreTableau(el, toutVoir) {
        el.textContent = ""
        sd.q.reponses.forEach(function (r, i) {
            const li = document.createElement("li")
            const vu = sd.revele[i] || toutVoir
            li.className = "sd-case" + (sd.revele[i] ? " revele" : (toutVoir ? " devoile" : ""))
            const n = document.createElement("span"); n.className = "sd-case-rang"; n.textContent = i + 1
            const t = document.createElement("span"); t.className = "sd-case-texte"; t.textContent = vu ? r.texte : ""
            const p = document.createElement("span"); p.className = "sd-case-points"; p.textContent = vu ? r.points : ""
            li.appendChild(n); li.appendChild(t); li.appendChild(p)
            el.appendChild(li)
        })
    }
    function revelerCase(i, e) {
        sd.revele[i] = true
        sd.parQui[i] = e
        sd.banque += sd.q.reponses[i].points
        son("trouve")
    }

    // ---------- Face-à-face ----------
    function afficherDuel() {
        $("sd-duel-num").textContent = "Manche " + (sd.mi + 1) + " · " + libelleMulti(multi()).toLowerCase()
        $("sd-duel-q").textContent = sd.q.q
        rendreTableau($("sd-duel-tableau"))
        const d = sd.duel
        const buzz = $("sd-buzz")
        buzz.hidden = d.buzz !== -1
        // Pendant le buzz, le tableau (encore vide) laisse toute la place aux deux buzzers
        $("ecran-sd-duel").classList.toggle("buzz-ouvert", d.buzz === -1 && d.joueurs.some(ici))
        if (d.buzz === -1) {
            // Les boutons buzz : sur ce téléphone, seulement pour ceux qui n'ont pas le leur
            ;[0, 1].forEach(function (e) {
                const b = $("sd-buzz-" + e)
                b.hidden = !ici(d.joueurs[e])
                b.querySelector(".sd-buzz-nom").textContent = d.joueurs[e]
                // Le buzzer du haut est retourné, pour le joueur assis en face (seulement s'il y en a deux ici)
                b.className = "sd-buzz-btn " + SYMBOLES[e].couleur + (e === 0 && d.joueurs.every(ici) ? " retourne" : "")
            })
            const aucun = d.joueurs.every(function (n) { return !ici(n) })
            $("sd-duel-msg").textContent = aucun ? "À vos téléphones : le premier qui buzze répond !" : (d.joueurs.every(ici) ? "Le premier qui touche son buzzer répond !" : "Le premier qui buzze répond !")
        } else {
            const n = d.joueurs[d.tour]
            const derniers = d.essais.map(function (x) { return x.nom + " : « " + x.texte + " » " + (x.idx >= 0 ? "✓ n°" + (x.idx + 1) : "✗") }).join(" · ")
            $("sd-duel-msg").textContent = (d.essais.length ? derniers + " — " : n + " a buzzé ! ") + "À " + n + " de répondre."
        }
        montrerSaisie("sd-duel-saisie", d.buzz !== -1 && ici(d.joueurs[d.tour]), d.joueurs[d.tour] ? d.joueurs[d.tour] + ", ta réponse" : "")
        if (!ecranActif("ecran-sd-duel")) afficher("ecran-sd-duel")
        if (window.diffuserJeu) diffuserJeu()
    }
    function buzzer(e) {
        if (sd.phase !== "duel" || sd.duel.buzz !== -1) return
        sd.duel.buzz = e
        sd.duel.tour = e
        sd.seq++
        if (typeof Sons !== "undefined" && Sons.buzzer) Sons.buzzer()
        animer($("sd-duel-q"), [{ transform: "scale(1)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 260 })
        afficherDuel()
    }
    $("sd-buzz-0").addEventListener("pointerdown", function (ev) { ev.preventDefault(); buzzer(0) })
    $("sd-buzz-1").addEventListener("pointerdown", function (ev) { ev.preventDefault(); buzzer(1) })

    function reponseDuel(texte) {
        const d = sd.duel
        if (sd.phase !== "duel" || d.buzz === -1 || !texte) return
        const e = d.tour
        let idx = trouver(texte, sd.q)
        if (idx >= 0 && sd.revele[idx]) idx = -1   // déjà au tableau : ça ne compte pas
        d.essais.push({ nom: d.joueurs[e], equipe: e, texte: texte, idx: idx })
        if (idx >= 0) revelerCase(idx, e); else { son("erreur"); sd.refus.push({ texte: texte, equipe: e, corrige: -1 }) }
        sd.seq++
        // Le n°1 du tableau donne la main tout de suite
        if (idx === 0) { donnerMain(e); return }
        if (d.essais.length === 1) { d.tour = 1 - e; afficherDuel(); return }
        // Les deux ont répondu : la meilleure réponse (rang le plus petit) l'emporte
        const a = d.essais[0], b = d.essais[1]
        let gagnant
        if (a.idx < 0 && b.idx < 0) gagnant = a.equipe
        else if (a.idx < 0) gagnant = b.equipe
        else if (b.idx < 0) gagnant = a.equipe
        else gagnant = b.idx < a.idx ? b.equipe : a.equipe
        donnerMain(gagnant)
    }
    function donnerMain(e) {
        sd.main = e
        if (sd.revele.every(Boolean)) { finManche(e, "toutes"); return }
        changer("choix")
        setTimeout(afficherChoix, 700)
        afficherDuel()
    }

    // ---------- Jouer ou passer ----------
    function afficherChoix() {
        if (sd.phase !== "choix") return
        $("sd-choix-nom").textContent = ""
        const s = document.createElement("span"); s.className = "symbole " + SYMBOLES[sd.main].couleur; s.textContent = signe(sd.main); s.setAttribute("aria-hidden", "true")
        $("sd-choix-nom").appendChild(s); $("sd-choix-nom").append(" " + sd.equipes[sd.main].nom)
        $("sd-choix-q").textContent = sd.q.q
        rendreTableau($("sd-choix-tableau"))
        const peut = equipeIci(sd.main)
        $("sd-choix-boutons").hidden = !peut
        $("sd-choix-attente").hidden = peut
        $("sd-choix-attente").textContent = sd.equipes[sd.main].nom + " choisit sur ses téléphones…"
        afficher("ecran-sd-choix")
        if (window.diffuserJeu) diffuserJeu()
    }
    function choisir(jouer) {
        if (sd.phase !== "choix") return
        if (!jouer) sd.main = 1 - sd.main
        sd.parole = 0
        changer("plateau")
        son("lancer")
        afficherPlateau()
    }
    $("sd-jouer").addEventListener("click", function () { choisir(true) })
    $("sd-passer").addEventListener("click", function () { choisir(false) })

    // ---------- La main : 3 erreurs maximum ----------
    function quiParle() { const j = sd.equipes[sd.main].joueurs; return j[sd.parole % j.length] }
    function afficherPlateau() {
        const vol = sd.phase === "vol"
        const eq = vol ? 1 - sd.main : sd.main
        $("sd-plateau-equipe").textContent = (vol ? "Vol : " : "") + nomAvecSigne(eq)
        $("sd-plateau-q").textContent = sd.q.q
        rendreTableau($("sd-plateau-tableau"))
        const x = $("sd-erreurs")
        x.textContent = ""
        for (let i = 0; i < 3; i++) { const c = document.createElement("span"); c.className = "sd-croix" + (i < sd.erreurs ? " pleine" : ""); c.textContent = "✕"; x.appendChild(c) }
        $("sd-banque").textContent = sd.banque + (multi() > 1 ? " × " + multi() : "")
        $("sd-plateau-vol").hidden = !vol
        if (vol) $("sd-plateau-vol").textContent = sd.equipes[eq].nom + " peut voler la banque ! Concertez-vous : une seule réponse."
        const r = sd.retour
        $("sd-retour").hidden = !r
        if (r) { $("sd-retour").textContent = r.texte; $("sd-retour").className = "sd-retour " + r.type }
        const parle = vol ? null : quiParle()
        $("sd-parole").textContent = vol ? "Une seule réponse pour " + sd.equipes[eq].nom : "À " + parle + " de répondre"
        montrerSaisie("sd-plateau-saisie", equipeIci(eq), vol ? "La réponse de l'équipe" : parle + ", ta réponse")
        if (!equipeIci(eq)) $("sd-plateau-attente").textContent = sd.equipes[eq].nom + " répond sur ses téléphones…"
        $("sd-plateau-attente").hidden = equipeIci(eq)
        if (!ecranActif("ecran-sd-plateau")) afficher("ecran-sd-plateau")
        if (window.diffuserJeu) diffuserJeu()
    }
    function reponsePlateau(texte, de) {
        if (sd.phase !== "plateau" || !texte) return
        const auteur = de || quiParle()
        const idx = trouver(texte, sd.q)
        if (idx >= 0 && sd.revele[idx]) {
            sd.retour = { type: "deja", texte: "« " + texte + " » : déjà au tableau, une autre !" }
        } else if (idx >= 0) {
            revelerCase(idx, sd.main)
            sd.retour = { type: "ok", texte: "« " + texte + " » : n°" + (idx + 1) + ", " + sd.q.reponses[idx].points + " personnes ✓" }
            sd.parole++
            if (sd.revele.every(Boolean)) { sd.seq++; finManche(sd.main, "toutes"); return }
        } else {
            sd.erreurs++
            son("erreur")
            sd.retour = { type: "non", texte: "« " + texte + " » : pas au tableau ✕" }
            sd.refus.push({ texte: texte, equipe: sd.main, corrige: -1 })
            sd.parole++
            if (sd.erreurs >= 3) { changer("vol"); afficherPlateau(); return }
        }
        sd.seq++
        afficherPlateau()
    }

    function reponseVol(texte) {
        if (sd.phase !== "vol" || !texte) return
        const voleurs = 1 - sd.main
        const idx = trouver(texte, sd.q)
        sd.vol = { texte: texte, idx: idx >= 0 && !sd.revele[idx] ? idx : -1 }
        if (sd.vol.idx >= 0) { revelerCase(idx, voleurs); finManche(voleurs, "vol") }
        else { son("erreur"); sd.refus.push({ texte: texte, equipe: voleurs, corrige: -1 }); finManche(sd.main, "volRate") }
    }

    // ---------- Saisie sur ce téléphone ----------
    function montrerSaisie(id, visible, libelle) {
        const z = $(id)
        const etait = !z.hidden
        z.hidden = !visible
        if (!visible) return
        z.querySelector(".sd-saisie-libelle").textContent = libelle
        const champ = z.querySelector("input")
        if (z.dataset.etape !== etape()) { z.dataset.etape = etape(); champ.value = "" }
        if (!etait) setTimeout(function () { try { champ.focus({ preventScroll: true }) } catch (e) { } }, 60)
    }
    function brancherSaisie(id, action) {
        const z = $(id), champ = z.querySelector("input"), b = z.querySelector("button")
        const envoyer = function () {
            const t = champ.value.trim().slice(0, 60)
            if (!t) { champ.focus(); return }
            champ.value = ""
            action(t)
        }
        b.addEventListener("click", envoyer)
        champ.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); envoyer() } })
    }
    brancherSaisie("sd-duel-saisie", function (t) { reponseDuel(t) })
    brancherSaisie("sd-plateau-saisie", function (t) { if (sd.phase === "vol") reponseVol(t); else reponsePlateau(t) })

    // ---------- Fin de manche ----------
    function finManche(e, raison) {
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        const gain = sd.banque * multi()
        sd.equipes[e].points += gain
        sd.equipes.forEach(function (q, k) { q.trouvees += sd.parQui.filter(function (x) { return x === k }).length })
        if (raison === "vol") sd.equipes[e].vols++
        const titre = raison === "vol" ? "Vol réussi !" : (raison === "volRate" ? "Vol raté !" : (raison === "toutes" ? "Tableau complet !" : "Manche gagnée"))
        const detail = raison === "vol" ? "« " + sd.vol.texte + " » était au tableau : " + sd.equipes[e].nom + " rafle la banque."
            : (raison === "volRate" ? "« " + sd.vol.texte + " » n'était pas au tableau : la banque reste à " + sd.equipes[e].nom + "."
                : sd.equipes[e].nom + " a trouvé toutes les réponses.")
        sd.resultat = { equipe: e, gain: gain, titre: titre, detail: detail, raison: raison }
        changer("resultat")
        afficherResultat()
    }
    function afficherResultat() {
        const r = sd.resultat
        $("sd-res-num").textContent = "Manche " + (sd.mi + 1) + " sur " + sd.multis.length
        $("sd-res-titre").textContent = r.titre
        $("sd-res-equipe").textContent = nomAvecSigne(r.equipe)
        $("sd-res-gain").textContent = "+" + r.gain + " points" + (multi() > 1 ? " (" + sd.banque + " × " + multi() + ")" : "")
        $("sd-res-detail").textContent = r.detail
        $("sd-res-q").textContent = sd.q.q
        rendreTableau($("sd-res-tableau"), true)
        rendreRefus()
        rendreScores($("sd-res-scores"))
        const derniere = sd.mi === sd.multis.length - 1
        $("sd-suivant").textContent = derniere ? (sd.finale && leader() >= 0 ? "Place à la finale" : "Voir le classement final") : "Manche suivante"
        afficher("ecran-sd-resultat")
        if (r.raison === "vol" || r.raison === "toutes") confettis()
    }
    $("sd-suivant").addEventListener("click", function () { if (sd && sd.phase === "resultat") mancheSuivante() })

    // ---------- Corriger le jeu en fin de manche (le tableau est visible de tous) ----------
    let refusOuvert = -1
    function rendreRefus() {
        const z = $("sd-res-refus")
        z.textContent = ""
        const liste = sd.refus || []
        $("sd-res-refus-bloc").hidden = !liste.length
        if (!liste.length) return
        liste.forEach(function (r, k) {
            const peut = equipeIci(1 - r.equipe) && (r.corrige >= 0 || sd.revele.some(function (x) { return !x }))
            const li = document.createElement("li")
            li.className = "sd-refus" + (r.corrige >= 0 ? " corrige" : "")
            const t = document.createElement("p"); t.className = "sd-refus-texte"
            t.textContent = signe(r.equipe) + " « " + r.texte + " » " + (r.corrige >= 0 ? "→ " + sd.q.reponses[r.corrige].texte + " ✓ (+" + sd.q.reponses[r.corrige].points * multi() + ")" : "✕")
            li.appendChild(t)
            if (peut) {
                const b = document.createElement("button"); b.type = "button"; b.className = "sd-refus-btn"
                b.textContent = r.corrige >= 0 ? "Annuler" : (refusOuvert === k ? "Fermer" : "C'était au tableau")
                b.addEventListener("click", function () {
                    if (r.corrige >= 0) { corrigerRefus(k, -1); return }
                    refusOuvert = refusOuvert === k ? -1 : k
                    son("clic"); rendreRefus()
                })
                li.appendChild(b)
                if (refusOuvert === k && r.corrige < 0) {
                    const ch = document.createElement("div"); ch.className = "sd-refus-choix"
                    const p = document.createElement("p"); p.className = "sd-refus-aide"; p.textContent = "Ça correspond à quelle réponse ?"
                    ch.appendChild(p)
                    sd.q.reponses.forEach(function (rep, i) {
                        if (sd.revele[i]) return
                        const c = document.createElement("button"); c.type = "button"; c.className = "sig-puce"
                        c.textContent = rep.texte + " (" + rep.points + ")"
                        c.addEventListener("click", function () { corrigerRefus(k, i) })
                        ch.appendChild(c)
                    })
                    li.appendChild(ch)
                }
            }
            z.appendChild(li)
        })
        const qui = [0, 1].filter(function (e) { return liste.some(function (r) { return r.equipe === 1 - e }) && equipeIci(e) })
        $("sd-res-refus-aide").textContent = qui.length ? "Le jeu a refusé une réponse qui était au tableau ? L'équipe adverse peut la valider." : "Seule l'équipe adverse peut valider une réponse refusée (depuis ses téléphones)."
    }
    function corrigerRefus(k, i) {
        if (!sd || sd.phase !== "resultat") return
        const r = sd.refus[k]
        if (!r) return
        const m = multi()
        if (i < 0) {
            if (r.corrige < 0) return
            const a = r.corrige
            sd.equipes[r.equipe].points -= sd.q.reponses[a].points * m
            sd.equipes[r.equipe].trouvees--
            sd.revele[a] = false
            sd.parQui[a] = -1
            r.corrige = -1
            son("clic")
        } else {
            if (r.corrige >= 0 || sd.revele[i] || !sd.q.reponses[i]) return
            sd.revele[i] = true
            sd.parQui[i] = r.equipe
            r.corrige = i
            sd.equipes[r.equipe].points += sd.q.reponses[i].points * m
            sd.equipes[r.equipe].trouvees++
            son("trouve")
        }
        refusOuvert = -1
        sd.seq++
        rendreTableau($("sd-res-tableau"), true)
        rendreRefus()
        rendreScores($("sd-res-scores"))
        if (window.diffuserJeu) diffuserJeu()
    }

    function leader() {
        const a = sd.equipes[0].points, b = sd.equipes[1].points
        return a === b ? -1 : (a > b ? 0 : 1)
    }
    function apresManches() {
        if (sd.finale && leader() >= 0) preparerFinale()
        else terminer()
    }

    // ---------- La finale ----------
    function preparerFinale() {
        const e = leader()
        const j = sd.equipes[e].joueurs
        const debut = sd.rot[e] % j.length
        sd.fin = {
            equipe: e,
            joueurs: [j[debut], j[(debut + 1) % j.length]],
            questions: [0, 1, 2, 3, 4].map(function () { return tirer() }),
            passage: 0, qi: 0,
            reponses: [[], []],   // pour chaque passage : { texte, idx, points } par question
            enCours: false, total: 0
        }
        changer("finale")
        afficherFinale()
    }
    function afficherFinale() {
        const f = sd.fin
        const n = f.joueurs[f.passage]
        const memeJoueur = f.joueurs[0] === f.joueurs[1]
        $("sd-fin-equipe").textContent = nomAvecSigne(f.equipe)
        $("sd-fin-joueur").textContent = n
        $("sd-fin-total").textContent = f.total + " / " + OBJECTIF_FINALE
        const pret = !f.enCours && !f.bilan
        $("sd-fin-intro").hidden = !pret
        if (pret) {
            $("sd-fin-consigne").textContent = f.passage === 0
                ? "5 questions, " + DUREES_FINALE[0] + " secondes. Réponds vite, touche « Passer » si tu sèches. Objectif : " + OBJECTIF_FINALE + " points à deux passages."
                : (memeJoueur ? "Deuxième passage : mêmes questions, " + DUREES_FINALE[1] + " secondes. Interdit de redonner la même réponse !" : n + " arrive (sans avoir entendu " + f.joueurs[0] + ") : mêmes questions, " + DUREES_FINALE[1] + " secondes. Si une réponse est déjà prise : « Déjà dit ! », il faut en trouver une autre.")
            $("sd-fin-go").hidden = !ici(n)
            $("sd-fin-attente").hidden = ici(n)
            $("sd-fin-attente").textContent = n + " lance sur son téléphone…"
        }
        $("sd-fin-jeu").hidden = !f.enCours
        if (f.enCours) {
            const q = f.questions[f.qi]
            $("sd-fin-q").textContent = (f.qi + 1) + "/5 · " + q.q
            const dots = $("sd-fin-points")
            dots.textContent = ""
            f.questions.forEach(function (_, i) { const s = document.createElement("span"); const r = f.reponses[f.passage][i]; s.className = "sd-point" + (i === f.qi ? " actuel" : "") + (r ? (r.idx >= 0 ? " ok" : " rate") : ""); dots.appendChild(s) })
            $("sd-fin-retour").textContent = f.retour || ""
            montrerSaisie("sd-fin-saisie", ici(n), n + ", ta réponse")
            $("sd-fin-passer").hidden = !ici(n)
            $("sd-fin-jeu-attente").hidden = ici(n)
            $("sd-fin-jeu-attente").textContent = n + " répond sur son téléphone…"
        }
        $("sd-fin-bilan").hidden = !f.bilan
        if (f.bilan) {
            const l = $("sd-fin-liste")
            l.textContent = ""
            f.questions.forEach(function (q, i) {
                const li = document.createElement("li")
                const t = document.createElement("p"); t.className = "sd-fin-ligne-q"; t.textContent = q.q
                li.appendChild(t)
                ;[0, 1].forEach(function (p) {
                    if (p > f.passage) return
                    const r = f.reponses[p][i]
                    const d = document.createElement("p"); d.className = "sd-fin-ligne-r" + (r && r.idx >= 0 ? " ok" : "")
                    d.textContent = (r ? (r.texte || "—") : "—") + "  ·  " + (r ? r.points : 0)
                    li.appendChild(d)
                })
                l.appendChild(li)
            })
            const fini = f.passage === 1
            $("sd-fin-bilan-titre").textContent = fini ? (f.total >= OBJECTIF_FINALE ? "JACKPOT ! " + f.total + " points" : f.total + " points… raté de peu !") : f.joueurs[0] + " : " + f.total + " points"
            $("sd-fin-suite").textContent = fini ? "Voir le classement final" : "Au tour de " + f.joueurs[1]
            if (fini && f.total >= OBJECTIF_FINALE) confettis()
        }
        if (!ecranActif("ecran-sd-finale")) afficher("ecran-sd-finale")
        if (window.diffuserJeu) diffuserJeu()
    }
    function lancerFinale() {
        const f = sd.fin
        if (!f || f.enCours || f.bilan) return
        f.enCours = true
        f.qi = 0
        f.retour = ""
        f.passes = []
        sd.seq++
        son("lancer")
        lancerChrono(DUREES_FINALE[f.passage] * 1000)
        if (window.Salle && Salle.rapide) Salle.rapide(true)
        afficherFinale()
    }
    $("sd-fin-go").addEventListener("click", lancerFinale)
    function questionSuivanteFinale() {
        const f = sd.fin
        const restantes = f.questions.map(function (_, i) { return i }).filter(function (i) { return !f.reponses[f.passage][i] })
        if (!restantes.length) { finPassage(); return }
        // On avance ; les questions passées reviennent à la fin
        const apres = restantes.filter(function (i) { return i > f.qi })
        f.qi = apres.length ? apres[0] : restantes[0]
        sd.seq++
        afficherFinale()
    }
    function reponseFinale(texte) {
        const f = sd.fin
        if (!f || !f.enCours || !texte) return
        const q = f.questions[f.qi]
        const idx = trouver(texte, q)
        // Même réponse que le premier passage : « Déjà dit ! », il faut en donner une autre
        if (f.passage === 1 && idx >= 0 && f.reponses[0][f.qi] && f.reponses[0][f.qi].idx === idx) {
            f.retour = "« " + texte + " » : déjà dit ! Une autre."
            son("erreur")
            sd.seq++
            afficherFinale()
            return
        }
        const pts = idx >= 0 ? q.reponses[idx].points : 0
        f.reponses[f.passage][f.qi] = { texte: texte, idx: idx, points: pts }
        f.total += pts
        f.retour = idx >= 0 ? "« " + texte + " » : " + pts + " ✓" : "« " + texte + " » : 0"
        if (idx >= 0) son("trouve"); else son("clic")
        questionSuivanteFinale()
    }
    function passerFinale() {
        const f = sd.fin
        if (!f || !f.enCours) return
        const restantes = f.questions.map(function (_, i) { return i }).filter(function (i) { return !f.reponses[f.passage][i] })
        if (restantes.length <= 1) { f.reponses[f.passage][f.qi] = { texte: "", idx: -1, points: 0 }; finPassage(); return }
        f.retour = "Passée : elle reviendra."
        questionSuivanteFinale()
    }
    $("sd-fin-passer").addEventListener("click", passerFinale)
    brancherSaisie("sd-fin-saisie", function (t) { reponseFinale(t) })
    function finPassage() {
        const f = sd.fin
        arreterChrono()
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        f.questions.forEach(function (_, i) { if (!f.reponses[f.passage][i]) f.reponses[f.passage][i] = { texte: "", idx: -1, points: 0 } })
        f.enCours = false
        f.bilan = true
        sd.seq++
        son(f.passage === 1 && f.total >= OBJECTIF_FINALE ? "victoire" : "fin-manche")
        afficherFinale()
    }
    $("sd-fin-suite").addEventListener("click", function () {
        const f = sd.fin
        if (!f || !f.bilan) return
        if (f.passage === 0) { f.passage = 1; f.bilan = false; f.retour = ""; sd.seq++; afficherFinale(); return }
        terminer()
    })

    // ---------- Chrono de la finale ----------
    function lancerChrono(ms) {
        clearInterval(chronoSD.minuteur)
        chronoSD.total = ms
        chronoSD.fin = Date.now() + ms
        chronoSD.finServeur = window.Salle ? Salle.versServeur(chronoSD.fin) : 0
        chronoSD.actif = true
        chronoSD.minuteur = setInterval(tic, 200)
        tic()
    }
    function arreterChrono() { clearInterval(chronoSD.minuteur); chronoSD.actif = false }
    function tic() {
        const reste = Math.max(0, chronoSD.fin - Date.now())
        const s = Math.ceil(reste / 1000)
        const c = $("sd-fin-chrono")
        if (c.textContent !== String(s)) { c.textContent = s; c.classList.toggle("urgent", s <= 5); if (s <= 5 && s > 0) son("tic") }
        $("sd-fin-barre").style.width = (100 * reste / chronoSD.total) + "%"
        if (reste <= 0 && sd && sd.fin && sd.fin.enCours) finPassage()
    }
    enregistrerPause({
        geler: function () {
            if (!chronoSD.actif || !ecranActif("ecran-sd-finale")) return null
            const reste = Math.max(0, chronoSD.fin - Date.now())
            arreterChrono()
            return reste
        },
        relancer: function (reste) { const t = chronoSD.total; lancerChrono(reste); chronoSD.total = t }
    })

    // ---------- Scores ----------
    function classement() {
        return sd.equipes.map(function (q) {
            const d = [q.trouvees + (q.trouvees > 1 ? " réponses trouvées" : " réponse trouvée")]
            if (q.vols) d.push(q.vols + (q.vols > 1 ? " vols" : " vol"))
            return { nom: q.nom, points: q.points, detail: d.join(" · ") }
        })
    }
    function rendreScores(ol) { rendreClassementJoueurs(ol, classement(), false) }

    // ---------- Fin de partie ----------
    function terminer() {
        enJeuSD = false
        arreterChrono()
        changer("fin")
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        if (window.garderEcranAllume) window.garderEcranAllume(false)
        const gagnants = rendreClassementJoueurs($("sd-fin-classement"), classement(), true)
        const noms = gagnants.map(function (i) { return sd.equipes[i].nom })
        $("sd-fin-titre").textContent = noms.length > 1 ? "Égalité parfaite" : noms[0] + " gagne"
        const f = sd.fin
        $("sd-fin-sous-titre").textContent = f ? (f.total >= OBJECTIF_FINALE ? "Et le jackpot en finale : " + f.total + " points !" : "Finale : " + f.total + " points sur " + OBJECTIF_FINALE + ".") : (noms.length > 1 ? "Personne n'a départagé les deux équipes." : "")
        const pts = sd.equipes.map(function (q) { return q.points })
        const rangs = pts.map(function (p) { return 1 + pts.filter(function (x) { return x > p }).length })
        const titres = []
        if (f && f.total >= OBJECTIF_FINALE) titres.push({ titre: "Jackpot", noms: f.joueurs[0] === f.joueurs[1] ? [f.joueurs[0]] : f.joueurs.slice(), detail: f.total + " points en finale" })
        const voleurs = sd.equipes.filter(function (q) { return q.vols }).sort(function (a, b) { return b.vols - a.vols })
        if (voleurs.length && (voleurs.length === 1 || voleurs[0].vols > voleurs[1].vols)) titres.push({ titre: "Les Voleurs", noms: voleurs[0].joueurs.slice(), detail: voleurs[0].vols + (voleurs[0].vols > 1 ? " vols réussis" : " vol réussi") })
        finSoiree("sondage", { type: "equipes", equipes: sd.equipes.map(function (q, i) { return { noms: q.joueurs.slice(), rang: rangs[i] } }), titres: titres }, "ecran-sd-fin")
        afficher("ecran-sd-fin")
        setTimeout(function () { confettis(); son("victoire", { ensuite: function () { musique(true) } }) }, reduit ? 0 : 500)
    }

    // ---------- Mode soirée et parties en ligne ----------
    function infoEquipe(e) { const q = sd.equipes[e]; return { nom: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur } }
    function scoresPublics() {
        const pts = sd.equipes.map(function (q) { return q.points })
        return sd.equipes.map(function (q, e) { return { equipe: q.nom, noms: q.joueurs, signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur, points: q.points, rang: 1 + pts.filter(function (x) { return x > q.points }).length } })
            .sort(function (a, b) { return b.points - a.points })
    }
    function tableauPublic(toutVoir) {
        return sd.q.reponses.map(function (r, i) { return sd.revele[i] || toutVoir ? { texte: r.texte, points: r.points, trouve: sd.revele[i] } : null })
    }

    JEUX_SOIREE.sondage = {
        enLigne: function (ecran) {
            if (!sd || !sd.phase || ecran === "ecran-sd-config" || ecran === "ecran-sd-regles") {
                const eq = [0, 1].map(function (e) { return { nom: nomEquipe(e), noms: joueursDe(e), signe: SYMBOLES[e].signe, couleur: SYMBOLES[e].couleur } })
                return { public: { phase: "preparation", equipes: eq } }
            }
            const p = {
                phase: sd.phase, etape: etape(),
                manche: { num: sd.mi + 1, total: sd.multis.length, multi: multi() },
                equipes: sd.equipes.map(function (_, e) { return infoEquipe(e) }),
                scores: scoresPublics()
            }
            if (sd.phase !== "finale" && sd.phase !== "fin" && sd.q) {
                p.question = sd.q.q
                p.tableau = tableauPublic(sd.phase === "resultat")
                p.banque = sd.banque
                p.duel = { joueurs: sd.duel.joueurs, buzz: sd.duel.buzz, tour: sd.duel.tour, essais: sd.duel.essais }
                p.main = sd.main
                p.erreurs = sd.erreurs
                p.parole = sd.phase === "plateau" ? quiParle() : null
                p.retour = sd.retour
                p.refus = sd.phase === "resultat" ? sd.refus.map(function (r) { return { texte: r.texte, equipe: r.equipe, corrige: r.corrige } }) : null
                p.reponsesRestantes = sd.phase === "resultat" ? sd.q.reponses.map(function (r, i) { return sd.revele[i] ? null : { i: i, texte: r.texte, points: r.points } }).filter(Boolean) : null
                p.resultat = sd.phase === "resultat" ? sd.resultat : null
            }
            if (sd.phase === "finale" && sd.fin) {
                const f = sd.fin
                p.finale = {
                    equipe: f.equipe, joueur: f.joueurs[f.passage], passage: f.passage, enCours: f.enCours, bilan: !!f.bilan,
                    qi: f.qi, question: f.enCours ? f.questions[f.qi].q : null, retour: f.retour || "",
                    total: f.total, objectif: OBJECTIF_FINALE,
                    finServeur: f.enCours && chronoSD.actif ? chronoSD.finServeur : null,
                    faites: f.reponses[f.passage].map(function (r) { return r ? (r.idx >= 0 ? 1 : -1) : 0 }),
                    // Le détail des réponses n'est montré qu'au bilan
                    liste: f.bilan ? f.questions.map(function (q, i) { return { q: q.q, r: [0, 1].filter(function (k) { return k <= f.passage }).map(function (k) { const r = f.reponses[k][i]; return r ? { texte: r.texte, points: r.points, ok: r.idx >= 0 } : null }) } }) : null
                }
            }
            if (sd.phase === "fin") p.fin = { titre: $("sd-fin-titre").textContent, detail: $("sd-fin-sous-titre").textContent }
            return { public: p, prives: {} }
        },
        surMessage: function (type, de, d) {
            if (type !== "sd" || !d || !sd || d.etape !== etape()) return
            const a = d.a, e = equipeDe(de)
            if (e < 0) return
            const texte = String(d.texte || "").trim().slice(0, 60)
            // Chacun n'agit que quand c'est à lui (pas de sabotage)
            if (a === "buzz" && sd.phase === "duel" && sd.duel.buzz === -1 && memeNom(sd.duel.joueurs[e], de)) buzzer(e)
            else if (a === "rep" && sd.phase === "duel" && sd.duel.buzz !== -1 && memeNom(sd.duel.joueurs[sd.duel.tour], de)) reponseDuel(texte)
            else if (a === "choix" && sd.phase === "choix" && e === sd.main) choisir(d.v === "jouer")
            else if (a === "rep" && sd.phase === "plateau" && e === sd.main) reponsePlateau(texte, de)
            else if (a === "rep" && sd.phase === "vol" && e === 1 - sd.main) reponseVol(texte)
            else if (a === "corriger" && sd.phase === "resultat" && sd.refus[d.k] && e === 1 - sd.refus[d.k].equipe) corrigerRefus(parseInt(d.k, 10), parseInt(d.i, 10))
            else if (sd.phase === "finale" && sd.fin && memeNom(sd.fin.joueurs[sd.fin.passage], de)) {
                if (a === "go") lancerFinale()
                else if (a === "rep") reponseFinale(texte)
                else if (a === "passer") passerFinale()
            }
        },
        remplir: function (equipes) {
            for (let e = 0; e < 2; e++) if ($("sd-joueurs-" + e)) $("sd-joueurs-" + e).textContent = ""
            const l = [[], []]
            ;(equipes || []).forEach(function (noms, k) { (noms || []).forEach(function (n) { l[k % 2].push(n) }) })
            l.forEach(function (noms, e) { if (e < 2) (noms || []).forEach(function (j) { ajouterJoueur(e, j, false) }) })
            majPrep(); sauver()
        },
        presents: tousLesJoueurs,
        ajouter: function (nom) { if (ajouterJoueur(joueursDe(0).length <= joueursDe(1).length ? 0 : 1, nom, true)) sauver() },
        nbEquipes: function () { return 2 }
    }

    window.abandonnerSondage = function () {
        if (!enJeuSD) return
        enJeuSD = false
        arreterChrono()
        if (window.Salle && Salle.rapide) Salle.rapide(false)
        if (window.garderEcranAllume) window.garderEcranAllume(false)
    }
    // Pour les tests : la reconnaissance des réponses
    window.__sondageTrouver = function (saisie, qi) { const b = SONDAGE_QUESTIONS[qi]; return trouver(saisie, { reponses: b.r.map(function (x) { const alts = x[0].split("|"); return { texte: alts[0], alts: alts, points: x[1] } }) }) }

    charger()
})()
