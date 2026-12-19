// =========================================================
// LES Z'AMOURS — des duos (en amour ou en amitié) qui se connaissent… ou pas.
// Chaque partenaire répond en secret ; on révèle duo par duo.
// 5 manches : Même longueur d'onde (choix), Les pancartes (qui des deux ?),
// Dans sa tête (échelle 1-10), Réponse libre (jugée par les autres),
// et la finale « Tout ou rien » où chaque duo mise 1, 2 ou 3 points.
// Bonus Fusion : 3 accords d'affilée = +1. Un seul duo : test de compatibilité.
// En ligne : chacun répond sur son téléphone ; les réponses ne sont montrées
// qu'au moment de la révélation de son duo.
// =========================================================

;(function () {

    const CLE_ZA = "blacksup-zamours"
    const MANCHES = [
        { id: "onde", type: "choix", nom: "Même longueur d'onde", regle: "Chacun choisit sa réponse en secret. Même réponse : +1.", points: "+1 par accord" },
        { id: "pancartes", type: "pancarte", nom: "Les pancartes", regle: "« Qui des deux… ? » Chacun lève la pancarte d'un prénom. Même pancarte : +1.", points: "+1 par accord" },
        { id: "tete", type: "echelle", nom: "Dans sa tête", regle: "L'un se note de 1 à 10, l'autre devine sa note. Pile : +3. À un point près : +1.", points: "+3 pile · +1 à un point près" },
        { id: "libre", type: "libre", nom: "Réponse libre", regle: "Chacun écrit sa réponse. Les autres joueurs votent : ça matche ? +2.", points: "+2 si ça matche" },
        { id: "finale", type: "finale", nom: "Tout ou rien", regle: "Avant chaque question, chaque duo mise 1, 2 ou 3 points. Accord : on gagne la mise. Sinon : on la perd.", points: "± la mise" }
    ]
    const MAX_PAR_MANCHE = { choix: 1, pancarte: 1, echelle: 3, libre: 2, finale: 3 }

    let za = null
    let enJeuZA = false
    let saisieNom = null            // joueur sans téléphone qui répond sur l'écran de l'hôte
    let armeReveler = false, minuteurReveler = null

    // ---------- Préparation ----------
    function mode() { const r = document.querySelector('input[name="za-mode"]:checked'); return r ? r.value : "amour" }
    function nbQ() { const r = document.querySelector('input[name="za-nbq"]:checked'); return r ? parseInt(r.value, 10) : 4 }
    function lireDuos() {
        return Array.from(document.querySelectorAll("#za-duos .za-duo")).map(function (d) {
            return Array.from(d.querySelectorAll("input")).map(function (i) { return i.value.trim().slice(0, 15) })
        })
    }
    function jures() { return Array.from(document.querySelectorAll("#za-jures .puce-texte")).map(function (t) { return t.textContent }) }
    function tousLesNoms() { const t = []; lireDuos().forEach(function (d) { d.forEach(function (n) { if (n) t.push(n) }) }); return t.concat(jures()) }
    function aideZA(t, alerte) { $("za-aide").textContent = t; $("za-aide").classList.toggle("alerte", !!alerte) }

    function ajouterDuo(noms, anime) {
        const z = $("za-duos")
        if (z.children.length >= 5) return null
        const d = document.createElement("div")
        d.className = "za-duo"
        const i = z.children.length
        d.innerHTML = '<span class="symbole" aria-hidden="true"></span><input type="text" class="champ-joueur za-nom" maxlength="15" autocomplete="off" placeholder="Prénom"><span class="za-et" aria-hidden="true">&amp;</span><input type="text" class="champ-joueur za-nom" maxlength="15" autocomplete="off" placeholder="Prénom"><button type="button" class="puce-retirer za-retirer"></button>'
        const s = d.querySelector(".symbole"); s.textContent = SYMBOLES[i % SYMBOLES.length].signe; s.classList.add(SYMBOLES[i % SYMBOLES.length].couleur)
        const ins = d.querySelectorAll("input")
        ins[0].setAttribute("aria-label", "Duo " + (i + 1) + ", premier prénom"); ins[1].setAttribute("aria-label", "Duo " + (i + 1) + ", second prénom")
        ;(noms || []).forEach(function (n, k) { if (ins[k]) ins[k].value = n })
        ins.forEach(function (x) { x.addEventListener("input", function () { majPrepZA(); sauverZA() }) })
        const x = d.querySelector(".za-retirer"); x.innerHTML = iconeCroix(12); x.setAttribute("aria-label", "Retirer ce duo")
        x.addEventListener("click", function () { son("clic"); d.remove(); renumeroter(); majPrepZA(); sauverZA() })
        z.appendChild(d)
        if (anime) animer(d, [{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" })
        majPrepZA()
        return d
    }
    function renumeroter() {
        Array.from($("za-duos").children).forEach(function (d, i) {
            const s = d.querySelector(".symbole"); s.className = "symbole " + SYMBOLES[i % SYMBOLES.length].couleur; s.textContent = SYMBOLES[i % SYMBOLES.length].signe
        })
    }
    $("za-ajouter-duo").addEventListener("click", function () { const d = ajouterDuo([], true); if (d) d.querySelector("input").focus({ preventScroll: true }) })

    function ajouterJure(nom, anime) {
        nom = String(nom || "").trim().slice(0, 15)
        if (!nom) return false
        if (tousLesNoms().some(function (n) { return n.toLowerCase() === nom.toLowerCase() })) { aideZA("« " + nom + " » joue déjà.", true); return false }
        const puce = document.createElement("span"); puce.className = "puce"
        const t = document.createElement("span"); t.className = "puce-texte"; t.textContent = nom
        const x = document.createElement("button"); x.type = "button"; x.className = "puce-retirer"; x.innerHTML = iconeCroix(12); x.setAttribute("aria-label", "Retirer " + nom)
        x.addEventListener("click", function () { puce.remove(); majPrepZA(); sauverZA() })
        puce.appendChild(t); puce.appendChild(x)
        $("za-jures").appendChild(puce)
        if (anime) animer(puce, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "cubic-bezier(.34,1.56,.64,1)" })
        return true
    }
    $("za-champ-jure").addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return
        e.preventDefault()
        if (ajouterJure(this.value, true)) { this.value = ""; son("clic"); majPrepZA(); sauverZA() }
    })

    function majPrepZA() {
        const duos = lireDuos()
        const incomplets = duos.filter(function (d) { return !d[0] || !d[1] }).length
        const noms = tousLesNoms().map(function (n) { return n.toLowerCase() })
        const doublon = noms.some(function (n, i) { return noms.indexOf(n) !== i })
        $("za-ajouter-duo").hidden = duos.length >= 5
        $("za-lancer").disabled = !duos.length || incomplets > 0 || doublon
        if (!duos.length) aideZA("Ajoutez au moins un duo.", false)
        else if (incomplets) aideZA("Chaque duo a besoin de deux prénoms.", false)
        else if (doublon) aideZA("Deux joueurs ont le même prénom.", true)
        else aideZA(duos.length === 1 ? "Un seul duo : c'est le test de compatibilité !" : duos.length + " duos s'affrontent · " + nbQ() + " questions par manche.", false)
    }
    function sauverZA() { memoire(CLE_ZA, JSON.stringify({ mode: mode(), nbq: nbQ(), duos: lireDuos(), jures: jures() })) }
    function chargerZA() {
        let r = null
        try { r = JSON.parse(memoire(CLE_ZA) || "null") } catch (e) { r = null }
        if (r) {
            const m = document.querySelector('input[name="za-mode"][value="' + r.mode + '"]'); if (m) m.checked = true
            const q = document.querySelector('input[name="za-nbq"][value="' + r.nbq + '"]'); if (q) q.checked = true
            ;(r.duos || []).forEach(function (d) { ajouterDuo(d, false) })
            ;(r.jures || []).forEach(function (j) { ajouterJure(j, false) })
        }
        if (!$("za-duos").children.length) { ajouterDuo([], false); ajouterDuo([], false) }
        majPrepZA()
    }
    document.querySelectorAll('input[name="za-mode"], input[name="za-nbq"]').forEach(function (r) { r.addEventListener("change", function () { majPrepZA(); sauverZA() }) })

    // ---------- Lancement ----------
    function lancer() {
        const duos = lireDuos().filter(function (d) { return d[0] && d[1] })
        if (!duos.length) return
        sauverZA()
        za = {
            partie: Date.now() % 1000000,
            mode: mode(),
            nbq: nbQ(),
            duos: duos.map(function (d) { return { noms: d, points: 0, serie: 0, meilleureSerie: 0, accords: 0 } }),
            jures: jures(),
            pioches: { choix: [], pancarte: [], echelle: [], libre: [] },
            mi: 0, qi: 0, seq: 0
        }
        enJeuZA = true
        musique(false)
        if (window.garderEcranAllume) window.garderEcranAllume(true)
        afficherManche()
    }
    $("za-lancer").addEventListener("click", lancer)
    $("za-rejouer").addEventListener("click", function () { son("lancer"); lancer() })

    function manche() { return MANCHES[za.mi] }
    function tousJoueurs() { const t = []; za.duos.forEach(function (d) { t.push(d.noms[0], d.noms[1]) }); return t }
    function duoDe(nom) { for (let i = 0; i < za.duos.length; i++) if (za.duos[i].noms.some(function (n) { return memeNom(n, nom) })) return i; return -1 }
    function etape() { return za.partie + "-" + za.seq }
    function enLigne() { return !!(window.Salle && Salle.actif()) }
    // En ligne, l'hôte qui joue répond sur son propre téléphone (l'écran de l'hôte)
    function hoteJoueur() {
        if (!enLigne()) return null
        let n = null
        try { n = JSON.parse(localStorage.getItem("blacksup-mon-prenom") || "null") } catch (e) { }
        if (!n) return null
        return tousJoueurs().filter(function (x) { return memeNom(x, n) && !estEnLigne(x) && duoDe(x) >= 0 })[0] || null
    }
    function ici(nom) { return !enLigne() || !estEnLigne(nom) }
    function remplirDuo(el, i) {
        el.textContent = ""
        const s = document.createElement("span"); s.className = "symbole " + SYMBOLES[i % SYMBOLES.length].couleur; s.textContent = SYMBOLES[i % SYMBOLES.length].signe; s.setAttribute("aria-hidden", "true")
        el.appendChild(s)
        el.append(" " + za.duos[i].noms.join(" & "))
    }

    // ---------- Présentation d'une manche ----------
    function afficherManche() {
        const m = manche()
        za.phase = "manche"
        za.seq++
        $("za-manche-num").textContent = "Manche " + (za.mi + 1) + " sur " + MANCHES.length
        $("za-manche-nom").textContent = m.nom
        $("za-manche-regle").textContent = m.regle
        $("za-manche-points").textContent = m.points + " · Bonus Fusion : 3 accords d'affilée = +1"
        rendreScoresZA($("za-manche-scores"))
        $("za-manche-scores").hidden = za.mi === 0 || za.duos.length === 1
        afficher("ecran-za-manche")
    }
    $("za-manche-go").addEventListener("click", function () { if (ecranActif("ecran-za-manche")) preparerQuestion() })

    // ---------- Une question ----------
    // Les questions déjà vues récemment passent en dernier, pour varier d'une partie à l'autre
    const CLE_VUES = "blacksup-zamours-vues"
    function cleQ(b) { return typeof b === "string" ? b : (b.tous || b.moi) }
    function vues() { try { return JSON.parse(localStorage.getItem(CLE_VUES)) || [] } catch (e) { return [] } }
    function marquerVue(b) {
        const l = vues().filter(function (x) { return x !== cleQ(b) })
        l.push(cleQ(b))
        try { localStorage.setItem(CLE_VUES, JSON.stringify(l.slice(-400))) } catch (e) { }
    }
    function tirer(type) {
        if (!za.pioches[type].length) {
            const v = vues()
            const toutes = melanger(banqueZamours(za.mode, type).slice())
            const neuves = toutes.filter(function (b) { return v.indexOf(cleQ(b)) === -1 })
            const deja = toutes.filter(function (b) { return v.indexOf(cleQ(b)) !== -1 })
                .sort(function (a, b) { return v.indexOf(cleQ(b)) - v.indexOf(cleQ(a)) })
            // pop() prend la fin : les neuves d'abord, puis les plus anciennement vues
            za.pioches[type] = deja.concat(neuves)
        }
        const b = za.pioches[type].pop()
        marquerVue(b)
        return b
    }
    function preparerQuestion() {
        const m = manche()
        let type = m.type
        if (type === "finale") type = za.qi % 2 === 0 ? "choix" : "pancarte"
        const brut = tirer(type)
        za.q = { type: type, brut: typeof brut === "string" ? { texte: brut } : brut }
        // La personne concernée (pour les questions « moi / lui ») alterne à chaque question
        za.cibles = za.duos.map(function (d) { return d.noms[(za.qi + za.mi) % 2] })
        za.reponses = {}
        za.mises = {}
        za.propositions = {}
        za.resultats = za.duos.map(function () { return null })
        za.votes = {}
        za.rev = -1
        saisieNom = null
        if (m.type === "finale") { afficherMise(); return }
        afficherQuestion()
    }
    // Le texte vu par un joueur
    function texteQuestion(nom) {
        const q = za.q, b = q.brut
        if (b.texte) return b.texte
        if (b.tous) return b.tous
        const i = duoDe(nom)
        const cible = i >= 0 ? za.cibles[i] : null
        if (cible && memeNom(cible, nom)) return b.moi
        return (b.lui || b.moi).replace("{nom}", cible || "ton partenaire")
    }
    function texteGenerique() {
        const b = za.q.brut
        if (b.texte) return b.texte
        if (b.tous) return b.tous
        return b.lui.replace("{nom}", "…")
    }
    function options(nom) {
        const q = za.q
        if (q.type === "choix") return q.brut.o
        if (q.type === "pancarte") { const i = duoDe(nom); return i >= 0 ? za.duos[i].noms.slice() : [] }
        if (q.type === "echelle") return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(String)
        return null
    }

    // ---------- La mise (finale) ----------
    function afficherMise() {
        za.phase = "mise"
        za.seq++
        $("za-mise-num").textContent = "Finale · question " + (za.qi + 1) + " sur " + za.nbq
        majMise()
        afficher("ecran-za-mise")
    }
    function majMise() {
        const z = $("za-mise-duos")
        z.textContent = ""
        za.duos.forEach(function (d, i) {
            const l = document.createElement("div"); l.className = "za-statut"
            const n = document.createElement("p"); n.className = "za-statut-nom"; remplirDuo(n, i); l.appendChild(n)
            const m = za.mises[i]
            const props = za.propositions[i] || {}
            if (m) { const s = document.createElement("p"); s.className = "za-statut-ok"; s.textContent = "Mise : " + m; l.appendChild(s) }
            else if (d.noms.some(ici)) {
                const r = document.createElement("div"); r.className = "za-mises"
                ;[1, 2, 3].forEach(function (v) {
                    const b = document.createElement("button"); b.type = "button"; b.className = "za-mise"; b.textContent = v
                    b.setAttribute("aria-label", "Miser " + v)
                    // Membres sans téléphone : leur choix se fait ici. Si l'autre a un téléphone, il faut le même chiffre.
                    const enLigneDuo = d.noms.filter(function (n) { return !ici(n) })
                    const ichoix = d.noms.filter(ici).map(function (n) { return props[n.toLowerCase()] })[0]
                    if (enLigneDuo.length && ichoix === v) b.classList.add("choisie")
                    b.addEventListener("click", function () {
                        if (!enLigneDuo.length) { miser(i, v); return }
                        d.noms.filter(ici).forEach(function (n) { proposer(n, v) })
                    })
                    r.appendChild(b)
                })
                l.appendChild(r)
                const tel = d.noms.filter(function (n) { return !ici(n) })
                if (tel.length) {
                    const s = document.createElement("p"); s.className = "za-statut-attente"
                    s.textContent = tel.map(function (n) { return props[n.toLowerCase()] ? n + " propose " + props[n.toLowerCase()] : n + " choisit sur son téléphone…" }).join(" · ") + " — choisis le même chiffre pour valider."
                    l.appendChild(s)
                }
            } else {
                const s = document.createElement("p"); s.className = "za-statut-attente"
                const dit = d.noms.filter(function (n) { return props[n.toLowerCase()] })
                s.textContent = dit.length ? dit.map(function (n) { return n + " propose " + props[n.toLowerCase()] }).join(" · ") + (dit.length === 2 ? " : pas d'accord !" : "") : "Choisit sur ses téléphones…"
                l.appendChild(s)
            }
            z.appendChild(l)
        })
        const toutes = za.duos.every(function (_, i) { return za.mises[i] })
        $("za-mise-ok").textContent = toutes ? "Voir la question" : "Voir la question (sinon, la plus petite mise proposée)"
        if (window.diffuserJeu) diffuserJeu()
    }
    function miser(i, v) {
        if (za.phase !== "mise" || za.mises[i] || [1, 2, 3].indexOf(v) === -1) return
        za.mises[i] = v
        son("clic")
        majMise()
        if (za.duos.every(function (_, k) { return za.mises[k] })) setTimeout(function () { if (za.phase === "mise") afficherQuestion() }, 700)
    }
    // Sur les téléphones : chacun propose une mise, elle n'est validée que si les deux sont d'accord
    function proposer(nom, v) {
        const i = duoDe(nom)
        if (za.phase !== "mise" || i < 0 || za.mises[i] || [1, 2, 3].indexOf(v) === -1) return
        const d = za.duos[i]
        const p = za.propositions[i] = za.propositions[i] || {}
        p[nom.toLowerCase()] = v
        const autre = d.noms.filter(function (n) { return !memeNom(n, nom) })[0]
        if (p[autre.toLowerCase()] === v) { miser(i, v); return }
        son("clic")
        majMise()
    }
    function miseParDefaut(i) {
        const p = za.propositions[i] || {}
        const vals = Object.keys(p).map(function (k) { return p[k] })
        return vals.length ? Math.min.apply(null, vals) : 1
    }
    $("za-mise-ok").addEventListener("click", function () {
        if (za.phase !== "mise") return
        za.duos.forEach(function (_, i) { if (!za.mises[i]) za.mises[i] = miseParDefaut(i) })
        afficherQuestion()
    })

    // ---------- Les réponses ----------
    function afficherQuestion() {
        za.phase = "question"
        za.seq++
        const m = manche()
        $("za-q-num").textContent = m.nom + " · question " + (za.qi + 1) + " sur " + za.nbq
        $("za-q-texte").textContent = texteGenerique()
        $("za-q-info").textContent = za.q.type === "echelle" || (za.q.brut.moi && !za.q.brut.tous)
            ? "Dans chaque duo, l'un répond sur lui-même, l'autre devine. Chacun voit sa version sur son téléphone."
            : (za.q.type === "pancarte" ? "Chacun lève la pancarte d'un des deux prénoms." : "Chacun répond en secret. Pas un mot, pas un regard !")
        fermerSaisie()
        majQuestion()
        afficher("ecran-za-question")
        const h = hoteJoueur()
        if (h && !aRepondu(h)) ouvrirSaisie(h)
    }
    function aRepondu(n) { return za.reponses[n.toLowerCase()] !== undefined }
    function majQuestion() {
        const z = $("za-q-statuts")
        z.textContent = ""
        za.duos.forEach(function (d, i) {
            const l = document.createElement("div"); l.className = "za-statut"
            const n = document.createElement("p"); n.className = "za-statut-nom"; remplirDuo(n, i)
            if (za.mises[i]) n.append(" · mise " + za.mises[i])
            l.appendChild(n)
            const r = document.createElement("div"); r.className = "za-statut-ligne"
            d.noms.forEach(function (nom) {
                if (aRepondu(nom)) { const s = document.createElement("span"); s.className = "za-pastille ok"; s.textContent = nom + " ✓"; r.appendChild(s) }
                else if (ici(nom)) { const b = document.createElement("button"); b.type = "button"; b.className = "za-pastille ici"; b.textContent = memeNom(nom, hoteJoueur() || "") ? nom + " (toi) · répondre" : nom + " · répondre ici"; b.addEventListener("click", function () { ouvrirSaisie(nom) }); r.appendChild(b) }
                else { const s = document.createElement("span"); s.className = "za-pastille"; s.textContent = nom + " …"; r.appendChild(s) }
            })
            l.appendChild(r)
            z.appendChild(l)
        })
        const manque = tousJoueurs().filter(function (n) { return !aRepondu(n) }).length
        if (!armeReveler) $("za-reveler").textContent = manque ? "Révéler (encore " + manque + (manque > 1 ? " réponses)" : " réponse)") : "Révéler les réponses"
        $("za-reveler").classList.toggle("btn-or", !manque); $("za-reveler").classList.toggle("btn-contour", !!manque)
        if (window.diffuserJeu) diffuserJeu()
    }
    function enregistrerReponse(nom, v) {
        if (za.phase !== "question" || duoDe(nom) < 0) return
        v = String(v == null ? "" : v).trim().slice(0, 60)
        if (!v) return
        const opts = options(nom)
        if (opts && opts.indexOf(v) === -1) return
        za.reponses[nom.toLowerCase()] = v
        son("clic")
        majQuestion()
        if (tousJoueurs().every(aRepondu)) setTimeout(function () { if (za.phase === "question") commencerRevelation() }, 800)
    }

    // Répondre sur l'écran de l'hôte (joueurs sans téléphone)
    function ouvrirSaisie(nom) {
        saisieNom = nom
        const p = $("za-saisie")
        p.hidden = false
        $("za-saisie-nom").textContent = nom
        $("za-saisie-q").textContent = texteQuestion(nom)
        const zone = $("za-saisie-reponses")
        zone.textContent = ""
        const opts = options(nom)
        if (opts) {
            zone.className = "za-options" + (za.q.type === "echelle" ? " echelle" : "")
            opts.forEach(function (o) {
                const b = document.createElement("button"); b.type = "button"; b.className = "za-option"; b.textContent = o
                b.addEventListener("click", function () { enregistrerReponse(nom, o); fermerSaisie() })
                zone.appendChild(b)
            })
        } else {
            zone.className = "za-libre"
            const i = document.createElement("input"); i.type = "text"; i.className = "saisie"; i.maxLength = 60; i.autocomplete = "off"; i.placeholder = "Ta réponse"
            const ok = document.createElement("button"); ok.type = "button"; ok.className = "btn btn-or"; ok.textContent = "Valider"
            ok.addEventListener("click", function () { if (i.value.trim()) { enregistrerReponse(nom, i.value); fermerSaisie() } })
            i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ok.click() } })
            zone.appendChild(i); zone.appendChild(ok)
            setTimeout(function () { i.focus({ preventScroll: true }) }, 50)
        }
        $("za-q-statuts").hidden = true
        $("za-reveler").hidden = true
    }
    function fermerSaisie() {
        saisieNom = null
        $("za-saisie").hidden = true
        $("za-q-statuts").hidden = false
        $("za-reveler").hidden = false
    }
    $("za-saisie-annuler").addEventListener("click", fermerSaisie)

    $("za-reveler").addEventListener("click", function () {
        if (za.phase !== "question") return
        const manque = tousJoueurs().filter(function (n) { return !aRepondu(n) }).length
        if (manque && !armeReveler) {
            armeReveler = true
            $("za-reveler").textContent = "Toucher encore : les absents comptent comme sans réponse"
            clearTimeout(minuteurReveler)
            minuteurReveler = setTimeout(function () { armeReveler = false; if (za && za.phase === "question") majQuestion() }, 3500)
            return
        }
        armeReveler = false; clearTimeout(minuteurReveler)
        commencerRevelation()
    })

    // ---------- Révélation, duo par duo ----------
    function commencerRevelation() {
        za.phase = "revelation"
        za.rev = -1
        revelerSuivant()
    }
    function revelerSuivant() {
        za.rev++
        if (za.rev >= za.duos.length) { finQuestion(); return }
        za.seq++
        const i = za.rev, d = za.duos[i]
        $("za-rev-num").textContent = $("za-q-num").textContent
        remplirDuo($("za-rev-duo"), i)
        $("za-rev-q").textContent = za.q.type === "pancarte" || za.q.brut.tous ? texteGenerique() : texteQuestion(d.noms[1 - d.noms.indexOf(za.cibles[i])]).replace(/^./, function (c) { return c.toUpperCase() })
        const cartes = $("za-rev-cartes")
        cartes.textContent = ""
        // Pour « moi / lui » : d'abord la personne concernée, puis celle qui devine
        const ordre = za.q.brut.tous || za.q.type === "pancarte" ? d.noms : [za.cibles[i], d.noms.filter(function (n) { return n !== za.cibles[i] })[0]]
        ordre.forEach(function (nom, k) {
            const c = document.createElement("div"); c.className = "za-pancarte"
            c.style.animationDelay = (k * 0.35) + "s"
            const n = document.createElement("p"); n.className = "za-pancarte-nom"; n.textContent = nom + (ordre === d.noms ? "" : (k === 0 ? " · sa réponse" : " · devine"))
            const v = document.createElement("p"); v.className = "za-pancarte-rep"; v.textContent = za.reponses[nom.toLowerCase()] || "— pas de réponse —"
            c.appendChild(n); c.appendChild(v)
            cartes.appendChild(c)
        })
        $("za-rev-verdict").textContent = ""
        $("za-rev-verdict").className = "za-verdict"
        $("za-rev-votes").hidden = true
        $("za-rev-suivant").hidden = true
        if (za.q.type === "libre") { ouvrirVote(i); afficher("ecran-za-revelation"); return }
        afficher("ecran-za-revelation")
        setTimeout(function () { conclureDuo(i) }, reduit ? 0 : 900)
    }

    // Réponse libre : les autres joueurs jugent
    function votantsPour(i) {
        const autres = tousJoueurs().filter(function (n) { return duoDe(n) !== i }).concat(za.jures)
        return autres.length ? autres : za.duos[i].noms.slice()
    }
    function ouvrirVote(i) {
        za.votes[i] = {}
        za.phase = "vote"
        $("za-rev-votes").hidden = false
        majVote()
    }
    function majVote() {
        const i = za.rev
        const v = za.votes[i] || {}
        const votants = votantsPour(i)
        const oui = Object.keys(v).filter(function (k) { return v[k] }).length, non = Object.keys(v).length - oui
        $("za-vote-compte").textContent = "Ça matche ? " + oui + " oui · " + non + " non · " + (votants.length - Object.keys(v).length) + " en attente"
        const z = $("za-vote-ici")
        z.textContent = ""
        votants.forEach(function (n) {
            if (v[n.toLowerCase()] !== undefined || !ici(n)) return
            const l = document.createElement("div"); l.className = "za-vote-ligne"
            const t = document.createElement("span"); t.textContent = n
            const b1 = document.createElement("button"); b1.type = "button"; b1.className = "za-pastille ok"; b1.textContent = "Ça matche"
            const b2 = document.createElement("button"); b2.type = "button"; b2.className = "za-pastille"; b2.textContent = "Pas du tout"
            b1.addEventListener("click", function () { voter(n, true) }); b2.addEventListener("click", function () { voter(n, false) })
            l.appendChild(t); l.appendChild(b1); l.appendChild(b2)
            z.appendChild(l)
        })
        $("za-vote-fin").textContent = Object.keys(v).length >= votants.length ? "Voir le verdict" : "Voir le verdict maintenant"
        if (window.diffuserJeu) diffuserJeu()
    }
    function voter(nom, oui) {
        if (za.phase !== "vote") return
        const i = za.rev
        if (!votantsPour(i).some(function (n) { return memeNom(n, nom) })) return
        za.votes[i][nom.toLowerCase()] = !!oui
        son("clic")
        majVote()
        if (Object.keys(za.votes[i]).length >= votantsPour(i).length) setTimeout(function () { if (za.phase === "vote" && za.rev === i) conclureDuo(i) }, 700)
    }
    $("za-vote-fin").addEventListener("click", function () { if (za.phase === "vote") conclureDuo(za.rev) })

    function conclureDuo(i) {
        if (za.resultats[i]) return
        za.phase = "revelation"
        const d = za.duos[i]
        const a = za.reponses[d.noms[0].toLowerCase()], b = za.reponses[d.noms[1].toLowerCase()]
        const type = za.q.type
        let pts = 0, accord = false, texte = ""
        if (type === "echelle") {
            const ca = za.reponses[za.cibles[i].toLowerCase()], cb = za.reponses[d.noms.filter(function (n) { return n !== za.cibles[i] })[0].toLowerCase()]
            if (ca !== undefined && cb !== undefined) {
                const ecart = Math.abs(parseInt(ca, 10) - parseInt(cb, 10))
                if (ecart === 0) { pts = 3; accord = true; texte = "Pile dans sa tête !" }
                else if (ecart === 1) { pts = 1; accord = true; texte = "À un point près !" }
                else texte = ecart + " points d'écart…"
            } else texte = "Une réponse manque."
        } else if (type === "libre") {
            const v = za.votes[i] || {}
            const n = Object.keys(v).length, oui = Object.keys(v).filter(function (k) { return v[k] }).length
            accord = n > 0 && oui * 2 >= n
            pts = accord ? 2 : 0
            texte = n ? (accord ? "Ça matche ! (" + oui + " sur " + n + ")" : "Ça ne matche pas (" + oui + " sur " + n + ")") : "Personne n'a voté."
        } else {
            accord = a !== undefined && b !== undefined && a === b
            pts = accord ? 1 : 0
            const mot = type === "pancarte" ? "pancarte" : "réponse"
            texte = accord ? "Même " + mot + " !" : (a === undefined || b === undefined ? "Une réponse manque." : "Pas la même " + mot + "…")
        }
        if (manche().type === "finale") {
            const m = za.mises[i] || 1
            pts = accord ? m : -m
            texte += accord ? " Mise gagnée : +" + m : " Mise perdue : −" + m
        }
        // Bonus Fusion : 3 accords d'affilée
        let bonus = 0
        if (accord) {
            d.serie++; d.accords++
            d.meilleureSerie = Math.max(d.meilleureSerie, d.serie)
            if (d.serie % 3 === 0) bonus = 1
        } else d.serie = 0
        d.points += pts + bonus
        za.resultats[i] = { accord: accord, pts: pts, bonus: bonus, texte: texte }
        const ver = $("za-rev-verdict")
        ver.textContent = ""
        ver.className = "za-verdict " + (accord ? "oui" : "non")
        const t = document.createElement("p"); t.className = "za-verdict-texte"; t.textContent = texte; ver.appendChild(t)
        const p = document.createElement("p"); p.className = "za-verdict-points"
        p.textContent = (pts > 0 ? "+" + pts : (pts < 0 ? "−" + Math.abs(pts) : "0")) + (bonus ? " · Fusion ! +1" : "")
        ver.appendChild(p)
        if (accord) { if (typeof Sons !== "undefined" && Sons.combo && !Sons.estMuet()) Sons.combo(Math.min(d.serie, 8)); else son("trouve") } else son("erreur")
        if (bonus) confettis()
        $("za-rev-votes").hidden = true
        $("za-rev-suivant").hidden = false
        $("za-rev-suivant").textContent = za.rev < za.duos.length - 1 ? "Duo suivant" : "Continuer"
        za.seq++
        if (window.diffuserJeu) diffuserJeu()
    }
    $("za-rev-suivant").addEventListener("click", function () { if (ecranActif("ecran-za-revelation") && za.resultats[za.rev]) revelerSuivant() })

    function finQuestion() {
        za.qi++
        if (za.qi < za.nbq) { preparerQuestion(); return }
        za.qi = 0
        za.mi++
        if (za.mi < MANCHES.length) afficherScores()
        else terminer()
    }
    function afficherScores() {
        za.phase = "scores"
        za.seq++
        $("za-sc-titre").textContent = "Fin de la manche " + za.mi
        rendreScoresZA($("za-sc-classement"))
        $("za-sc-suite").textContent = "Manche " + (za.mi + 1) + " : " + manche().nom
        afficher("ecran-za-scores")
    }
    $("za-sc-suite").addEventListener("click", function () { if (ecranActif("ecran-za-scores")) afficherManche() })

    // ---------- Scores ----------
    function maxPossible() { return MANCHES.reduce(function (s, m) { return s + MAX_PAR_MANCHE[m.type] * za.nbq }, 0) }
    function compatibilite(d) { return Math.max(0, Math.min(100, Math.round(100 * d.points / maxPossible()))) }
    function classementZA() {
        return za.duos.map(function (d) {
            return { nom: d.noms.join(" & "), points: d.points, detail: d.accords + (d.accords > 1 ? " accords" : " accord") + " · série record " + d.meilleureSerie }
        })
    }
    function rendreScoresZA(ol) { rendreClassementJoueurs(ol, classementZA(), false) }

    // ---------- Fin ----------
    function terminer() {
        enJeuZA = false
        za.phase = "fin"
        za.seq++
        if (window.garderEcranAllume) window.garderEcranAllume(false)
        const seul = za.duos.length === 1
        const titres = []
        if (seul) {
            const pct = compatibilite(za.duos[0])
            $("za-fin-titre").textContent = pct + "\u00a0% compatibles"
            $("za-fin-sous-titre").textContent = pct >= 80 ? "Âmes sœurs. Rien à ajouter." : pct >= 60 ? "Une belle complicité, quelques zones d'ombre." : pct >= 40 ? "Vous vous connaissez… à moitié." : "Il va falloir passer plus de temps ensemble !"
            $("za-fin-classement").hidden = true
        } else {
            $("za-fin-classement").hidden = false
            const gagnants = rendreClassementJoueurs($("za-fin-classement"), classementZA(), true)
            const noms = gagnants.map(function (i) { return za.duos[i].noms.join(" & ") })
            $("za-fin-titre").textContent = noms.length > 1 ? "Égalité : " + noms.join(" et ") : noms[0]
            $("za-fin-sous-titre").textContent = (noms.length > 1 ? "" : "Les Âmes sœurs de la partie. ") + za.duos.map(function (d) { return d.noms.join(" & ") + " : " + compatibilite(d) + "\u00a0%" }).join(" · ")
            const pts = za.duos.map(function (d) { return d.points })
            const max = Math.max.apply(null, pts), min = Math.min.apply(null, pts)
            titres.push({ titre: "Âmes sœurs", noms: [].concat.apply([], za.duos.filter(function (d) { return d.points === max }).map(function (d) { return d.noms })), detail: max + " points" })
            if (min < max) titres.push({ titre: "Les Inconnus", noms: [].concat.apply([], za.duos.filter(function (d) { return d.points === min }).map(function (d) { return d.noms })), detail: "Vous vous êtes déjà parlé ?" })
        }
        const serieMax = Math.max.apply(null, za.duos.map(function (d) { return d.meilleureSerie }))
        if (serieMax >= 3) titres.push({ titre: "Télépathes", noms: [].concat.apply([], za.duos.filter(function (d) { return d.meilleureSerie === serieMax }).map(function (d) { return d.noms })), detail: serieMax + " accords d'affilée" })
        const pts = za.duos.map(function (d) { return d.points })
        finSoiree("zamours", seul ? null : {
            type: "equipes",
            equipes: za.duos.map(function (d, i) { return { noms: d.noms.slice(), rang: 1 + pts.filter(function (x) { return x > pts[i] }).length } }),
            titres: titres
        }, "ecran-za-fin")
        afficher("ecran-za-fin")
        setTimeout(function () {
            confettis()
            son("victoire", { ensuite: function () { musique(true) } })
        }, reduit ? 0 : 500)
    }

    // ---------- Mode soirée et parties en ligne ----------
    function scoresPublics() {
        const pts = za.duos.map(function (d) { return d.points })
        return za.duos.map(function (d, i) { return { equipe: d.noms.join(" & "), noms: d.noms, signe: SYMBOLES[i % SYMBOLES.length].signe, couleur: SYMBOLES[i % SYMBOLES.length].couleur, points: d.points, rang: 1 + pts.filter(function (x) { return x > d.points }).length } })
            .sort(function (a, b) { return b.points - a.points })
    }

    JEUX_SOIREE.zamours = {
        enLigne: function (ecran) {
            if (!za || !/^ecran-za-(manche|mise|question|revelation|scores|fin)$/.test(ecran)) {
                return { public: { phase: "preparation", equipes: lireDuos().map(function (d, i) { return { nom: d.join(" & "), noms: d, signe: SYMBOLES[i % SYMBOLES.length].signe, couleur: SYMBOLES[i % SYMBOLES.length].couleur } }) } }
            }
            const m = manche() || MANCHES[MANCHES.length - 1]
            const pub = {
                phase: za.phase,
                etape: etape(),
                mode: za.mode,
                manche: { num: Math.min(za.mi, MANCHES.length - 1) + 1, total: MANCHES.length, nom: m.nom, regle: m.regle, finale: m.type === "finale" },
                numero: (za.qi + 1) + " / " + za.nbq,
                duos: za.duos.map(function (d, i) { return { noms: d.noms, signe: SYMBOLES[i % SYMBOLES.length].signe, couleur: SYMBOLES[i % SYMBOLES.length].couleur } }),
                jures: za.jures,
                equipes: za.duos.map(function (d, i) { return { nom: d.noms.join(" & "), noms: d.noms, signe: SYMBOLES[i % SYMBOLES.length].signe, couleur: SYMBOLES[i % SYMBOLES.length].couleur } }),
                scores: za.duos.length > 1 ? scoresPublics() : [],
                seul: za.duos.length === 1,
                points: za.duos.length === 1 ? za.duos[0].points : null
            }
            if (za.q && (za.phase === "mise" || za.phase === "question" || za.phase === "revelation" || za.phase === "vote")) {
                // La question elle-même n'est pas secrète ; seules les réponses le sont, jusqu'à la révélation de chaque duo
                pub.q = { type: za.q.type, tous: za.q.brut.tous || za.q.brut.texte || null, moi: za.q.brut.moi || null, lui: za.q.brut.lui || null, o: za.q.type === "choix" ? za.q.brut.o : null }
                pub.cibles = za.cibles
                pub.mises = za.duos.map(function (_, i) { return za.mises[i] || 0 })
                pub.propositions = za.duos.map(function (d, i) { const p = za.propositions[i] || {}; return d.noms.map(function (n) { return p[n.toLowerCase()] || 0 }) })
                pub.repondu = tousJoueurs().filter(aRepondu)
            }
            if (za.phase === "revelation" || za.phase === "vote") {
                const i = za.rev, d = za.duos[i]
                pub.rev = {
                    duo: i, noms: d.noms, cible: za.cibles[i],
                    reponses: d.noms.map(function (n) { return za.reponses[n.toLowerCase()] || null }),
                    vote: za.phase === "vote" ? { votants: votantsPour(i), faits: Object.keys(za.votes[i] || {}) } : null,
                    resultat: za.resultats[i]
                }
            }
            if (za.phase === "fin") pub.fin = { titre: $("za-fin-titre").textContent, detail: $("za-fin-sous-titre").textContent }
            return { public: pub, prives: {} }
        },
        surMessage: function (type, de, d) {
            if (!za || !d || d.etape !== etape()) return
            if (type === "za-rep" && za.phase === "question") enregistrerReponse(tousJoueurs().filter(function (n) { return memeNom(n, de) })[0] || "", d.v)
            else if (type === "za-mise" && za.phase === "mise") proposer(tousJoueurs().filter(function (n) { return memeNom(n, de) })[0] || "", parseInt(d.v, 10))
            else if (type === "za-vote" && za.phase === "vote") voter(de, !!d.oui)
        },
        remplir: function (donnees) {
            const duos = (donnees && donnees.duos) || []
            const jur = (donnees && donnees.jures) || []
            $("za-duos").textContent = ""
            $("za-jures").textContent = ""
            duos.forEach(function (d) { ajouterDuo(d, false) })
            jur.forEach(function (j) { ajouterJure(j, false) })
            if (!duos.length) ajouterDuo([], false)
            majPrepZA(); sauverZA()
        },
        presents: tousLesNoms,
        ajouter: function (nom) {
            // Première place libre dans un duo, sinon un nouveau duo, sinon juré
            const vide = Array.from(document.querySelectorAll("#za-duos .za-nom")).filter(function (c) { return !c.value.trim() })[0]
            if (vide) vide.value = nom
            else if (!ajouterDuo([nom], true)) ajouterJure(nom, true)
            majPrepZA(); sauverZA()
        }
    }

    window.abandonnerZamours = function () {
        if (!enJeuZA) return
        enJeuZA = false
        if (window.garderEcranAllume) window.garderEcranAllume(false)
    }

    chargerZA()
})()
