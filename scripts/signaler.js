// =========================================================
// SIGNALER — un petit « ⓘ signaler » sous les mots, questions et chansons
// une fois qu'ils sont révélés. Le signalement part sur le serveur
// (api/signalements.php) ; la page #signalements affiche la liste à corriger.
// Sans réseau, le signalement attend dans le téléphone et repart plus tard.
// =========================================================
(function () {
    const API = "api/signalements.php"
    const CLE_ATTENTE = "blacksup-signalements-en-attente"
    const RAISONS = ["Personne ne connaît", "C'est faux", "Pas clair", "Pas drôle", "Choquant", "Déjà vu trop souvent"]

    // Où placer le lien, et ce qu'on peut signaler (lu au moment du clic)
    function texteDe(id) { const e = document.getElementById(id); return e ? e.textContent.trim() : "" }
    const ENDROITS = [
        { jeu: "Black's Up", ancre: "verif-titre", elements: function () { return Array.from(document.querySelectorAll("#liste-mots input")).map(function (c) { return c.value }) } },
        { jeu: "Passe-Mot", ancre: "pm-res-mot", elements: function () { return [texteDe("pm-res-mot")] } },
        { jeu: "Songs Up", ancre: "su-res-artiste", elements: function () { return [texteDe("su-res-titre") + (texteDe("su-res-artiste") ? " — " + texteDe("su-res-artiste") : "")] } },
        { jeu: "Infiltré", ancre: "inf-fin-mots", elements: function () { return [texteDe("inf-fin-mots")] } },
        { jeu: "Qui de nous", ancre: "qdn-carte", elements: function () { return [texteDe("qdn-question")] } },
        { jeu: "Mytho", ancre: "my-recit-theme", elements: function () { return [texteDe("my-recit-theme")] } },
        { jeu: "100 personnes ont dit", ancre: "sd-res-q", elements: function () { return [texteDe("sd-res-q")] } },
        { jeu: "Sel ou Poivre", ancre: "sp-choix", elements: function () { const e = document.getElementById("sp-carte"); return e && !e.hidden && e.classList.contains("ok") ? [texteDe("sp-theme") + " → " + texteDe("sp-prop")] : [] } },
        { jeu: "Les Z'amours", ancre: "za-rev-q", elements: function () { return [texteDe("za-rev-q")] } },
        { jeu: "Les 9", ancre: "nf-res-q", elements: function () {
            const q = texteDe("nf-res-q")
            return [{ label: "Toute la question", texte: q }].concat(Array.from(document.querySelectorAll("#nf-res-liste .nf-ligne-texte")).map(function (e) {
                const r = e.textContent.trim()
                return { label: r, texte: q + " → " + r.replace(/^💣\s*/, "bombe : ") }
            }))
        } }
    ]

    let courant = null          // { jeu, elements }
    let choixElement = null
    let choixRaison = null

    function lienSignaler(endroit) {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "lien-signaler"
        b.setAttribute("data-son", "aucun")
        b.innerHTML = '<span class="i-rond" aria-hidden="true">i</span>signaler'
        b.setAttribute("aria-label", "Signaler ce contenu")
        b.addEventListener("click", function (e) {
            e.preventDefault(); e.stopPropagation()
            const els = endroit.elements().filter(Boolean).map(function (x) { return typeof x === "string" ? { label: x, texte: x } : x })
            if (!els.length) return
            ouvrir(endroit.jeu, els)
        })
        return b
    }
    ENDROITS.forEach(function (endroit) {
        const a = document.getElementById(endroit.ancre)
        if (!a || !a.parentNode) return
        a.parentNode.insertBefore(lienSignaler(endroit), a.nextSibling)
    })

    // ---------- La fenêtre ----------
    const fen = document.getElementById("signalement")
    function puce(texte, actif, surClic) {
        const b = document.createElement("button")
        b.type = "button"
        b.className = "sig-puce" + (actif ? " actif" : "")
        b.textContent = texte
        b.setAttribute("aria-pressed", actif ? "true" : "false")
        b.addEventListener("click", surClic)
        return b
    }
    function rendre() {
        const zE = document.getElementById("sig-elements")
        zE.textContent = ""
        if (courant.elements.length === 1) {
            const p = document.createElement("p"); p.className = "sig-element-seul"; p.textContent = "« " + courant.elements[0].label + " »"
            zE.appendChild(p)
        } else {
            courant.elements.forEach(function (x) { zE.appendChild(puce(x.label, choixElement === x, function () { choixElement = x; rendre() })) })
        }
        const zR = document.getElementById("sig-raisons")
        zR.textContent = ""
        RAISONS.forEach(function (r) { zR.appendChild(puce(r, choixRaison === r, function () { choixRaison = r; rendre() })) })
        document.getElementById("sig-envoyer").disabled = !(choixElement && choixRaison)
    }
    function ouvrir(jeu, elements) {
        courant = { jeu: jeu, elements: elements }
        choixElement = elements.length === 1 ? elements[0] : null
        choixRaison = null
        document.getElementById("sig-detail").value = ""
        document.getElementById("sig-titre").textContent = elements.length === 1 ? "Signaler" : "Quoi exactement ?"
        rendre()
        fen.hidden = false
    }
    function fermer() { fen.hidden = true; courant = null }
    document.getElementById("sig-annuler").addEventListener("click", fermer)
    window.addEventListener("hashchange", function () { if (!fen.hidden) fermer() })
    document.getElementById("sig-envoyer").addEventListener("click", function () {
        if (!courant || !choixElement || !choixRaison) return
        const s = { jeu: courant.jeu, texte: choixElement.texte, raison: choixRaison, detail: document.getElementById("sig-detail").value.trim() }
        fermer()
        envoyer(s).catch(function () { mettreEnAttente(s) })
        merci()
    })
    function merci() {
        const t = document.createElement("div")
        t.className = "sig-merci"
        t.setAttribute("role", "status")
        t.textContent = "Merci, c'est noté !"
        document.body.appendChild(t)
        setTimeout(function () { t.classList.add("part") }, 1600)
        setTimeout(function () { t.remove() }, 2000)
    }

    // ---------- Envoi (et file d'attente sans réseau) ----------
    function envoyer(s) {
        return fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(Object.assign({ action: "signaler" }, s)) })
            .then(function (r) { if (!r.ok && r.status !== 400 && r.status !== 429) throw new Error("réseau"); return r })
    }
    function lireAttente() { try { return JSON.parse(localStorage.getItem(CLE_ATTENTE)) || [] } catch (e) { return [] } }
    function ecrireAttente(l) { try { if (l.length) localStorage.setItem(CLE_ATTENTE, JSON.stringify(l.slice(-50))); else localStorage.removeItem(CLE_ATTENTE) } catch (e) { } }
    function mettreEnAttente(s) { const l = lireAttente(); l.push(s); ecrireAttente(l) }
    function viderAttente() {
        const l = lireAttente()
        if (!l.length || !navigator.onLine) return
        ecrireAttente([])
        l.forEach(function (s) { envoyer(s).catch(function () { mettreEnAttente(s) }) })
    }
    window.addEventListener("online", viderAttente)
    setTimeout(viderAttente, 3000)

    // ---------- La page #signalements ----------
    let texteACopier = ""
    function chargerListe() {
        const etat = document.getElementById("sigl-etat")
        const ul = document.getElementById("sigl-liste")
        const copier = document.getElementById("sigl-copier")
        etat.hidden = false; etat.textContent = "Chargement…"; ul.textContent = ""; copier.hidden = true
        fetch(API + "?action=liste", { credentials: "same-origin", cache: "no-store" })
            .then(function (r) { return r.json() })
            .then(function (d) {
                const l = d.signalements || []
                if (!l.length) { etat.textContent = "Rien à corriger pour l'instant."; return }
                etat.textContent = l.length + " élément" + (l.length > 1 ? "s" : "") + " signalé" + (l.length > 1 ? "s" : "") + ". Copiez la liste et envoyez-la à Claude pour les remplacer."
                const lignes = []
                l.forEach(function (s) {
                    const li = document.createElement("li")
                    const h = document.createElement("p"); h.className = "sigl-texte"; h.textContent = s.texte
                    const m = document.createElement("p"); m.className = "sigl-meta"
                    m.textContent = s.jeu + " · " + s.nombre + " fois" + (s.raisons.length ? " · " + s.raisons.join(", ") : "")
                    li.appendChild(h); li.appendChild(m)
                    if (s.details.length) { const dd = document.createElement("p"); dd.className = "sigl-meta"; dd.textContent = "« " + s.details.join(" » · « ") + " »"; li.appendChild(dd) }
                    ul.appendChild(li)
                    lignes.push("- [" + s.jeu + "] " + s.texte + " (" + s.nombre + " fois" + (s.raisons.length ? " : " + s.raisons.join(", ") : "") + ")" + (s.details.length ? " — " + s.details.join(" / ") : ""))
                })
                texteACopier = "Signalements Black's Up! :\n" + lignes.join("\n")
                copier.hidden = false
            })
            .catch(function () { etat.textContent = "Impossible de charger la liste (pas de réseau ?)." })
    }
    document.getElementById("sigl-copier").addEventListener("click", function () {
        const b = this
        const fini = function () { b.textContent = "Copié !"; setTimeout(function () { b.textContent = "Copier la liste" }, 1800) }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(texteACopier).then(fini, function () { secours(); fini() })
        else { secours(); fini() }
        function secours() {
            const t = document.createElement("textarea"); t.value = texteACopier; document.body.appendChild(t); t.select()
            try { document.execCommand("copy") } catch (e) { }
            t.remove()
        }
    })
    function surRoute() { if (location.hash === "#signalements") chargerListe() }
    window.addEventListener("hashchange", surRoute)
    surRoute()
})()
