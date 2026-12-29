// =========================================================
// DESSIN — une petite ardoise pour Téléphone dessiné.
// Les dessins sont gardés en traits (pas en image) et écrits en texte compact :
// un dessin pèse quelques kilo-octets et passe par la salle en ligne.
// Format : traits séparés par « . » ; chaque trait = couleur (1 car.) + taille (1 car.)
// + points (x puis y, 2 car. chacun, de 0 à 4095).
// =========================================================

;(function () {
    const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
    const COULEURS = ["#141414", "#E53935", "#1E88E5", "#43A047", "#FDD835", "#FB8C00", "#EC407A", "#8E24AA", "#8D6E63", "#FFFFFF"]
    const TAILLES = [3, 7, 16, 30]       // en 1/400 de la largeur
    const MAX = 18000                    // caractères maximum d'un dessin
    const GRILLE = 4095

    function code(v) { v = Math.max(0, Math.min(GRILLE, Math.round(v))); return ALPHA[v >> 6] + ALPHA[v & 63] }
    function encoder(traits) {
        return traits.map(function (t) {
            let s = ALPHA[t.c] + ALPHA[t.w]
            for (let i = 0; i < t.p.length; i++) s += code(t.p[i])
            return s
        }).join(".")
    }
    function decoder(s) {
        if (!s || typeof s !== "string") return []
        return s.split(".").map(function (b) {
            const c = ALPHA.indexOf(b[0]), w = ALPHA.indexOf(b[1])
            const p = []
            for (let i = 2; i + 1 < b.length; i += 2) p.push(ALPHA.indexOf(b[i]) * 64 + ALPHA.indexOf(b[i + 1]))
            if (p.length % 2) p.pop()
            return { c: c < 0 || c >= COULEURS.length ? 0 : c, w: w < 0 || w >= TAILLES.length ? 1 : w, p: p }
        }).filter(function (t) { return t.p.length >= 2 })
    }
    // Ramer-Douglas-Peucker : enlève les points inutiles d'un trait
    function simplifier(p, eps) {
        const n = p.length / 2
        if (n <= 2 || eps <= 0) return p.slice()
        const garder = new Uint8Array(n); garder[0] = garder[n - 1] = 1
        const pile = [[0, n - 1]]
        while (pile.length) {
            const r = pile.pop(), a = r[0], b = r[1]
            const ax = p[a * 2], ay = p[a * 2 + 1], bx = p[b * 2], by = p[b * 2 + 1]
            const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1
            let max = 0, idx = -1
            for (let i = a + 1; i < b; i++) {
                const d = Math.abs(dy * p[i * 2] - dx * p[i * 2 + 1] + bx * ay - by * ax) / l
                if (d > max) { max = d; idx = i }
            }
            if (max > eps && idx > 0) { garder[idx] = 1; pile.push([a, idx], [idx, b]) }
        }
        const o = []
        for (let i = 0; i < n; i++) if (garder[i]) o.push(p[i * 2], p[i * 2 + 1])
        return o
    }
    function compacter(traits) {
        let s = encoder(traits)
        let eps = 6
        while (s.length > MAX && eps < 200) {
            s = encoder(traits.map(function (t) { return { c: t.c, w: t.w, p: simplifier(t.p, eps) } }))
            eps *= 1.6
        }
        // Encore trop gros (dessin énorme) : on garde les premiers traits
        while (s.length > MAX) s = s.slice(0, s.lastIndexOf("."))
        return s
    }

    function peindre(ctx, traits, L, H) {
        ctx.fillStyle = "#FFFFFF"
        ctx.fillRect(0, 0, L, H)
        ctx.lineCap = "round"; ctx.lineJoin = "round"
        const k = L / (GRILLE + 1)
        traits.forEach(function (t) {
            ctx.strokeStyle = COULEURS[t.c]; ctx.fillStyle = COULEURS[t.c]
            const w = TAILLES[t.w] * L / 400
            ctx.lineWidth = w
            if (t.p.length <= 2 || (t.p.length === 4 && t.p[0] === t.p[2] && t.p[1] === t.p[3])) {
                ctx.beginPath(); ctx.arc(t.p[0] * k, t.p[1] * k, w / 2, 0, Math.PI * 2); ctx.fill(); return
            }
            ctx.beginPath()
            ctx.moveTo(t.p[0] * k, t.p[1] * k)
            for (let i = 2; i + 1 < t.p.length; i += 2) {
                // Courbe douce : on passe par le milieu des segments
                if (i + 3 < t.p.length) {
                    const mx = (t.p[i] + t.p[i + 2]) / 2, my = (t.p[i + 1] + t.p[i + 3]) / 2
                    ctx.quadraticCurveTo(t.p[i] * k, t.p[i + 1] * k, mx * k, my * k)
                } else ctx.lineTo(t.p[i] * k, t.p[i + 1] * k)
            }
            ctx.stroke()
        })
    }
    function toile(taille) {
        const c = document.createElement("canvas")
        const r = Math.min(window.devicePixelRatio || 1, 2)
        c.width = Math.round(taille * r); c.height = Math.round(taille * r)
        c.style.width = taille + "px"; c.style.height = taille + "px"
        return c
    }
    // Un dessin à regarder
    function afficher(data, taille) {
        const t = taille || 280
        const c = toile(t)
        c.className = "dessin-vue"
        peindre(c.getContext("2d"), decoder(data), c.width, c.height)
        return c
    }

    // Une ardoise pour dessiner
    function creer(conteneur, opts) {
        opts = opts || {}
        const box = document.createElement("div"); box.className = "ardoise"
        const largeur = Math.max(220, Math.min(conteneur.clientWidth || 320, opts.max || 420))
        const c = toile(largeur)
        c.className = "ardoise-toile"
        box.appendChild(c)
        const ctx = c.getContext("2d")
        let traits = [], courant = null, couleur = 0, taille = 1
        function redessiner() { peindre(ctx, traits.concat(courant ? [courant] : []), c.width, c.height) }
        redessiner()

        function pos(e) {
            const r = c.getBoundingClientRect()
            return [(e.clientX - r.left) / r.width * GRILLE, (e.clientY - r.top) / r.height * GRILLE]
        }
        c.addEventListener("pointerdown", function (e) {
            e.preventDefault()
            try { c.setPointerCapture(e.pointerId) } catch (x) {}
            const p = pos(e)
            courant = { c: couleur, w: taille, p: [Math.round(p[0]), Math.round(p[1])] }
            redessiner()
        })
        c.addEventListener("pointermove", function (e) {
            if (!courant) return
            e.preventDefault()
            const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]
            evs.forEach(function (ev) {
                const p = pos(ev)
                const n = courant.p.length
                if (Math.hypot(p[0] - courant.p[n - 2], p[1] - courant.p[n - 1]) >= 10) courant.p.push(Math.round(p[0]), Math.round(p[1]))
            })
            redessiner()
        })
        function fin() {
            if (!courant) return
            if (courant.p.length === 2) courant.p.push(courant.p[0], courant.p[1])
            traits.push(courant); courant = null
            redessiner()
            if (opts.auChangement) opts.auChangement()
        }
        c.addEventListener("pointerup", fin)
        c.addEventListener("pointercancel", fin)
        c.addEventListener("lostpointercapture", fin)

        // Palette
        const pal = document.createElement("div"); pal.className = "ardoise-palette"
        COULEURS.forEach(function (col, i) {
            const b = document.createElement("button"); b.type = "button"; b.className = "ardoise-couleur" + (i === couleur ? " actif" : "") + (i === COULEURS.length - 1 ? " gomme" : "")
            b.style.setProperty("--c", col); b.setAttribute("data-son", "aucun")
            b.setAttribute("aria-label", i === COULEURS.length - 1 ? "Gomme (blanc)" : "Couleur " + (i + 1))
            b.addEventListener("click", function () { couleur = i; pal.querySelectorAll(".ardoise-couleur").forEach(function (x) { x.classList.toggle("actif", x === b) }) })
            pal.appendChild(b)
        })
        box.appendChild(pal)
        const outils = document.createElement("div"); outils.className = "ardoise-outils"
        TAILLES.forEach(function (t, i) {
            const b = document.createElement("button"); b.type = "button"; b.className = "ardoise-taille" + (i === taille ? " actif" : ""); b.setAttribute("data-son", "aucun")
            b.setAttribute("aria-label", "Épaisseur " + (i + 1))
            const pt = document.createElement("span"); pt.style.width = pt.style.height = (4 + i * 5) + "px"; b.appendChild(pt)
            b.addEventListener("click", function () { taille = i; outils.querySelectorAll(".ardoise-taille").forEach(function (x) { x.classList.toggle("actif", x === b) }) })
            outils.appendChild(b)
        })
        const an = document.createElement("button"); an.type = "button"; an.className = "ardoise-btn"; an.textContent = "Annuler"; an.setAttribute("data-son", "aucun")
        an.addEventListener("click", function () { traits.pop(); redessiner(); if (opts.auChangement) opts.auChangement() })
        const ef = document.createElement("button"); ef.type = "button"; ef.className = "ardoise-btn"; ef.textContent = "Tout effacer"; ef.setAttribute("data-son", "aucun")
        ef.addEventListener("click", function () {
            if (!traits.length) return
            if (!ef.classList.contains("confirmer")) { ef.classList.add("confirmer"); ef.textContent = "Sûr ?"; setTimeout(function () { ef.classList.remove("confirmer"); ef.textContent = "Tout effacer" }, 2500); return }
            traits = []; redessiner(); ef.classList.remove("confirmer"); ef.textContent = "Tout effacer"
            if (opts.auChangement) opts.auChangement()
        })
        outils.appendChild(an); outils.appendChild(ef)
        box.appendChild(outils)
        conteneur.appendChild(box)
        return {
            valeur: function () { return compacter(traits) },
            vide: function () { return !traits.length },
            element: box
        }
    }

    window.Dessin = { creer: creer, afficher: afficher, encoder: encoder, decoder: decoder, MAX: MAX }
})()
