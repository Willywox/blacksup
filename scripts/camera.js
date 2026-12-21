// =========================================================
// APPAREIL PHOTO INTÉGRÉ — pour les selfies des joueurs
// - caméra avant, image en miroir comme dans un vrai miroir
// - la photo gardée est exactement celle qu'on voit (pas inversée après coup)
// - flash coupé par défaut ; « Flash » allume l'écran en blanc au moment de la photo
// Sans accès à la caméra, on retombe sur l'appareil photo du téléphone.
// =========================================================
(function () {
    const fen = document.getElementById("camera")
    const video = document.getElementById("camera-video")
    const erreur = document.getElementById("camera-erreur")
    const blanc = document.getElementById("camera-flash-ecran")
    const btnFlash = document.getElementById("camera-flash")
    const btnPrendre = document.getElementById("camera-prendre")
    let flux = null
    let champ = null       // le <input type="file"> qui recevra la photo
    let flash = false

    function majFlash() {
        btnFlash.setAttribute("aria-pressed", flash ? "true" : "false")
        btnFlash.classList.toggle("actif", flash)
        document.getElementById("camera-flash-texte").textContent = flash ? "Flash : oui" : "Flash : non"
    }
    function arreter() {
        if (flux) flux.getTracks().forEach(function (t) { t.stop() })
        flux = null
        video.srcObject = null
    }
    function fermer() { arreter(); fen.hidden = true; champ = null }

    // Appareil photo du téléphone (ou galerie), comme avant
    function natif(input, galerie) {
        if (galerie) input.removeAttribute("capture"); else input.setAttribute("capture", "user")
        input.click()
    }

    window.ouvrirCamera = function (input) {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { natif(input, false); return }
        champ = input
        flash = false        // toujours coupé au départ
        majFlash()
        erreur.hidden = true
        btnPrendre.disabled = true
        fen.hidden = false
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false })
            .then(function (f) {
                if (fen.hidden) { f.getTracks().forEach(function (t) { t.stop() }); return }
                flux = f
                video.srcObject = f
                const pret = function () { btnPrendre.disabled = false }
                if (video.readyState >= 2) pret(); else video.addEventListener("loadeddata", pret, { once: true })
                video.play().catch(function () { })
            })
            .catch(function () {
                erreur.textContent = "Pas d'accès à la caméra. Autorise-la dans les réglages, ou utilise l'appareil photo du téléphone."
                erreur.hidden = false
                btnPrendre.disabled = false
                btnPrendre.dataset.natif = "1"
            })
    }

    function capturer() {
        const w = video.videoWidth, h = video.videoHeight
        if (!w || !h) return
        const cote = Math.min(w, h)
        const T = Math.min(480, cote)
        const c = document.createElement("canvas")
        c.width = c.height = T
        const ctx = c.getContext("2d")
        // Miroir : la photo garde le même sens que l'aperçu
        ctx.translate(T, 0)
        ctx.scale(-1, 1)
        ctx.drawImage(video, (w - cote) / 2, (h - cote) / 2, cote, cote, 0, 0, T, T)
        const input = champ
        c.toBlob(function (blob) {
            fermer()
            if (!blob || !input) return
            let fichier
            try { fichier = new File([blob], "selfie.jpg", { type: "image/jpeg" }) } catch (e) { fichier = blob }
            input.photoPrise = fichier
            input.dispatchEvent(new Event("change"))
        }, "image/jpeg", .9)
    }

    btnPrendre.addEventListener("click", function () {
        if (this.dataset.natif) { delete this.dataset.natif; const i = champ; fermer(); if (i) natif(i, false); return }
        if (typeof son === "function") son("clic")
        if (!flash) { capturer(); return }
        // Flash d'écran : tout devient blanc un instant, la photo est prise pendant
        blanc.hidden = false
        setTimeout(capturer, 280)
        setTimeout(function () { blanc.hidden = true }, 520)
    })
    btnFlash.addEventListener("click", function () { flash = !flash; majFlash() })
    document.getElementById("camera-annuler").addEventListener("click", fermer)
    document.getElementById("camera-galerie").addEventListener("click", function () { const i = champ; fermer(); if (i) natif(i, true) })
    window.addEventListener("hashchange", function () { if (!fen.hidden) fermer() })
    document.addEventListener("visibilitychange", function () { if (document.hidden && !fen.hidden) fermer() })
})()
