// =========================================================
// TÉLÉPHONE DESSINÉ — le téléphone arabe, en dessins.
// Une phrase → quelqu'un la dessine → quelqu'un devine le dessin → quelqu'un dessine
// ce qu'il a lu… À la fin, on fait défiler chaque chaîne : fous rires garantis.
// En ligne : tout le monde joue en même temps, une chaîne par joueur, chacun sur son téléphone.
// Sans téléphones : une chaîne, on se passe le téléphone (chacun ne voit que l'étape d'avant).
// Entracte : pas de points.
// =========================================================

;(function () {

    const CLE_TD = "blacksup-telephone"
    const DUREES = { ecrire: 50000, dessin: 90000, deviner: 45000 }
    const ETAPES_MAX = 8
    let td = null
    let enJeuTD = false
    let minuteur = null, tic = null
    let piochePhrases = []
    let pret = false

    const liste = listeJoueurs({
        puces: $("td-joueurs"), champ: $("td-champ"), bouton: $("td-ajouter"), aide: $("td-aide"),
        min: 3, max: 12, cle: CLE_TD,
        auChangement: function (n) {
            $("td-compte").textContent = n ? "· " + n : ""
            $("td-lancer").disabled = n < 3
            if (pret) majModeInfo()
        }
    })
    function phrasesEcrites() { const r = document.querySelector('input[name="td-phrases"]:checked'); return !r || r.value === "nous" }
    ;(function () {
        try { const r = JSON.parse(memoire(CLE_TD) || "null"); if (r && r.phrases) { const e = document.getElementById("td-phrases-" + r.phrases); if (e) e.checked = true } } catch (e) {}
    })()
    function sauverReglages() {
        let r = {}
        try { r = JSON.parse(memoire(CLE_TD) || "{}") || {} } catch (e) { r = {} }
        r.phrases = phrasesEcrites() ? "nous" : "jeu"
        memoire(CLE_TD, JSON.stringify(r))
    }
    document.querySelectorAll('input[name="td-phrases"]').forEach(function (r) { r.addEventListener("change", sauverReglages) })

    function enLigne() { return !!(window.Salle && Salle.actif()) }
    function ici(nom) { return !enLigne() || !estEnLigne(nom) }
    function maintenant() { return window.Salle && Salle.maintenantServeur ? Salle.maintenantServeur() : Date.now() }
    function modeLigne(noms) { return enLigne() && noms.some(function (n) { return !ici(n) }) }
    function majModeInfo() {
        const noms = liste.noms()
        $("td-mode-info").textContent = modeLigne(noms)
            ? "En ligne : tout le monde joue en même temps, chacun sur son téléphone. Ceux qui n'en ont pas jouent sur celui-ci."
            : "Un seul téléphone : on se le passe, chacun ne voit que l'étape d'avant. (Lancez une partie en ligne pour jouer tous en même temps.)"
    }
    function nouvellePhrase() {
        if (!piochePhrases.length) piochePhrases = melanger(TELEPHONE_PHRASES.slice())
        return piochePhrases.pop()
    }

    // ---------- Lancement ----------
    function lancer() {
        const noms = liste.noms()
        if (noms.length < 3) return
        liste.sauver(); sauverReglages()
        const ligne = modeLigne(noms)
        const ordre = melanger(noms.slice())
        const nbChaines = ligne ? ordre.length : 1
        const ecrire = phrasesEcrites()
        td = {
            partie: Date.now() % 1000000,
            noms: ordre, ligne: ligne, ecrire: ecrire,
            S: ligne ? Math.min(ordre.length, ETAPES_MAX) : ordre.length,
            s: 0, phase: "jeu", recus: {}, debut: Math.floor(Math.random() * ordre.length),
            chaines: []
        }
        for (let c = 0; c < nbChaines; c++) {
            td.chaines.push({ depart: ecrire ? (ligne ? ordre[c] : ordre[td.debut]) : null, items: ecrire ? [] : [{ type: "texte", auteur: null, v: nouvellePhrase() }] })
        }
        enJeuTD = true
        musique(false)
        if (window.garderEcranAllume) window.garderEcranAllume(true)
        afficher("ecran-td-jeu")
        commencerEtape()
    }
    $("td-lancer").addEventListener("click", lancer)
    $("td-rejouer").addEventListener("click", function () { son("lancer"); lancer() })

    function cleEtape() { return td.partie + "-" + td.s }
    function genreEtape(s) {
        const t = td.ecrire ? (s % 2 === 0 ? "texte" : "dessin") : (s % 2 === 0 ? "dessin" : "texte")
        if (t === "dessin") return "dessin"
        return td.ecrire && s === 0 ? "ecrire" : "deviner"
    }
    // Qui fait quoi à cette étape
    function taches() {
        const N = td.noms.length, s = td.s, genre = genreEtape(s)
        if (!td.ligne) {
            const ch = td.chaines[0]
            return [{ nom: td.noms[(td.debut + s) % N], c: 0, genre: genre, modele: ch.items[ch.items.length - 1] || null }]
        }
        return td.noms.map(function (nom, P) {
            const c = ((P - s) % N + N) % N
            const ch = td.chaines[c]
            return { nom: nom, c: c, genre: genre, modele: ch.items[ch.items.length - 1] || null }
        })
    }
    function tacheDe(nom) { return taches().filter(function (t) { return memeNom(t.nom, nom) })[0] }
    const TITRES = { ecrire: "Écrivez une phrase", dessin: "Dessinez !", deviner: "Devinez le dessin" }

    function commencerEtape() {
        clearTimeout(minuteur); clearInterval(tic)
        td.recus = {}
        const genre = genreEtape(td.s)
        $("td-entete").textContent = "Étape " + (td.s + 1) + " sur " + td.S
        $("td-titre").textContent = td.ligne ? (genre === "ecrire" ? "Tout le monde écrit une phrase" : (genre === "dessin" ? "Tout le monde dessine" : "Tout le monde devine")) : TITRES[genre]
        localEnCours = null
        if (td.ligne) {
            td.finServeur = maintenant() + DUREES[genre]
            $("td-chrono").hidden = false
            tic = setInterval(majChrono, 250); majChrono()
            minuteur = setTimeout(function () { if (td && td.phase === "jeu") finEtape() }, DUREES[genre] + 3000)
            $("td-suite").hidden = false
            $("td-suite").textContent = "Passer à la suite"
            $("td-suite").classList.remove("confirmer")
            $("td-tache").hidden = true
            majSuivi()
        } else {
            td.finServeur = 0
            $("td-chrono").hidden = true
            $("td-suite").hidden = true
            $("td-faits").hidden = true
            $("td-locaux").hidden = true
            ouvrirTacheLocale(taches()[0])
        }
        if (window.diffuserJeu) diffuserJeu()
    }
    function majChrono() {
        if (!td || !td.finServeur) return
        const s = Math.max(0, Math.ceil((td.finServeur - maintenant()) / 1000))
        $("td-chrono").textContent = s + " s"
        $("td-chrono").classList.toggle("urgent", s <= 10)
    }
    // Qui a fini (sans jamais montrer ce que les gens ont fait)
    function majSuivi() {
        const ul = $("td-faits")
        ul.hidden = false
        ul.textContent = ""
        taches().forEach(function (t) {
            const li = document.createElement("li")
            const fait = !!td.recus[t.c]
            li.className = fait ? "fait" : ""
            li.textContent = (fait ? "✓ " : "… ") + t.nom
            ul.appendChild(li)
        })
        // Ceux qui n'ont pas de téléphone jouent ici, chacun son tour
        const z = $("td-locaux")
        z.textContent = ""
        const locaux = taches().filter(function (t) { return ici(t.nom) && !td.recus[t.c] })
        z.hidden = !locaux.length || !!localEnCours
        locaux.forEach(function (t) {
            const b = document.createElement("button"); b.type = "button"; b.className = "so-bandeau-btn"
            b.textContent = t.nom + " · à toi (" + { ecrire: "écrire", dessin: "dessiner", deviner: "deviner" }[t.genre] + ")"
            b.addEventListener("click", function () { ouvrirTacheLocale(t) })
            z.appendChild(b)
        })
    }

    // ---------- Une tâche sur l'écran de l'hôte (cachée tant que le bon joueur n'a pas touché) ----------
    let localEnCours = null
    function ouvrirTacheLocale(t) {
        localEnCours = t
        $("td-locaux").hidden = true
        const z = $("td-tache")
        z.hidden = false
        z.textContent = ""
        const cache = document.createElement("div"); cache.className = "td-cache"
        const p1 = document.createElement("p"); p1.className = "etiquette"; p1.textContent = td.ligne ? "Au tour de" : "Passe le téléphone à"
        const p2 = document.createElement("p"); p2.className = "nom-equipe"; p2.textContent = t.nom
        const p3 = document.createElement("p"); p3.className = "consigne"; p3.textContent = "Les autres, ne regardez pas !"
        const go = document.createElement("button"); go.type = "button"; go.className = "btn btn-or"; go.textContent = "C'est moi, j'y vais"
        cache.appendChild(p1); cache.appendChild(p2); cache.appendChild(p3); cache.appendChild(go)
        if (td.ligne) {
            const an = document.createElement("button"); an.type = "button"; an.className = "lien-discret"; an.textContent = "Annuler"
            an.style.cssText = "background:none;border:0;cursor:pointer"
            an.addEventListener("click", fermerTacheLocale)
            cache.appendChild(an)
        }
        z.appendChild(cache)
        go.addEventListener("click", function () {
            z.textContent = ""
            construireTache(z, t.genre, t.modele, function (v) {
                fermerTacheLocale()
                rendre(t.nom, v)
            })
            z.scrollIntoView({ block: "start", behavior: reduit ? "auto" : "smooth" })
        })
    }
    function fermerTacheLocale() {
        localEnCours = null
        $("td-tache").hidden = true
        $("td-tache").textContent = ""
        if (td && td.phase === "jeu" && td.ligne) majSuivi()
    }

    // Ce qu'un joueur a sous les yeux (aussi utilisé sur les téléphones)
    function construireTache(zone, genre, modele, auValider) {
        const box = document.createElement("div"); box.className = "td-tache-boite"
        const consigne = document.createElement("p"); consigne.className = "td-consigne"
        if (genre === "ecrire") consigne.textContent = "Écris une phrase à faire dessiner (drôle, mais dessinable !)"
        else if (genre === "dessin") consigne.textContent = "Dessine cette phrase :"
        else consigne.textContent = "Qu'est-ce que ce dessin représente ?"
        box.appendChild(consigne)
        if (modele && genre === "dessin") {
            const q = document.createElement("p"); q.className = "td-phrase"; q.textContent = modele.v || "…"
            box.appendChild(q)
        }
        if (modele && genre === "deviner") {
            const cadre = document.createElement("div"); cadre.className = "td-cadre"
            cadre.appendChild(Dessin.afficher(modele.v, Math.min(320, (zone.clientWidth || 320) - 8)))
            box.appendChild(cadre)
        }
        zone.appendChild(box)
        let lire
        const valider = document.createElement("button"); valider.type = "button"; valider.className = "btn btn-or"
        if (genre === "dessin") {
            const ard = Dessin.creer(box, { max: 400 })
            lire = function () { return ard.valeur() }
            valider.textContent = "J'ai fini mon dessin"
        } else {
            const champ = document.createElement("input")
            champ.type = "text"; champ.className = "saisie td-champ"; champ.maxLength = 80; champ.autocomplete = "off"
            champ.setAttribute("autocapitalize", "sentences"); champ.setAttribute("enterkeyhint", "send")
            champ.placeholder = genre === "ecrire" ? "Ex. : Un chat qui fait du ski" : "Ta réponse"
            box.appendChild(champ)
            lire = function () { return champ.value.trim() }
            valider.textContent = "Valider"
            champ.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); valider.click() } })
            setTimeout(function () { try { champ.focus({ preventScroll: true }) } catch (e) {} }, 80)
        }
        box.appendChild(valider)
        let fait = false
        function envoyer(force) {
            if (fait) return
            const v = lire()
            if (!v && !force) {
                valider.textContent = genre === "dessin" ? "Dessine quelque chose d'abord !" : "Écris quelque chose d'abord !"
                setTimeout(function () { valider.textContent = genre === "dessin" ? "J'ai fini mon dessin" : "Valider" }, 1800)
                return
            }
            fait = true
            valider.disabled = true
            auValider(v)
        }
        valider.addEventListener("click", function () { envoyer(false) })
        return { forcer: function () { envoyer(true) }, lire: lire, deja: function () { return fait } }
    }

    // ---------- Réception ----------
    function propre(genre, v) {
        if (genre === "dessin") return typeof v === "string" && v.length <= Dessin.MAX && /^[A-Za-z0-9_.\-]*$/.test(v) ? v : ""
        return String(v || "").replace(/\s+/g, " ").trim().slice(0, 80)
    }
    function rendre(nom, v) {
        if (!td || td.phase !== "jeu") return false
        const t = tacheDe(nom)
        if (!t || td.recus[t.c]) return false
        td.recus[t.c] = { type: t.genre === "dessin" ? "dessin" : "texte", auteur: t.nom, v: propre(t.genre, v), genre: t.genre }
        son("clic")
        if (!td.ligne) { finEtape(); return true }
        majSuivi()
        if (taches().every(function (x) { return td.recus[x.c] })) setTimeout(function () { if (td && td.phase === "jeu" && taches().every(function (x) { return td.recus[x.c] })) finEtape() }, 700)
        if (window.diffuserJeu) diffuserJeu()
        return true
    }
    function finEtape() {
        clearTimeout(minuteur); clearInterval(tic)
        fermerTacheLocale()
        taches().forEach(function (t) {
            let it = td.recus[t.c]
            if (!it) it = { type: t.genre === "dessin" ? "dessin" : "texte", auteur: t.nom, v: "", genre: t.genre }
            // Une phrase de départ oubliée : le jeu en choisit une
            if (it.genre === "ecrire" && !it.v) { it.v = nouvellePhrase(); it.auteur = null; td.chaines[t.c].depart = null }
            else if (it.type === "texte" && !it.v) it.v = "(rien du tout 🤷)"
            delete it.genre
            td.chaines[t.c].items.push(it)
        })
        td.s++
        if (td.s >= td.S) { ouvrirAlbum(); return }
        son("tic")
        commencerEtape()
    }
    $("td-suite").addEventListener("click", function () {
        if (!td || td.phase !== "jeu") return
        const b = this
        if (!b.classList.contains("confirmer") && Object.keys(td.recus).length < taches().length) {
            b.classList.add("confirmer"); b.textContent = "Toucher encore (ceux qui n'ont pas fini passent)"
            setTimeout(function () { b.classList.remove("confirmer"); b.textContent = "Passer à la suite" }, 3000)
            return
        }
        finEtape()
    })

    // ---------- L'album : on dévoile les chaînes ----------
    function ouvrirAlbum() {
        td.phase = "album"
        td.album = { c: 0, k: 1 }
        enJeuTD = false
        if (window.garderEcranAllume) window.garderEcranAllume(false)
        afficher("ecran-td-album")
        $("td-alb-fin").hidden = true
        $("td-alb-suivant").hidden = false
        rendreAlbum(true)
        son("fin-manche")
    }
    function libelleAuteur(it, i) {
        if (!it.auteur) return "Le jeu a choisi"
        if (it.type === "dessin") return it.auteur + " a dessiné"
        return it.auteur + (i === 0 ? " a écrit" : " a deviné")
    }
    function elementItem(it, i, taille) {
        const li = document.createElement("li"); li.className = "td-item " + it.type
        const a = document.createElement("p"); a.className = "td-auteur"; a.textContent = libelleAuteur(it, i)
        li.appendChild(a)
        if (it.type === "dessin") {
            const cadre = document.createElement("div"); cadre.className = "td-cadre"
            if (it.v) cadre.appendChild(Dessin.afficher(it.v, taille))
            else { const v = document.createElement("p"); v.className = "td-vide"; v.textContent = "(page blanche)"; cadre.appendChild(v) }
            li.appendChild(cadre)
        } else {
            const p = document.createElement("p"); p.className = "td-bulle"; p.textContent = it.v
            li.appendChild(p)
        }
        return li
    }
    function titreChaine(ch) { return ch.depart ? "La chaîne " + (/^[aeiouyhâàéèêëîïôöûüAEIOUYHÂÀÉÈÊËÎÏÔÖÛÜ]/.test(ch.depart) ? "d'" : "de ") + ch.depart : "La phrase du jeu" }
    function rendreAlbum(complet) {
        const ch = td.chaines[td.album.c]
        $("td-alb-entete").textContent = td.chaines.length > 1 ? "Chaîne " + (td.album.c + 1) + " sur " + td.chaines.length : "L'album"
        $("td-alb-titre").textContent = titreChaine(ch)
        const ol = $("td-alb-liste")
        const taille = Math.min(300, ($("ecran-td-album").clientWidth || 340) - 60)
        if (complet) {
            ol.textContent = ""
            ch.items.slice(0, td.album.k).forEach(function (it, i) { ol.appendChild(elementItem(it, i, taille)) })
        } else {
            const li = elementItem(ch.items[td.album.k - 1], td.album.k - 1, taille)
            ol.appendChild(li)
            animer(li, [{ opacity: 0, transform: "translateY(16px) scale(.97)" }, { opacity: 1, transform: "none" }], { duration: 360, easing: "cubic-bezier(.2,.7,.2,1)" })
            setTimeout(function () { li.scrollIntoView({ block: "center", behavior: reduit ? "auto" : "smooth" }) }, 40)
        }
        const finChaine = td.album.k >= ch.items.length
        $("td-alb-suivant").textContent = !finChaine ? "Suivant" : (td.album.c < td.chaines.length - 1 ? "Chaîne suivante" : "Terminer")
        if (window.diffuserJeu) diffuserJeu()
    }
    $("td-alb-suivant").addEventListener("click", function () {
        if (!td || td.phase !== "album") return
        const ch = td.chaines[td.album.c]
        if (td.album.k < ch.items.length) { td.album.k++; son("clic"); rendreAlbum(false); return }
        if (td.album.c < td.chaines.length - 1) {
            td.album.c++; td.album.k = 1
            son("lancer")
            rendreAlbum(true)
            $("ecran-td-album").scrollTop = 0; window.scrollTo(0, 0)
            return
        }
        td.phase = "fin"
        $("td-alb-suivant").hidden = true
        $("td-alb-fin").hidden = false
        finSoiree("telephone", null, "ecran-td-album")
        confettis()
        son("victoire", { ensuite: function () { musique(true) } })
        if (window.diffuserJeu) diffuserJeu()
    })

    window.abandonnerTelephone = function () {
        if (!enJeuTD) return
        enJeuTD = false
        clearTimeout(minuteur); clearInterval(tic)
        if (window.garderEcranAllume) window.garderEcranAllume(false)
    }

    // ---------- En ligne ----------
    JEUX_SOIREE.telephone = {
        enLigne: function (ecran) {
            if (!td || ecran === "ecran-td-config" || ecran === "ecran-td-regles") return { public: { phase: "preparation" } }
            if (td.phase === "jeu") {
                const prives = {}
                const ts = taches()
                ts.forEach(function (t) {
                    if (!ici(t.nom) && !td.recus[t.c]) prives[t.nom] = { tache: { cle: cleEtape(), genre: t.genre, modele: t.modele ? { type: t.modele.type, v: t.modele.v } : null } }
                })
                return {
                    public: {
                        phase: "jeu", etape: cleEtape(), numero: "Étape " + (td.s + 1) + " sur " + td.S, genre: genreEtape(td.s),
                        finServeur: td.finServeur || null, ligne: td.ligne,
                        faits: ts.filter(function (t) { return td.recus[t.c] }).map(function (t) { return t.nom }),
                        joueurs: td.noms, total: ts.length
                    },
                    prives: prives
                }
            }
            const ch = td.chaines[td.album ? td.album.c : 0]
            return { public: {
                phase: td.phase, etape: td.partie + "-a-" + td.album.c + "-" + td.album.k + (td.phase === "fin" ? "-fin" : ""),
                numero: td.chaines.length > 1 ? "Chaîne " + (td.album.c + 1) + " sur " + td.chaines.length : "L'album",
                titre: titreChaine(ch),
                items: ch.items.slice(0, td.album.k).map(function (it, i) { return { type: it.type, auteur: libelleAuteur(it, i), v: it.v } })
            } }
        },
        surMessage: function (type, de, d) {
            if (type !== "td-rendu" || !td || td.phase !== "jeu" || !d || d.cle !== cleEtape()) return
            rendre(de, d.v)
        },
        remplir: function (joueurs) { liste.remplacer(joueurs) }, presents: liste.noms, ajouter: liste.ajouter
    }

    // ---------- Affichage sur les téléphones ----------
    const envoyes = {}
    let auto = null
    window.RENDUS_EXT = window.RENDUS_EXT || {}
    window.RENDUS_EXT.telephone = {
        // Pendant qu'on dessine ou qu'on écrit, l'écran ne doit pas se reconstruire
        garder: function (j, p) { return j.phase === "jeu" && !!(p.tache && p.tache.cle === j.etape && !envoyes[p.tache.cle]) },
        rendre: function (f, j, p, O) {
            const el = O.el
            clearTimeout(auto)
            if (j.phase === "preparation") { f.appendChild(O.carteInfo("Téléphone dessiné", "Préparez vos crayons…", "Écrire, dessiner, deviner : à la fin, on regarde ce que c'est devenu.")); return }
            if (j.phase === "jeu") {
                f.appendChild(el("p", "sl-etiquette sl-centre", j.numero))
                if (j.finServeur) { const ch = O.chrono(j.finServeur, ""); ch.classList.add("sp-tel-chrono"); f.appendChild(ch) }
                const t = p.tache
                if (t && t.cle === j.etape && !envoyes[t.cle]) {
                    const zone = el("div", "td-tel-zone")
                    f.appendChild(zone)
                    // L'ardoise a besoin de connaître sa largeur : on la construit une fois affichée
                    setTimeout(function () {
                        const ctrl = construireTache(zone, t.genre, t.modele, function (v) {
                            envoyes[t.cle] = true
                            O.envoyer("td-rendu", { cle: t.cle, v: v }).then(function () { son("clic"); O.reconstruire() }).catch(function () {
                                delete envoyes[t.cle]
                                O.reconstruire()
                            })
                        })
                        // Le temps est écoulé : on envoie ce qu'il y a
                        if (j.finServeur) {
                            const reste = j.finServeur - O.maintenantServeur() - 800
                            auto = setTimeout(function () { if (!ctrl.deja() && !envoyes[t.cle]) ctrl.forcer() }, Math.max(0, reste))
                        }
                    }, 0)
                    return
                }
                const joue = (j.joueurs || []).some(O.estMoi)
                const n = (j.faits || []).length
                f.appendChild(O.carteInfo("", joue ? (envoyes[j.etape] || (j.faits || []).some(O.estMoi) ? "C'est envoyé !" : "Ça se passe sur l'écran de l'hôte") : "Tu regardes cette partie", "Ont fini : " + n + " / " + j.total))
                return
            }
            // L'album
            f.appendChild(el("p", "sl-etiquette sl-centre", j.numero))
            f.appendChild(el("p", "sp-tel-theme", j.titre))
            const ol = el("ol", "td-alb-liste tel")
            const taille = Math.min(300, (document.getElementById("sl-contenu").clientWidth || 320) - 40)
            ;(j.items || []).forEach(function (it, i) {
                const li = el("li", "td-item " + it.type)
                li.appendChild(el("p", "td-auteur", it.auteur))
                if (it.type === "dessin") {
                    const cadre = el("div", "td-cadre")
                    if (it.v) cadre.appendChild(Dessin.afficher(it.v, taille)); else cadre.appendChild(el("p", "td-vide", "(page blanche)"))
                    li.appendChild(cadre)
                } else li.appendChild(el("p", "td-bulle", it.v))
                ol.appendChild(li)
            })
            f.appendChild(ol)
            setTimeout(function () { const d = ol.lastElementChild; if (d) d.scrollIntoView({ block: "center", behavior: "smooth" }) }, 60)
            if (j.phase === "fin") f.appendChild(el("p", "sl-detail sl-centre", "C'est la fin de l'album !"))
            f.appendChild(el("p", "sl-detail", "Entracte · sans points"))
        }
    }

    new MutationObserver(function () { if ($("ecran-td-config").classList.contains("actif")) majModeInfo() })
        .observe($("ecran-td-config"), { attributes: true, attributeFilter: ["class"] })
    pret = true
    majModeInfo()
})()
