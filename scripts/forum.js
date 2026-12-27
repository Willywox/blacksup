// =========================================================
// FORUM SECRET — on parle sans savoir qui dit quoi
// En ligne : chacun écrit depuis son téléphone, les messages s'affichent sans nom.
// La tournée des secrets : tout le monde écrit un secret, puis un secret est tiré
// au hasard et dévoilé à tous. On en discute… et on recommence.
// Sur un seul téléphone : seulement la tournée des secrets (on se passe le téléphone).
// L'auteur d'un message ou d'un secret n'est jamais gardé ni envoyé aux autres.
// Rien n'est enregistré : tout disparaît à la fin de la partie.
// =========================================================

;(function () {

    const CLE_FS = "blacksup-forum"
    const MAX_MESSAGES = 120
    const LONGUEUR_MAX = 280

    // ---------- Affichage partagé des messages (téléphone de l'hôte et téléphones des joueurs) ----------
    // Répondre à un message : glisser le message vers la droite (comme WhatsApp), ou le toucher puis « Répondre ».
    function extrait(t) { t = String(t || ""); return t.length > 90 ? t.slice(0, 88) + "…" : t }
    function construireMsg(m, surRepondre) {
        const li = document.createElement("li")
        li.className = "fs-msg " + m.type
        li.dataset.id = m.id
        if (m.type === "secret") {
            const e = document.createElement("span"); e.className = "fs-msg-etiquette"; e.textContent = "🤫 Secret tiré au sort"
            li.appendChild(e)
        }
        if (m.rep) {
            const c = document.createElement("button"); c.type = "button"; c.className = "fs-citation"
            c.textContent = "↪ « " + m.rep.texte + " »"
            c.addEventListener("click", function (ev) {
                ev.stopPropagation()
                const ul = li.parentNode, cible = ul && ul.querySelector('[data-id="' + m.rep.id + '"]')
                if (!cible) return
                cible.scrollIntoView({ block: "center", behavior: "smooth" })
                cible.classList.remove("eclaire"); void cible.offsetWidth; cible.classList.add("eclaire")
            })
            li.appendChild(c)
        }
        const t = document.createElement("p"); t.textContent = m.texte
        li.appendChild(t)
        if (m.type !== "info" && surRepondre) {
            const flec = document.createElement("span"); flec.className = "fs-fleche"; flec.textContent = "↩"; flec.setAttribute("aria-hidden", "true")
            li.appendChild(flec)
            // Glisser vers la droite pour répondre
            let x0 = null, y0 = 0, dx = 0, glisse = false
            li.addEventListener("pointerdown", function (e) { if (e.pointerType === "mouse" && e.button !== 0) return; x0 = e.clientX; y0 = e.clientY; dx = 0; glisse = false })
            li.addEventListener("pointermove", function (e) {
                if (x0 === null) return
                const ddx = e.clientX - x0, ddy = e.clientY - y0
                if (!glisse && Math.abs(ddy) > 14 && Math.abs(ddy) > Math.abs(ddx)) { x0 = null; li.style.transform = ""; return }
                if (ddx > 8) { glisse = true; dx = Math.min(ddx, 90); li.style.transform = "translateX(" + dx + "px)"; li.classList.toggle("pret", dx > 55) }
            })
            const fin = function () {
                if (x0 === null) return
                x0 = null
                li.style.transform = ""
                li.classList.remove("pret")
                if (glisse && dx > 55) { if (navigator.vibrate) try { navigator.vibrate(12) } catch (e) { } surRepondre(m) }
            }
            li.addEventListener("pointerup", fin)
            li.addEventListener("pointercancel", fin)
            li.addEventListener("click", function (e) {
                if (glisse) { glisse = false; return }
                if (e.target.closest(".fs-citation, .fs-repondre")) return
                const deja = li.querySelector(".fs-repondre")
                document.querySelectorAll(".fs-repondre").forEach(function (b) { b.remove() })
                if (deja) return
                const b = document.createElement("button"); b.type = "button"; b.className = "fs-repondre"; b.textContent = "↩ Répondre"
                b.addEventListener("click", function (ev) { ev.stopPropagation(); b.remove(); surRepondre(m) })
                li.appendChild(b)
            })
        }
        return li
    }
    function rendreFilPartage(ul, msgs, surRepondre) {
        const der = msgs.length ? msgs[msgs.length - 1].id : 0
        if (ul.dataset.dernier === String(der) && ul.childElementCount === msgs.length) return
        const enBas = !ul.dataset.dernier || ul.scrollHeight - ul.scrollTop - ul.clientHeight < 60
        ul.dataset.dernier = String(der)
        ul.textContent = ""
        msgs.forEach(function (m) { ul.appendChild(construireMsg(m, surRepondre)) })
        if (enBas) ul.scrollTop = ul.scrollHeight
    }
    // La barre « Répondre à … » au-dessus du champ
    function majBarreReponse(barre, rep, surAnnuler) {
        barre.textContent = ""
        barre.hidden = !rep
        if (!rep) return
        const t = document.createElement("p"); t.className = "fs-reponse-texte"; t.textContent = "Répondre à « " + extrait(rep.texte) + " »"
        const x = document.createElement("button"); x.type = "button"; x.className = "fs-reponse-x"; x.setAttribute("aria-label", "Ne plus répondre"); x.textContent = "✕"
        x.addEventListener("click", surAnnuler)
        barre.appendChild(t); barre.appendChild(x)
    }
    window.ForumUI = { rendreFil: rendreFilPartage, majBarreReponse: majBarreReponse }

    let fs = null
    let reponseIci = null     // message auquel on répond depuis ce téléphone
    let quiEcrit = null      // joueur sans téléphone qui écrit son secret sur ce téléphone
    const dernierMsg = {}    // anti-flood : dernier message de chacun (jamais diffusé)

    function enLigne() { return !!(window.Salle && Salle.actif()) }
    function ici(nom) { return !enLigne() || !estEnLigne(nom) }
    function cle(n) { return String(n || "").toLowerCase() }
    function nettoyer(t) { return String(t || "").replace(/\s+/g, " ").trim().slice(0, LONGUEUR_MAX) }

    // ---------- Les joueurs ----------
    function joueursConfig() { return Array.from(document.querySelectorAll("#fs-joueurs .puce-texte")).map(function (t) { return t.textContent }) }
    function joueursSoiree() {
        const s = window.Soiree && Soiree.enCours && Soiree.enCours() && Soiree.etatPublic ? Soiree.etatPublic() : null
        return s && s.classement ? s.classement.map(function (j) { return j.nom }) : null
    }
    function ajouterJoueur(nom, anime) {
        nom = String(nom || "").trim().slice(0, 15)
        if (!nom) return false
        if (joueursConfig().some(function (n) { return cle(n) === cle(nom) })) { $("fs-aide").textContent = "« " + nom + " » est déjà là."; return false }
        const puce = document.createElement("span"); puce.className = "puce"
        const t = document.createElement("span"); t.className = "puce-texte"; t.textContent = nom
        const x = document.createElement("button"); x.type = "button"; x.className = "puce-retirer"; x.setAttribute("aria-label", "Retirer " + nom); x.innerHTML = iconeCroix(12)
        x.addEventListener("click", function () { son("clic"); puce.remove(); majConfig(); sauver() })
        puce.appendChild(t); puce.appendChild(x)
        $("fs-joueurs").appendChild(puce)
        if (anime) animer(puce, [{ opacity: 0, transform: "scale(.7)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.34,1.56,.64,1)" })
        majConfig()
        return true
    }
    function majConfig() {
        const n = joueursConfig().length
        $("fs-lancer").disabled = n < 2
        $("fs-aide").textContent = n < 2 ? "Il faut au moins 2 joueurs." : n + " joueurs : chacun écrit son secret à l'abri des regards, puis on en tire un au hasard."
    }
    function sauver() { memoire(CLE_FS, JSON.stringify({ joueurs: joueursConfig() })) }
    $("fs-champ-joueur").addEventListener("keydown", function (e) {
        if (e.key !== "Enter") return
        e.preventDefault()
        if (ajouterJoueur(this.value, true)) { son("clic"); this.value = ""; sauver() }
    })
    ;(function charger() {
        let r = null
        try { r = JSON.parse(memoire(CLE_FS) || "null") } catch (e) { r = null }
        ;((r && r.joueurs) || []).forEach(function (j) { ajouterJoueur(j, false) })
        majConfig()
    })()

    // ---------- Démarrage ----------
    function demarrer(joueurs) {
        fs = { partie: Date.now() % 1000000, seq: 0, joueurs: joueurs.slice(), messages: [], phase: "salon", tour: null, idMsg: 0 }
        quiEcrit = null
        info(enLigne() ? "Le forum est ouvert. Personne ne sait qui écrit quoi 🤫" : "Prêts ? Lancez une tournée de secrets.")
        majSalon()
    }
    $("fs-lancer").addEventListener("click", function () {
        sauver()
        demarrer(joueursConfig())
        afficher("ecran-fs-salon")
    })
    // Lancé depuis la soirée : on prend les joueurs de la soirée
    new MutationObserver(function () {
        // En quittant le forum, tout est effacé
        if (!$("ecran-fs-salon").classList.contains("actif")) { fs = null; quiEcrit = null; reponseIci = null; return }
        const s = joueursSoiree()
        if (!fs && !s && joueursConfig().length < 2) { location.hash = "#forum"; return }
        if (!fs || (s && fs.joueurs.join("|") !== s.join("|") && fs.phase === "salon" && !fs.tour)) demarrer(s || joueursConfig())
        else majSalon()
    }).observe($("ecran-fs-salon"), { attributes: true, attributeFilter: ["class"] })

    function etape() { return fs.partie + "-" + fs.seq }
    function poster(type, texte, rep) {
        fs.idMsg++
        const m = { id: fs.idMsg, type: type, texte: texte, t: Date.now() }
        if (rep) m.rep = rep
        fs.messages.push(m)
        if (fs.messages.length > MAX_MESSAGES) fs.messages.splice(0, fs.messages.length - MAX_MESSAGES)
    }
    function info(t) { poster("info", t) }

    // ---------- Les messages anonymes ----------
    function recevoirMessage(texte, de, repId) {
        texte = nettoyer(texte)
        if (!fs || !texte) return
        const k = cle(de || "hote"), now = Date.now()
        if (dernierMsg[k] && now - dernierMsg[k] < 800) return
        dernierMsg[k] = now
        const orig = repId ? fs.messages.filter(function (m) { return m.id === repId && m.type !== "info" })[0] : null
        poster("msg", texte, orig ? { id: orig.id, texte: extrait(orig.texte) } : null)
        son("clic")
        majSalon()
    }
    function envoyerDepuisIci() {
        const c = $("fs-champ")
        const t = nettoyer(c.value)
        if (!t) return
        c.value = ""
        const r = reponseIci
        reponseIci = null
        majBarreReponse($("fs-reponse"), null)
        recevoirMessage(t, "__hote", r ? r.id : 0)
    }
    function repondreIci(m) {
        reponseIci = m
        majBarreReponse($("fs-reponse"), m, function () { reponseIci = null; majBarreReponse($("fs-reponse"), null) })
        $("fs-champ").focus()
    }
    $("fs-envoyer").addEventListener("click", envoyerDepuisIci)
    $("fs-champ").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); envoyerDepuisIci() } })

    // ---------- La tournée des secrets ----------
    function lancerTournee() {
        if (!fs) return
        fs.tour = { ecrit: {}, pool: [], deja: 0 }
        fs.phase = "ecriture"
        fs.seq++
        quiEcrit = null
        son("lancer")
        info("Nouvelle tournée : chacun écrit un secret 🤐")
        majSalon()
    }
    function ecrire(nom, texte) {
        texte = nettoyer(texte)
        if (!fs || fs.phase !== "ecriture" || !texte) return
        const n = fs.joueurs.filter(function (x) { return cle(x) === cle(nom) })[0]
        if (!n) return
        // Autant de secrets qu'on veut (jusqu'à 15 par tournée, et pas deux fois le même)
        const k = cle(n)
        if ((fs.tour.ecrit[k] || 0) >= 15 || fs.tour.pool.indexOf(texte) !== -1) return
        fs.tour.ecrit[k] = (fs.tour.ecrit[k] || 0) + 1
        // On range le secret au hasard dans la pile : impossible de retrouver l'ordre d'écriture
        const p = fs.tour.pool
        p.splice(Math.floor(Math.random() * (p.length + 1)), 0, texte)
        son("clic")
        majSalon()
    }
    function combienOntEcrit() { return Object.keys(fs.tour.ecrit).length }
    // Au moins 2 personnes différentes ont écrit : sinon on saurait de qui vient le secret
    function peutTirer() { return fs.tour.pool.length >= 2 && combienOntEcrit() >= 2 }
    function tirer() {
        if (!fs || !fs.tour || !fs.tour.pool.length) return
        if (fs.phase !== "ecriture" && fs.phase !== "revele") return
        const i = Math.floor(Math.random() * fs.tour.pool.length)
        const s = fs.tour.pool.splice(i, 1)[0]
        fs.tour.courant = s
        fs.tour.deja++
        fs.phase = "revele"
        fs.seq++
        quiEcrit = null
        poster("secret", s)
        son("trouve")
        majSalon()
        animer($("fs-secret"), [{ opacity: 0, transform: "scale(.9) rotate(-2deg)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.34,1.56,.64,1)" })
    }
    function retourForum() {
        if (!fs) return
        fs.phase = "salon"
        fs.tour = null
        fs.seq++
        quiEcrit = null
        majSalon()
    }
    $("fs-tournee").addEventListener("click", lancerTournee)
    // On tire quand on est prêt ; au moins 2 secrets, sinon on saurait de qui il vient
    $("fs-reveler").addEventListener("click", function () {
        if (!fs || fs.phase !== "ecriture" || !peutTirer()) return
        if (combienOntEcrit() < fs.joueurs.length && this.dataset.confirme !== "1") { this.dataset.confirme = "1"; this.textContent = "Tout le monde n'a pas écrit. Tirer quand même ?"; return }
        tirer()
    })
    $("fs-autre").addEventListener("click", tirer)
    $("fs-nouvelle").addEventListener("click", lancerTournee)
    $("fs-retour-forum").addEventListener("click", retourForum)
    $("fs-annuler-tournee").addEventListener("click", retourForum)

    // Écrire le secret d'un joueur sans téléphone, sur ce téléphone
    $("fs-saisie-ok").addEventListener("click", function () {
        const t = nettoyer($("fs-saisie-champ").value)
        if (!t || !quiEcrit) return
        const n = quiEcrit
        $("fs-saisie-champ").value = ""
        quiEcrit = null
        ecrire(n, t)
    })
    $("fs-saisie-annuler").addEventListener("click", function () { quiEcrit = null; $("fs-saisie-champ").value = ""; majSalon() })

    // ---------- Affichage ----------
    function majSalon() {
        if (!fs) return
        const ligne = enLigne()
        $("fs-fil-bloc").hidden = !ligne
        if (ligne) rendreFilPartage($("fs-fil"), fs.messages, repondreIci)
        $("fs-ecrire").hidden = !ligne
        const ph = fs.phase
        $("fs-salon-actions").hidden = ph !== "salon"
        $("fs-panneau-ecriture").hidden = ph !== "ecriture"
        $("fs-panneau-revele").hidden = ph !== "revele"
        $("fs-intro").hidden = ph !== "salon" || ligne
        if (ph === "ecriture") {
            const n = combienOntEcrit(), tot = fs.joueurs.length
            // Pas de compteur ni de liste : on sait seulement si tout le monde a écrit
            $("fs-ecrits").textContent = n >= tot ? "tout le monde a écrit ✓" : "tout le monde n'a pas encore écrit"
            $("fs-ecriture-consigne").textContent = ligne
                ? "Chacun écrit ses secrets sur son téléphone, autant qu'il veut. Personne ne saura qui a écrit quoi."
                : "Passez le téléphone : chacun touche son prénom et écrit son secret, à l'abri des regards. On peut en écrire autant qu'on veut."
            const z = $("fs-qui")
            z.textContent = ""
            // Seulement les joueurs sans téléphone, pour écrire ici (en ligne, les autres écrivent sur leur téléphone)
            fs.joueurs.forEach(function (nom) {
                if (!ici(nom)) return
                const b = document.createElement("button"); b.type = "button"; b.className = "sig-puce"
                b.textContent = (ligne ? "Écrire un secret (" + nom + ")" : nom + " écrit")
                b.addEventListener("click", function () { quiEcrit = nom; majSalon(); setTimeout(function () { $("fs-saisie-champ").focus() }, 60) })
                z.appendChild(b)
            })
            const rev = $("fs-reveler")
            rev.disabled = !peutTirer()
            if (rev.dataset.etape !== etape() + "|" + n) { rev.dataset.etape = etape() + "|" + n; rev.dataset.confirme = ""; rev.textContent = "Tirer un secret au hasard" }
            $("fs-reveler-aide").textContent = !peutTirer() ? "Il faut des secrets d'au moins 2 personnes pour tirer (sinon on saurait de qui il vient)." : "Tirez quand vous êtes prêts."
        }
        // Le panneau privé d'écriture (joueur sans téléphone)
        $("fs-saisie").hidden = !(ph === "ecriture" && quiEcrit)
        if (quiEcrit) $("fs-saisie-titre").textContent = "Le secret de " + quiEcrit
        if (ph === "revele") {
            $("fs-secret").textContent = "« " + fs.tour.courant + " »"
            const reste = fs.tour.pool.length
            $("fs-autre").hidden = !reste
            $("fs-autre").textContent = "Un autre secret (" + reste + (reste > 1 ? " restants)" : " restant)")
            $("fs-revele-aide").textContent = ligne ? "Discutez-en dans le forum… sans dire qui l'a écrit 😏" : "Alors, c'est à qui ? Discutez-en !"
        }
        if (window.diffuserJeu) diffuserJeu()
    }

    // ---------- En ligne ----------
    JEUX_SOIREE.forum = {
        enLigne: function () {
            if (!fs) return { public: { phase: "attente" } }
            const p = { phase: fs.phase, etape: etape(), messages: fs.messages.slice(-60), total: fs.joueurs.length }
            if (fs.tour) { p.tousOntEcrit = combienOntEcrit() >= fs.joueurs.length; p.restants = fs.tour.pool.length }
            if (fs.phase === "revele") p.secret = fs.tour.courant
            // Aucune information privée : chaque téléphone retient lui-même ce qu'il a envoyé
            return { public: p, prives: {} }
        },
        surMessage: function (type, de, d) {
            if (!fs || !d) return
            if (type === "fs-msg") recevoirMessage(d.texte, de, parseInt(d.rep, 10) || 0)
            else if (type === "fs-secret" && d.etape === etape()) ecrire(de, d.texte)
        }
    }
})()
