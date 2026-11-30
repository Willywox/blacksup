// =========================================================
// LE MYTHO — le conteur reçoit un thème et une consigne secrète (vérité ou mytho).
// Bonne réponse : +1. Le conteur gagne +1 par personne piégée.
// =========================================================

;(function () {

    const CLE_MY = "blacksup-mytho"
    let my = null      // { joueurs:[{nom,points,pieges,devines}], ordre:[i], position, themes, mytho, theme, votes:{} }
    let enJeuMY = false

    const liste = listeJoueurs({
        puces: $("my-joueurs"), champ: $("my-champ"), bouton: $("my-ajouter"), aide: $("my-aide"),
        min: 3, max: 12, cle: CLE_MY,
        auChangement: function (n) {
            $("my-compte").textContent = n ? "· " + n : ""
            $("my-lancer").disabled = n < 3
        }
    })
    function tours() { const r = document.querySelector('input[name="my-tours"]:checked'); return r ? parseInt(r.value, 10) : 2 }
    ;(function () {
        try { const r = JSON.parse(memoire(CLE_MY) || "null"); if (r && r.tours) { const el = document.getElementById("my-tours" + r.tours); if (el) el.checked = true } } catch (e) {}
    })()
    function sauverReglages() {
        let r = {}
        try { r = JSON.parse(memoire(CLE_MY) || "{}") || {} } catch (e) { r = {} }
        r.tours = tours()
        memoire(CLE_MY, JSON.stringify(r))
    }
    document.querySelectorAll('input[name="my-tours"]').forEach(function (r) { r.addEventListener("change", sauverReglages) })

    function lancer() {
        const noms = liste.noms()
        if (noms.length < 3) return
        liste.sauver(); sauverReglages()
        const ordre = []
        const base = melanger(noms.map(function (_, i) { return i }))
        for (let t = 0; t < tours(); t++) base.forEach(function (i) { ordre.push(i) })
        my = {
            joueurs: noms.map(function (n) { return { nom: n, points: 0, pieges: 0, devines: 0 } }),
            ordre: ordre,
            position: 0,
            themes: melanger((modeAdulte ? MYTHO_THEMES_ADULTES : MYTHO_THEMES).slice()),
        }
        enJeuMY = true
        musique(false)
        if (window.garderEcranAllume) window.garderEcranAllume(true)
        preparerSecret()
    }
    $("my-lancer").addEventListener("click", lancer)
    $("my-rejouer").addEventListener("click", function () { son("lancer"); lancer() })

    function conteur() { return my.joueurs[my.ordre[my.position]] }
    function tirerTheme() {
        if (!my.themes.length) my.themes = melanger((modeAdulte ? MYTHO_THEMES_ADULTES : MYTHO_THEMES).slice())
        my.theme = my.themes.pop()
        $("my-sec-theme").textContent = my.theme
    }

    // ---------- Consigne secrète ----------
    function preparerSecret() {
        my.mytho = Math.random() < .5
        tirerTheme()
        $("my-sec-numero").textContent = "Histoire " + (my.position + 1) + " sur " + my.ordre.length
        $("my-sec-nom").textContent = conteur().nom
        const c = $("my-consigne")
        c.textContent = ""
        const t = document.createElement("span")
        const e = document.createElement("small")
        if (my.mytho) {
            t.className = "fort"
            t.textContent = "Raconte un mytho"
            e.textContent = "Invente une histoire de A à Z, et rends-la crédible."
        } else {
            t.textContent = "Dis la vérité"
            e.textContent = "Raconte une histoire vraie… mais fais douter tout le monde."
        }
        c.appendChild(t); c.appendChild(e)
        $("my-carte").classList.remove("visible", "vu")
        $("my-vu").disabled = true
        const enLigneMY = carteEnLigne($("my-carte"), conteur().nom, conteur().nom + " voit sa consigne sur son téléphone", $("my-vu"))
        $("my-sec-etiquette").textContent = enLigneMY ? "Au tour de" : "Passe le téléphone à"
        $("my-vu").textContent = enLigneMY ? "Lancer à sa place" : "C'est vu, je raconte"
        $("my-vu").classList.toggle("btn-or", !enLigneMY); $("my-vu").classList.toggle("btn-contour", enLigneMY)
        afficher("ecran-my-secret")
    }
    carteAMaintenir($("my-carte"), function () { $("my-vu").disabled = false })
    $("my-autre").addEventListener("click", function () {
        son("clic")
        tirerTheme()
        animer($("my-sec-theme"), [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "ease-out" })
    })

    // ---------- Le récit ----------
    $("my-vu").addEventListener("click", function () {
        $("my-recit-numero").textContent = "Histoire " + (my.position + 1) + " sur " + my.ordre.length
        $("my-recit-nom").textContent = conteur().nom
        $("my-recit-theme").textContent = my.theme
        afficher("ecran-my-recit")
    })

    // ---------- Le vote ----------
    $("my-vers-vote").addEventListener("click", function () {
        my.votes = {}
        my.votesTel = {}
        my.boutons = {}
        const grille = $("my-grille")
        grille.textContent = ""
        my.joueurs.forEach(function (j, i) {
            if (i === my.ordre[my.position]) return
            const b = document.createElement("button")
            b.type = "button"
            b.className = "choix-vote"
            b.textContent = j.nom
            b.setAttribute("aria-pressed", "false")
            b.style.animationDelay = (0.1 + grille.children.length * 0.04) + "s"
            my.boutons[i] = b
            // Un joueur connecté vote en secret sur son téléphone
            if (estEnLigne(j.nom)) { b.disabled = true; b.classList.add("vote-tel"); b.textContent = j.nom + " · vote sur son téléphone…" }
            b.addEventListener("click", function () {
                if (my.votesTel[i]) return
                my.votes[i] = !my.votes[i]
                b.setAttribute("aria-pressed", my.votes[i] ? "true" : "false")
                majBouton()
            })
            grille.appendChild(b)
        })
        majBouton()
        afficher("ecran-my-vote")
    })
    function majBouton() {
        const n = Object.keys(my.votes).filter(function (k) { return my.votes[k] }).length
        const attente = Object.keys(my.boutons || {}).filter(function (i) { return my.boutons[i].classList.contains("vote-tel") && !my.votesTel[i] }).length
        $("my-reveler").textContent = attente ? "En attente de " + attente + (attente > 1 ? " votes" : " vote") + " (révéler quand même)" : (n === 0 ? "Tout le monde a dit vrai" : "Révéler la vérité")
    }
    function voteTelephone(de, d) {
        if (!document.getElementById("ecran-my-vote").classList.contains("actif") || !d || d.position !== my.position) return
        const i = my.joueurs.findIndex(function (j) { return j.nom.toLowerCase() === String(de).toLowerCase() })
        if (i < 0 || i === my.ordre[my.position] || my.votesTel[i] || !my.boutons[i]) return
        my.votesTel[i] = true
        my.votes[i] = !!d.mytho
        const b = my.boutons[i]
        b.textContent = my.joueurs[i].nom + " · a voté ✓"
        b.classList.add("a-vote")
        son("clic")
        majBouton()
        if (window.diffuserJeu) diffuserJeu()
    }

    // ---------- Résultat ----------
    function joueursPourClassement() {
        return my.joueurs.map(function (j) {
            return { nom: j.nom, points: j.points, detail: j.devines + (j.devines > 1 ? " bonnes réponses" : " bonne réponse") + " · " + j.pieges + (j.pieges > 1 ? " piégés" : " piégé") }
        })
    }

    $("my-reveler").addEventListener("click", function () {
        const c = my.ordre[my.position]
        const conteurJ = my.joueurs[c]
        const justes = [], pieges = []
        my.joueurs.forEach(function (j, i) {
            if (i === c) return
            const aDitMytho = !!my.votes[i]
            if (aDitMytho === my.mytho) { j.points++; j.devines++; justes.push(j.nom) }
            else pieges.push(j.nom)
        })
        conteurJ.points += pieges.length
        conteurJ.pieges += pieges.length

        $("my-res-surtitre").textContent = conteurJ.nom + " · histoire " + (my.position + 1)
        const v = $("my-res-verdict")
        v.className = "role-revele " + (my.mytho ? "mytho" : "vrai")
        v.textContent = my.mytho ? "Un mytho !" : "La vérité !"
        v.style.animation = "none"; void v.offsetWidth; v.style.animation = ""

        const g = $("my-res-gain")
        g.textContent = ""
        if (pieges.length) {
            g.append(conteurJ.nom + " a piégé " + pieges.length + (pieges.length > 1 ? " personnes " : " personne "))
            const b = document.createElement("b"); b.textContent = "+" + pieges.length; g.appendChild(b)
        } else {
            g.append("Personne ne s'est fait avoir. " + conteurJ.nom + " ne marque rien.")
        }
        son(pieges.length > justes.length ? "trouve" : "clic")
        $("my-res-pieges").textContent = (pieges.length ? "Piégés : " + pieges.join(", ") + ". " : "") + (justes.length ? "Pas dupes : " + justes.join(", ") + "." : "")

        rendreClassementJoueurs($("my-res-classement"), joueursPourClassement(), false)
        $("my-suivant").textContent = my.position === my.ordre.length - 1 ? "Voir le classement final" : "Histoire suivante"
        afficher("ecran-my-resultat")
    })

    $("my-suivant").addEventListener("click", function () {
        my.position++
        if (my.position < my.ordre.length) preparerSecret()
        else terminer()
    })

    // ---------- Fin ----------
    function terminer() {
        enJeuMY = false
        if (window.garderEcranAllume) window.garderEcranAllume(false)
        const gagnants = rendreClassementJoueurs($("my-fin-classement"), joueursPourClassement(), true)
        const noms = gagnants.map(function (i) { return my.joueurs[i].nom })
        $("my-fin-titre").textContent = noms.length > 1 ? noms.join(" & ") : noms[0] + " gagne"
        // Le plus grand menteur : celui qui a piégé le plus de monde
        let menteur = null
        my.joueurs.forEach(function (j) { if (j.pieges > 0 && (!menteur || j.pieges > menteur.pieges)) menteur = j })
        const rois = menteur ? my.joueurs.filter(function (j) { return j.pieges === menteur.pieges }).map(function (j) { return j.nom }) : []
        const nomsRois = rois.length > 1 ? rois.slice(0, -1).join(", ") + " et " + rois[rois.length - 1] : rois[0]
        $("my-fin-sous-titre").textContent = menteur
            ? (rois.length > 1 ? "Rois du mytho : " : "Roi du mytho : ") + nomsRois + ", avec " + menteur.pieges + (menteur.pieges > 1 ? " personnes piégées." : " personne piégée.")
            : "Personne n'a réussi à piéger qui que ce soit. Des saints."
        let devin = 0
        my.joueurs.forEach(function (j) { devin = Math.max(devin, j.devines) })
        const titres = []
        if (menteur) titres.push({ titre: "Le Roi du mytho", noms: my.joueurs.filter(function (j) { return j.pieges === menteur.pieges }).map(function (j) { return j.nom }) })
        if (devin) titres.push({ titre: "Le Détecteur de mensonges", noms: my.joueurs.filter(function (j) { return j.devines === devin }).map(function (j) { return j.nom }) })
        finSoiree("mytho", {
            type: "individuel",
            classement: my.joueurs.map(function (j) { return { nom: j.nom, points: j.points } }),
            titres: titres
        }, "ecran-my-fin")
        afficher("ecran-my-fin")
        setTimeout(function () {
            confettis()
            son("victoire", { ensuite: function () { musique(true) } })
        }, reduit ? 0 : 500)
    }

    JEUX_SOIREE.mytho = {
        enLigne: function (ecran) {
            let phase = { "ecran-my-secret": "secret", "ecran-my-recit": "recit", "ecran-my-vote": "vote", "ecran-my-resultat": "resultat", "ecran-my-fin": "fin" }[ecran] || "preparation"
            if (phase === "preparation" || !my) return { public: { phase: "preparation" } }
            const c = my.ordre[my.position] !== undefined ? conteur() : null
            const prives = {}
            if (c && (phase === "secret" || phase === "recit")) prives[c.nom] = { consigne: my.mytho ? "mytho" : "verite", theme: my.theme }
            return {
                public: {
                    phase: phase,
                    etape: my.position,
                    histoire: (Math.min(my.position, my.ordre.length - 1) + 1) + " / " + my.ordre.length,
                    conteur: c ? c.nom : "",
                    prochain: my.ordre[my.position + 1] !== undefined ? my.joueurs[my.ordre[my.position + 1]].nom : null,
                    theme: my.theme,
                    resultat: phase === "resultat" ? { verdict: $("my-res-verdict").textContent, gain: $("my-res-gain").textContent, detail: $("my-res-pieges").textContent } : null,
                    votants: phase === "vote" ? Object.keys(my.votesTel || {}).map(function (i) { return my.joueurs[i].nom }) : [],
                    position: my.position,
                    fin: phase === "fin" ? { titre: $("my-fin-titre").textContent, detail: $("my-fin-sous-titre").textContent } : null,
                    scores: scoresIndividuels(my.joueurs)
                },
                prives: prives
            }
        },
        surMessage: function (type, de, donnees) {
            if (type === "mytho-vote") { voteTelephone(de, donnees); return }
            if (type === "action" && donnees && donnees.etape === my.position && my.ordre[my.position] !== undefined && memeNom(de, conteur().nom)) {
                if (donnees.action === "go" && ecranActif("ecran-my-secret")) cliquerPour("my-vu")
                if (donnees.action === "vote" && ecranActif("ecran-my-recit")) cliquerPour("my-vers-vote")
                return
            }
            if (type === "theme" && document.getElementById("ecran-my-secret").classList.contains("actif") && conteur().nom.toLowerCase() === String(de).toLowerCase()) $("my-autre").click()
        }, remplir: function (joueurs) { liste.remplacer(joueurs) }, presents: liste.noms, ajouter: liste.ajouter }

    window.abandonnerMytho = function () {
        if (!enJeuMY) return
        enJeuMY = false
        if (window.garderEcranAllume) window.garderEcranAllume(false)
    }
})()
