// =========================================================
// SEL OU POIVRE — quiz de rapidité (l'épreuve culte du Burger Quiz).
// Un thème « A, B ou les deux ? », puis 7 propositions à classer.
// En ligne : chacun répond sur son téléphone. Bonne réponse +1, la plus rapide +1 de bonus.
// Sans téléphones : on crie la réponse, l'hôte touche le nom du plus rapide (+1).
// =========================================================

;(function () {

    const CLE_SP = "blacksup-sel-poivre"
    const DUREE = 10000          // temps pour répondre (en ligne)
    let sp = null                // { joueurs:[{nom,points,bons,eclairs}], themes:[i], ti, items, ii, phase, reponses:{nom:{r,t}}, partie, finServeur }
    let enJeuSP = false
    let minuteur = null
    let piocheThemes = []

    const liste = listeJoueurs({
        puces: $("sp-joueurs"), champ: $("sp-champ"), bouton: $("sp-ajouter"), aide: $("sp-aide"),
        min: 2, max: 40, cle: CLE_SP,
        auChangement: function (n) {
            $("sp-compte").textContent = n ? "· " + n : ""
            $("sp-lancer").disabled = n < 2
        }
    })
    function nbThemes() { const r = document.querySelector('input[name="sp-themes"]:checked'); return r ? parseInt(r.value, 10) : 3 }
    ;(function () {
        try { const r = JSON.parse(memoire(CLE_SP) || "null"); if (r && r.themes) { const e = document.getElementById("sp-themes" + r.themes); if (e) e.checked = true } } catch (e) {}
    })()
    function sauverReglages() {
        let r = {}
        try { r = JSON.parse(memoire(CLE_SP) || "{}") || {} } catch (e) { r = {} }
        r.themes = nbThemes()
        memoire(CLE_SP, JSON.stringify(r))
    }
    document.querySelectorAll('input[name="sp-themes"]').forEach(function (r) { r.addEventListener("change", sauverReglages) })

    function enLigne() { return !!(window.Salle && Salle.actif()) }
    function ici(nom) { return !enLigne() || !estEnLigne(nom) }
    function tousIci() { return sp.joueurs.every(function (j) { return ici(j.nom) }) }
    function maintenant() { return window.Salle && Salle.maintenantServeur ? Salle.maintenantServeur() : Date.now() }
    function theme() { return SEL_POIVRE[sp.themes[sp.ti]] }
    function item() { return sp.items[sp.ii] }
    function titreTheme(t) { return t.t || (t.a + ", " + t.b + " ou les deux ?") }
    function libelle(t, r) { return r === "a" ? t.a : (r === "b" ? t.b : "Les deux") }
    function joueur(nom) { return sp.joueurs.filter(function (j) { return memeNom(j.nom, nom) })[0] }
    function etape() { return sp.partie + "-" + sp.ti + "-" + sp.ii + "-" + sp.phase }

    // ---------- Lancement ----------
    function lancer() {
        const noms = liste.noms()
        if (noms.length < 2) return
        liste.sauver(); sauverReglages()
        if (piocheThemes.length < nbThemes()) piocheThemes = melanger(SEL_POIVRE.map(function (_, i) { return i }))
        sp = {
            partie: Date.now() % 1000000,
            joueurs: noms.map(function (n) { return { nom: n, points: 0, bons: 0, eclairs: 0 } }),
            themes: piocheThemes.splice(0, nbThemes()),
            ti: 0, ii: 0, phase: "intro", reponses: {}, gains: {}
        }
        enJeuSP = true
        musique(false)
        if (window.garderEcranAllume) window.garderEcranAllume(true)
        afficher("ecran-sp-jeu")
        introTheme()
    }
    $("sp-lancer").addEventListener("click", lancer)
    $("sp-rejouer").addEventListener("click", function () { son("lancer"); lancer() })

    function introTheme() {
        clearTimeout(minuteur)
        const t = theme()
        sp.phase = "intro"
        $("ecran-sp-jeu").classList.remove("sp-revele")
        sp.items = melanger(t.items.slice())
        sp.ii = 0
        $("sp-entete").textContent = "Thème " + (sp.ti + 1) + " sur " + sp.themes.length
        $("sp-theme").textContent = titreTheme(t)
        $("sp-theme").classList.remove("petit")
        $("sp-carte").hidden = true
        rendreChoix(null)
        $("sp-chrono").hidden = true
        $("sp-etat").textContent = enLigne() && !tousIci() ? "Répondez sur vos téléphones : " + t.a + ", " + t.b + " ou les deux." : "Criez « " + t.a + " », « " + t.b + " » ou « Les deux » : le plus rapide marque."
        $("sp-locaux").hidden = true
        $("sp-qui").hidden = true
        $("sp-explication").hidden = true
        const ol = $("sp-scores")
        ol.hidden = sp.ti === 0
        if (sp.ti > 0) rendreClassementJoueurs(ol, classement(), false)
        $("sp-action").textContent = "C'est parti !"
        animer($("sp-theme"), [{ opacity: 0, transform: "scale(.9)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.34,1.56,.64,1)" })
        if (window.diffuserJeu) diffuserJeu()
    }

    function poserQuestion() {
        clearTimeout(minuteur)
        sp.phase = "question"
        $("ecran-sp-jeu").classList.remove("sp-revele")
        sp.reponses = {}
        sp.gains = {}
        sp.debut = maintenant()
        const t = theme(), it = item()
        $("sp-entete").textContent = "Thème " + (sp.ti + 1) + "/" + sp.themes.length + " · " + (sp.ii + 1) + "/" + sp.items.length
        $("sp-theme").classList.add("petit")
        $("sp-carte").hidden = false
        $("sp-carte").classList.remove("ok")
        $("sp-prop").textContent = it[0]
        animer($("sp-carte"), [{ opacity: 0, transform: "translateY(14px) scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.2,1)" })
        rendreChoix(null)
        $("sp-scores").hidden = true
        $("sp-qui").hidden = true
        $("sp-explication").hidden = true
        const avecTel = enLigne() && !tousIci()
        if (avecTel) {
            sp.finServeur = maintenant() + DUREE
            const c = $("sp-chrono"); c.hidden = false
            c.style.setProperty("--duree", DUREE + "ms")
            c.classList.remove("file"); void c.offsetWidth; c.classList.add("file")
            minuteur = setTimeout(function () { if (sp && sp.phase === "question") reveler() }, DUREE + 400)
        } else { sp.finServeur = 0; $("sp-chrono").hidden = true }
        majEtat()
        $("sp-action").textContent = "Révéler la réponse"
        son("tic")
        if (window.diffuserJeu) diffuserJeu()
    }

    // Les trois réponses possibles (et la bonne, une fois révélée)
    function rendreChoix(bonne) {
        const t = theme()
        const z = $("sp-choix")
        z.textContent = ""
        ;["a", "b", "d"].forEach(function (r) {
            const s = document.createElement("span")
            s.className = "sp-choix-case sp-" + r + (bonne ? (bonne === r ? " bonne" : " eteinte") : "")
            s.textContent = libelle(t, r)
            z.appendChild(s)
        })
    }

    // ---------- Réponses ----------
    function repondre(nom, r, t) {
        if (!sp || sp.phase !== "question") return false
        const j = joueur(nom)
        if (!j || sp.reponses[j.nom] || ["a", "b", "d"].indexOf(r) === -1) return false
        sp.reponses[j.nom] = { r: r, t: t || maintenant() }
        son("clic")
        majEtat()
        // Tout le monde a répondu : on révèle
        if (sp.joueurs.every(function (x) { return sp.reponses[x.nom] || (ici(x.nom) && tousIci()) })) setTimeout(function () { if (sp && sp.phase === "question") reveler() }, 500)
        if (window.diffuserJeu) diffuserJeu()
        return true
    }
    let repondeurLocal = null
    function majEtat() {
        const avecTel = enLigne() && !tousIci()
        if (sp.phase === "question") {
            const n = Object.keys(sp.reponses).length
            $("sp-etat").textContent = avecTel ? "Réponses : " + n + " / " + sp.joueurs.length : "Criez la réponse ! Puis révélez."
            // Ceux qui n'ont pas de téléphone répondent ici (seulement s'il y a aussi des téléphones)
            const locaux = avecTel ? sp.joueurs.filter(function (x) { return ici(x.nom) && !sp.reponses[x.nom] }) : []
            rendreLocaux(locaux)
        } else $("sp-locaux").hidden = true
    }
    function rendreLocaux(locaux) {
        const z = $("sp-locaux")
        z.textContent = ""
        z.hidden = !locaux.length
        const t = theme()
        locaux.forEach(function (x) {
            const ligne = document.createElement("div"); ligne.className = "sp-local"
            const n = document.createElement("span"); n.className = "sp-local-nom"; n.textContent = x.nom
            ligne.appendChild(n)
            ;["a", "b", "d"].forEach(function (r) {
                const b = document.createElement("button"); b.type = "button"; b.className = "sp-local-btn sp-" + r; b.setAttribute("data-son", "aucun")
                b.textContent = libelle(t, r)
                b.addEventListener("click", function () { repondre(x.nom, r) })
                ligne.appendChild(b)
            })
            z.appendChild(ligne)
        })
    }

    function reveler() {
        clearTimeout(minuteur)
        if (!sp || sp.phase !== "question") return
        sp.phase = "revele"
        $("ecran-sp-jeu").classList.add("sp-revele")
        const t = theme(), it = item(), bonne = it[1]
        $("sp-chrono").hidden = true
        $("sp-locaux").hidden = true
        rendreChoix(bonne)
        $("sp-carte").classList.add("ok")
        if (it[2]) { $("sp-explication").textContent = it[2]; $("sp-explication").hidden = false }
        // Les points des réponses reçues
        const justes = Object.keys(sp.reponses).filter(function (n) { return sp.reponses[n].r === bonne }).sort(function (a, b) { return sp.reponses[a].t - sp.reponses[b].t })
        justes.forEach(function (n, i) {
            const j = joueur(n)
            const g = i === 0 ? 2 : 1
            j.points += g; j.bons++
            if (i === 0) j.eclairs++
            sp.gains[j.nom] = g
        })
        sp.eclair = justes[0] || null
        const avecTel = enLigne() && !tousIci()
        if (avecTel) {
            const faux = Object.keys(sp.reponses).filter(function (n) { return sp.reponses[n].r !== bonne })
            $("sp-etat").textContent = justes.length ? "⚡ " + justes[0] + " (+2)" + (justes.length > 1 ? " · " + justes.slice(1).join(", ") + " (+1)" : "") : "Personne n'a trouvé !"
            if (faux.length && justes.length) $("sp-etat").textContent += " · ✕ " + faux.join(", ")
            $("sp-action").textContent = suivantLibelle()
            son(justes.length ? "trouve" : "erreur")
        } else {
            // Sans téléphones : qui a crié la bonne réponse en premier ?
            $("sp-etat").textContent = "Qui a trouvé en premier ?"
            rendreQui()
            $("sp-action").textContent = "Personne · " + suivantLibelle().toLowerCase()
            son("trouve")
        }
        if (window.diffuserJeu) diffuserJeu()
    }
    function suivantLibelle() {
        if (sp.ii < sp.items.length - 1) return "Proposition suivante"
        return sp.ti < sp.themes.length - 1 ? "Thème suivant" : "Voir le classement"
    }
    function rendreQui() {
        const z = $("sp-qui")
        z.textContent = ""
        z.hidden = false
        sp.joueurs.forEach(function (x) {
            const b = document.createElement("button"); b.type = "button"; b.className = "choix-vote"; b.textContent = x.nom
            b.addEventListener("click", function () {
                x.points += 1; x.bons++; x.eclairs++
                sp.gains = {}; sp.gains[x.nom] = 1
                sp.eclair = x.nom
                son("trouve")
                suivant()
            })
            z.appendChild(b)
        })
    }

    function suivant() {
        if (sp.ii < sp.items.length - 1) { sp.ii++; poserQuestion(); return }
        if (sp.ti < sp.themes.length - 1) { sp.ti++; introTheme(); return }
        finir()
    }
    $("sp-action").addEventListener("click", function () {
        if (!sp) return
        if (sp.phase === "intro") poserQuestion()
        else if (sp.phase === "question") reveler()
        else if (sp.phase === "revele") suivant()
    })

    // ---------- Fin ----------
    function classement() {
        return sp.joueurs.slice().sort(function (a, b) { return b.points - a.points }).map(function (j) { return { nom: j.nom, points: j.points } })
    }
    function finir() {
        clearTimeout(minuteur)
        sp.phase = "fin"
        enJeuSP = false
        if (window.garderEcranAllume) window.garderEcranAllume(false)
        const c = classement()
        const top = c[0]
        const exaequo = c.filter(function (x) { return x.points === top.points })
        $("sp-fin-titre").textContent = top.points <= 0 ? "Personne n'a marqué…" : (exaequo.length > 1 ? "Égalité !" : top.nom + " gagne !")
        $("sp-fin-sous-titre").textContent = top.points <= 0 ? "On refait un tour ?" : (exaequo.length > 1 ? exaequo.map(function (x) { return x.nom }).join(" et ") + " · " + top.points + (top.points > 1 ? " points" : " point") : top.points + (top.points > 1 ? " points" : " point"))
        rendreClassementJoueurs($("sp-fin-classement"), c, true)
        const titres = []
        const eclair = sp.joueurs.slice().sort(function (a, b) { return b.eclairs - a.eclairs })[0]
        if (eclair && eclair.eclairs > 0) titres.push({ titre: "Plus rapide que l'éclair", noms: [eclair.nom], detail: eclair.eclairs + " fois le plus rapide" })
        finSoiree("sel-poivre", { type: "individuel", classement: c, titres: titres }, "ecran-sp-fin")
        afficher("ecran-sp-fin")
        setTimeout(function () { confettis(); son("victoire", { ensuite: function () { musique(true) } }) }, reduit ? 0 : 500)
    }

    window.abandonnerSelPoivre = function () {
        if (!enJeuSP) return
        enJeuSP = false
        clearTimeout(minuteur)
        if (window.garderEcranAllume) window.garderEcranAllume(false)
    }

    // ---------- En ligne ----------
    JEUX_SOIREE["sel-poivre"] = {
        enLigne: function (ecran) {
            if (!sp || ecran === "ecran-sp-config" || ecran === "ecran-sp-regles") return { public: { phase: "preparation" } }
            if (ecran === "ecran-sp-fin") return { public: { phase: "fin", etape: sp.partie + "-fin", scores: scoresIndividuels(sp.joueurs), fin: $("sp-fin-titre").textContent } }
            const t = theme(), it = sp.phase === "intro" ? null : item()
            return { public: {
                phase: sp.phase, etape: etape(), partie: sp.partie,
                numero: "Thème " + (sp.ti + 1) + "/" + sp.themes.length + (it ? " · " + (sp.ii + 1) + "/" + sp.items.length : ""),
                theme: titreTheme(t), choix: { a: t.a, b: t.b },
                proposition: it ? it[0] : null,
                finServeur: sp.phase === "question" ? sp.finServeur : null,
                repondu: sp.phase === "question" ? Object.keys(sp.reponses) : [],
                joueurs: sp.joueurs.map(function (j) { return j.nom }),
                bonne: sp.phase === "revele" ? it[1] : null,
                explication: sp.phase === "revele" ? (it[2] || null) : null,
                reponses: sp.phase === "revele" ? Object.keys(sp.reponses).map(function (n) { return { nom: n, r: sp.reponses[n].r, g: sp.gains[n] || 0 } }) : null,
                gains: sp.phase === "revele" ? sp.gains : null,
                eclair: sp.phase === "revele" ? sp.eclair : null,
                scores: sp.phase === "intro" || sp.phase === "revele" ? scoresIndividuels(sp.joueurs) : null
            } }
        },
        surMessage: function (type, de, d, m) {
            if (type !== "sp" || !sp || !d || d.etape !== etape()) return
            repondre(de, String(d.r), m && m.t ? m.t : null)
        },
        remplir: function (joueurs) { liste.remplacer(joueurs) }, presents: liste.noms, ajouter: liste.ajouter
    }

    // ---------- Affichage sur les téléphones ----------
    const envoyes = {}
    window.RENDUS_EXT = window.RENDUS_EXT || {}
    window.RENDUS_EXT["sel-poivre"] = {
        rendre: function (f, j, p, O) {
            const el = O.el
            if (j.phase === "preparation") { f.appendChild(O.carteInfo("Sel ou Poivre", "Préparez-vous…", "Un thème, trois réponses possibles. Le plus rapide marque !")); return }
            if (j.phase === "fin") {
                if (j.fin) f.appendChild(O.carteInfo("Fin de partie", j.fin, null))
                if (j.scores) f.appendChild(O.scores(j.scores, "Score final"))
                return
            }
            f.appendChild(el("p", "sl-etiquette sl-centre", j.numero))
            const th = el("p", "sp-tel-theme", j.theme); f.appendChild(th)
            const joue = (j.joueurs || []).some(O.estMoi)
            if (j.phase === "intro") {
                f.appendChild(el("p", "sl-detail sl-centre", joue ? "Les propositions vont s'afficher : touche la bonne réponse le plus vite possible." : "Tu regardes cette partie."))
                if (j.scores && j.scores.some(function (s) { return s.points > 0 })) f.appendChild(O.scores(j.scores, "Les scores"))
                return
            }
            const c = el("div", "sp-tel-carte" + (j.phase === "revele" ? " ok" : ""))
            c.appendChild(el("p", "sp-tel-prop", j.proposition))
            f.appendChild(c)
            const moi = O.moi()
            const cle = j.etape.replace(/-(question|revele)$/, "")
            if (j.phase === "question") {
                if (j.finServeur) { const ch = O.chrono(j.finServeur, ""); ch.classList.add("sp-tel-chrono"); f.appendChild(ch) }
                const deja = envoyes[cle] || ((j.repondu || []).some(O.estMoi) ? "?" : null)
                const g = el("div", "sp-tel-choix")
                ;["a", "b", "d"].forEach(function (r) {
                    const b = el("button", "sp-tel-btn sp-" + r + (deja === r ? " choisi" : ""), r === "d" ? "Les deux" : j.choix[r])
                    b.type = "button"
                    b.disabled = !joue || !!deja
                    b.addEventListener("click", function () {
                        if (envoyes[cle]) return
                        envoyes[cle] = r
                        g.querySelectorAll("button").forEach(function (x) { x.disabled = true; x.classList.toggle("choisi", x === b) })
                        if (navigator.vibrate) try { navigator.vibrate(30) } catch (e) {}
                        O.envoyer("sp", { etape: j.etape, r: r }).then(function () { son("clic") }).catch(function () {
                            delete envoyes[cle]
                            g.querySelectorAll("button").forEach(function (x) { x.disabled = false; x.classList.remove("choisi") })
                        })
                    })
                    g.appendChild(b)
                })
                f.appendChild(g)
                if (deja) f.appendChild(el("p", "sl-detail sl-centre", "Réponse envoyée !"))
                return
            }
            // Révélation
            const g = el("div", "sp-tel-choix")
            const mienne = (j.reponses || []).filter(function (x) { return O.estMoi(x.nom) })[0]
            ;["a", "b", "d"].forEach(function (r) {
                g.appendChild(el("span", "sp-tel-btn sp-" + r + (r === j.bonne ? " bonne" : " eteinte") + (mienne && mienne.r === r ? " choisi" : ""), r === "d" ? "Les deux" : j.choix[r]))
            })
            f.appendChild(g)
            if (joue) {
                const gain = j.gains && Object.keys(j.gains).filter(function (n) { return O.estMoi(n) }).map(function (n) { return j.gains[n] })[0]
                const ok = !!gain
                f.appendChild(el("p", "sp-tel-verdict " + (ok ? "ok" : "non"), ok ? (gain === 2 ? "⚡ Le plus rapide ! +2" : "Bien joué ! +" + gain) : (mienne ? "Raté !" : "Trop tard !")))
            }
            if (j.explication) f.appendChild(el("p", "sp-tel-explication", j.explication))
            if (j.eclair && !O.estMoi(j.eclair)) f.appendChild(el("p", "sl-detail sl-centre", "⚡ Le plus rapide : " + j.eclair))
            if (j.scores) f.appendChild(O.scores(j.scores, "Les scores"))
        }
    }
})()
