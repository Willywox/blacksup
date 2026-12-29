// =========================================================
// SEL OU POIVRE — les thèmes : « A, B ou les deux ? »
// Chaque proposition : [texte, réponse, explication facultative]
// Réponse : "a", "b" ou "d" (les deux).
// =========================================================

const SEL_POIVRE = [
    { a: "Pokémon", b: "Médicament", t: "Pokémon, médicament ou les deux ?", items: [
        ["Smecta", "b"], ["Togepi", "a"], ["Voltarène", "b"], ["Magicarpe", "a"], ["Exomuc", "b"], ["Aspicot", "a"], ["Spasfon", "b"]] },
    { a: "Disney", b: "One Piece", t: "Personnage Disney, de One Piece ou les deux ?", items: [
        ["Sanji", "b"], ["Mulan", "a"], ["Nami", "b"], ["Rafiki", "a"], ["Chopper", "b"], ["Baloo", "a"],
        ["Robin", "d", "Robin des Bois chez Disney, Nico Robin dans One Piece."]] },
    { a: "Marque de luxe", b: "Plat italien", t: "Marque de luxe, plat italien ou les deux ?", items: [
        ["Gucci", "a"], ["Tagliatelle", "b"], ["Fendi", "a"], ["Osso buco", "b"], ["Bottega Veneta", "a"], ["Carpaccio", "b"], ["Valentino", "a"]] },
    { a: "Fromage", b: "Ville de France", t: "Fromage, ville de France ou les deux ?", items: [
        ["Camembert", "d", "Camembert est aussi un village de l'Orne."], ["Mimolette", "a"], ["Pau", "b"],
        ["Laguiole", "d", "Laguiole : un village de l'Aveyron, un fromage AOP… et un couteau."], ["Reblochon", "a"], ["Rodez", "b"],
        ["Valençay", "d", "Valençay est une ville de l'Indre et un fromage de chèvre AOP."]] },
    { a: "Marvel", b: "DC", t: "Super-héros Marvel, DC ou les deux ?", items: [
        ["Batman", "b"], ["Black Panther", "a"], ["Aquaman", "b"], ["Wolverine", "a"], ["Wonder Woman", "b"],
        ["Captain Marvel", "d", "Carol Danvers chez Marvel… et Shazam s'appelait Captain Marvel chez DC."], ["Deadpool", "a"]] },
    { a: "Michael Jackson", b: "Prince", items: [
        ["A sorti l'album « Thriller »", "a"], ["A sorti « Purple Rain »", "b"], ["Est né en 1958", "d", "Les deux sont nés en 1958, à trois mois d'écart."],
        ["A commencé avec les Jackson 5", "a"], ["Vient de Minneapolis", "b"], ["A remplacé son nom par un symbole", "b"], ["A popularisé le moonwalk", "a"]] },
    { a: "Pixar", b: "DreamWorks", t: "Film Pixar, DreamWorks ou les deux ?", items: [
        ["Shrek", "b"], ["Ratatouille", "a"], ["Kung Fu Panda", "b"], ["Là-haut", "a"], ["Madagascar", "b"], ["Coco", "a"], ["Dragons", "b"]] },
    { a: "Plat africain", b: "Danse", t: "Plat africain, danse ou les deux ?", items: [
        ["Mafé", "a"], ["Coupé-décalé", "b"], ["Yassa", "a"], ["Ndombolo", "b"], ["Attiéké", "a"], ["Azonto", "b"], ["Thiéboudienne", "a"]] },
    { a: "Naruto", b: "Dragon Ball", items: [
        ["Sasuke", "a"], ["Vegeta", "b"], ["Kakashi", "a"], ["Piccolo", "b"], ["Le Sharingan", "a"], ["Le Kamehameha", "b"],
        ["Son Goku", "d", "Dans Naruto, Son Goku est le démon à quatre queues !"]] },
    { a: "Mbappé", b: "Messi", items: [
        ["A joué au PSG", "d"], ["A gagné la Coupe du monde", "d", "Mbappé en 2018, Messi en 2022."], ["A joué au FC Barcelone", "b"],
        ["A joué au Real Madrid", "a"], ["A gagné 8 Ballons d'or", "b"], ["A marqué un triplé en finale de Coupe du monde", "a", "Mbappé, en 2022… contre l'Argentine de Messi."], ["A joué à Monaco", "a"]] },
    { a: "Les Simpson", b: "Les Griffin", t: "Personnage des Simpson, des Griffin ou les deux ?", items: [
        ["Homer", "a"], ["Stewie", "b"], ["Milhouse", "a"], ["Quagmire", "b"], ["Krusty", "a"], ["Brian", "b"], ["Apu", "a"]] },
    { a: "Céline Dion", b: "Aya Nakamura", items: [
        ["Djadja", "b"], ["Pour que tu m'aimes encore", "a"], ["Pookie", "b"], ["My Heart Will Go On", "a"], ["Copines", "b"],
        ["A chanté à la cérémonie d'ouverture des JO de Paris 2024", "d", "Aya avec la Garde républicaine, Céline sur la tour Eiffel."], ["Est québécoise", "a"]] },
    { a: "Squid Game", b: "La Casa de Papel", t: "Squid Game, La Casa de Papel ou les deux ?", items: [
        ["Le Professeur", "b"], ["Le joueur 456", "a"], ["Tokyo", "b"], ["Le Front Man", "a"], ["Un masque de Dalí", "b"],
        ["Une poupée géante qui chante « 1, 2, 3, soleil »", "a"], ["Nairobi", "b"]] },
    { a: "Spider-Man", b: "Batman", items: [
        ["Vit à New York", "a"], ["A perdu ses parents", "d", "Peter Parker est orphelin : il est élevé par sa tante May."], ["Joué par Tom Holland", "a"],
        ["Joué par Robert Pattinson", "b"], ["A pour ennemi le Joker", "b"], ["A pour ennemi le Bouffon vert", "a"], ["Est milliardaire", "b"]] },
    { a: "Jul", b: "Ninho", items: [
        ["Vient de Marseille", "a"], ["Vient d'Évry", "b"], ["A un album certifié diamant", "d"], ["A sorti l'album « Jefe »", "b"],
        ["A lancé le projet « 13'Organisé »", "a"], ["A sorti « Lettre à une femme »", "b"], ["A sorti « Tchikita »", "a"]] },
    { a: "Nintendo", b: "PlayStation", t: "Jeu Nintendo, PlayStation ou les deux ?", items: [
        ["Mario Kart", "a"], ["God of War", "b"], ["Zelda", "a"], ["Uncharted", "b"], ["Animal Crossing", "a"], ["Gran Turismo", "b"],
        ["Minecraft", "d", "Minecraft est sorti sur les deux (et partout ailleurs)."]] },
    { a: "Pays", b: "Capitale", t: "Pays, capitale ou les deux ?", items: [
        ["Djibouti", "d", "Djibouti est un pays… et sa capitale s'appelle aussi Djibouti."], ["Bamako", "b"], ["Togo", "a"],
        ["Luxembourg", "d", "Le Luxembourg a pour capitale… Luxembourg."], ["Accra", "b"], ["Tchad", "a"],
        ["Singapour", "d", "Singapour est une cité-État : le pays et la ville ne font qu'un."]] },
    { a: "Friends", b: "How I Met Your Mother", t: "Personnage de Friends, How I Met Your Mother ou les deux ?", items: [
        ["Ross", "a"], ["Barney", "b"], ["Chandler", "a"], ["Ted", "b"], ["Phoebe", "a"], ["Marshall", "b"], ["Monica", "a"]] },
    { a: "Instrument", b: "Pâtes", t: "Instrument de musique, pâtes ou les deux ?", items: [
        ["Tuba", "a"], ["Rigatoni", "b"], ["Ukulélé", "a"], ["Fusilli", "b"], ["Djembé", "a"], ["Farfalle", "b"], ["Orecchiette", "b"]] },
    { a: "Will Smith", b: "Denzel Washington", items: [
        ["A joué dans « Men in Black »", "a"], ["A gagné l'Oscar du meilleur acteur", "d", "Denzel pour Training Day, Will Smith pour La Méthode Williams."],
        ["A joué dans « Le Prince de Bel-Air »", "a"], ["A joué dans « Training Day »", "b"], ["A joué dans « Equalizer »", "b"],
        ["A joué Mohamed Ali au cinéma", "a"], ["A joué Malcolm X au cinéma", "b"]] },
    { a: "Taylor Swift", b: "Billie Eilish", items: [
        ["A sorti « Shake It Off »", "a"], ["A sorti « Bad Guy »", "b"], ["A chanté la chanson d'un James Bond", "b"], ["A fait le « Eras Tour »", "a"],
        ["Compose avec son frère Finneas", "b"], ["A gagné le Grammy de l'album de l'année", "d"], ["A réenregistré ses anciens albums", "a"]] },
    { a: "Mythologie grecque", b: "Marque", t: "Mythologie grecque, marque ou les deux ?", items: [
        ["Nike", "d", "Niké est la déesse grecque de la victoire."], ["Hermès", "d", "Hermès est le messager des dieux."], ["Zara", "b"], ["Poséidon", "a"],
        ["Ajax", "d", "Ajax, héros de la guerre de Troie… et produit ménager."], ["Hadès", "a"], ["Lacoste", "b"]] },
    { a: "LeBron James", b: "Michael Jordan", items: [
        ["A joué aux Chicago Bulls", "b"], ["A joué aux Los Angeles Lakers", "a"], ["A gagné 6 titres NBA", "b"],
        ["A joué dans un film « Space Jam »", "d", "Jordan dans le premier (1996), LeBron dans le deuxième (2021)."], ["A porté le numéro 23", "d"],
        ["A joué au baseball professionnel", "b"], ["Est le meilleur marqueur de l'histoire de la NBA", "a"]] },
    { a: "Film d'horreur", b: "Film d'amour", t: "Film d'horreur, film d'amour ou les deux ?", items: [
        ["Get Out", "a"], ["Coup de foudre à Notting Hill", "b"], ["Conjuring", "a"], ["N'oublie jamais", "b"], ["Scream", "a"], ["Pretty Woman", "b"], ["Ça", "a"]] },
    { a: "Dessert", b: "Star Wars", t: "Dessert, personnage de Star Wars ou les deux ?", items: [
        ["Tiramisu", "a"], ["Chewbacca", "b"], ["Cannelé", "a"], ["Yoda", "b"], ["Paris-Brest", "a"], ["Padmé", "b"], ["Jabba", "b"]] },
    { a: "Chanteur", b: "Footballeur", t: "Chanteur français, footballeur français ou les deux ?", items: [
        ["Orelsan", "a"], ["Griezmann", "b"], ["Ninho", "a"], ["Kanté", "b"], ["Vianney", "a"], ["Tchouaméni", "b"], ["Slimane", "a"]] },
    { a: "Snoop Dogg", b: "Eminem", items: [
        ["A été découvert par Dr. Dre", "d"], ["Vient de Détroit", "b"], ["Vient de Long Beach", "a"], ["A joué dans « 8 Mile »", "b"],
        ["A commenté les JO de Paris 2024 pour la télé américaine", "a"], ["A chanté à la mi-temps du Super Bowl 2022", "d"], ["A sorti « Lose Yourself »", "b"]] },
    { a: "Série française", b: "Série américaine", t: "Série française, américaine ou les deux ?", items: [
        ["Lupin", "a"], ["Breaking Bad", "b"], ["Dix pour cent", "a"], ["Emily in Paris", "b"], ["Plus belle la vie", "a"], ["Euphoria", "b"], ["Validé", "a"]] },
    { a: "Shrek", b: "Le Roi lion", items: [
        ["Un âne qui parle", "a"], ["Un phacochère", "b"], ["« Hakuna Matata »", "b"], ["Une dragonne", "a"], ["Le Chat Potté", "a"], ["Un singe chaman", "b"], ["Un marais", "a"]] },
    { a: "Apple", b: "Samsung", items: [
        ["Fabrique des smartphones", "d"], ["Galaxy", "b"], ["AirPods", "a"], ["Entreprise sud-coréenne", "b"], ["Siri", "a"], ["Fabrique des frigos", "b"], ["iPhone", "a"]] },
    { a: "Harry Potter", b: "Le Seigneur des anneaux", items: [
        ["Gandalf", "b"], ["Le Choixpeau", "a"], ["Gollum", "b"], ["Une cape d'invisibilité", "a"],
        ["Des elfes", "d", "Les elfes de maison chez Harry Potter (Dobby !), Legolas dans Le Seigneur des anneaux."],
        ["Des araignées géantes", "d", "Aragog chez Harry Potter, Arachne dans Le Seigneur des anneaux."], ["Sauron", "b"]] },
    { a: "Beyoncé", b: "Rihanna", items: [
        ["A été tête d'affiche du Super Bowl", "d", "Beyoncé en 2013, Rihanna en 2023."], ["A créé Fenty Beauty", "b"], ["A fait partie des Destiny's Child", "a"],
        ["Est née à la Barbade", "b"], ["A sorti l'album « Lemonade »", "a"], ["A sorti « Umbrella »", "b"], ["A sorti « Single Ladies »", "a"]] },
    { a: "Mario", b: "Sonic", t: "Personnage de Mario, de Sonic ou les deux ?", items: [
        ["Luigi", "a"], ["Knuckles", "b"], ["Bowser", "a"], ["Tails", "b"], ["Yoshi", "a"], ["Docteur Eggman", "b"], ["Peach", "a"]] },
    { a: "Omar Sy", b: "Jamel Debbouze", t: "Film avec Omar Sy, avec Jamel Debbouze ou les deux ?", items: [
        ["Intouchables", "a"], ["Astérix : Mission Cléopâtre", "b"], ["Le Fabuleux Destin d'Amélie Poulain", "b"], ["Jurassic World", "a"],
        ["Indigènes", "b"], ["X-Men : Days of Future Past", "a"], ["Lupin", "a"]] },
    { a: "On roule à gauche", b: "On roule à droite", t: "Dans ce pays, on roule à gauche, à droite… ou les deux ?", items: [
        ["Royaume-Uni", "a"], ["Japon", "a"], ["France", "b"], ["Afrique du Sud", "a"], ["Brésil", "b"], ["Inde", "a"], ["Canada", "b"]] },
    { a: "Club anglais", b: "Club espagnol", t: "Club de foot anglais, espagnol ou les deux ?", items: [
        ["Arsenal", "a"], ["Séville", "b"], ["Liverpool", "a"], ["Betis", "b"], ["Chelsea", "a"], ["Valence", "b"], ["Everton", "a"]] },
    { a: "Insulte du capitaine Haddock", b: "Dinosaure", t: "Insulte du capitaine Haddock, dinosaure ou les deux ?", items: [
        ["Bachi-bouzouk", "a"], ["Vélociraptor", "b"], ["Moule à gaufres", "a"], ["Tricératops", "b"], ["Anacoluthe", "a"], ["Spinosaure", "b"], ["Ectoplasme", "a"]] },
    { a: "Cocktail", b: "Danse", t: "Cocktail, danse ou les deux ?", items: [
        ["Mojito", "a"], ["Salsa", "b"], ["Piña colada", "a"], ["Bachata", "b"], ["Margarita", "a"], ["Twerk", "b"], ["Spritz", "a"]] },
    { a: "Drake", b: "The Weeknd", items: [
        ["Est né à Toronto", "d"], ["A sorti « Blinding Lights »", "b"], ["A sorti « Hotline Bling »", "a"], ["A joué dans la série « Degrassi »", "a"],
        ["A fait la mi-temps du Super Bowl 2021", "b"], ["A sorti « God's Plan »", "a"], ["A joué dans la série « The Idol »", "b"]] },
    { a: "Tintin", b: "Astérix", t: "Personnage de Tintin, d'Astérix ou les deux ?", items: [
        ["Milou", "a"], ["Idéfix", "b"], ["Le capitaine Haddock", "a"], ["Panoramix", "b"], ["Le professeur Tournesol", "a"], ["Abraracourcix", "b"], ["Dupond et Dupont", "a"]] },
    { a: "JO d'été", b: "JO d'hiver", t: "Cette ville a accueilli les JO d'été, d'hiver ou les deux ?", items: [
        ["Barcelone", "a"], ["Albertville", "b"], ["Pékin", "d", "Pékin : JO d'été en 2008 et d'hiver en 2022."], ["Rio", "a"], ["Sotchi", "b"], ["Vancouver", "b"], ["Tokyo", "a"]] }
]
