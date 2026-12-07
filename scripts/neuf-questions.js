// =========================================================
// LES 9 — les questions
// t : thème · q : la question lue par l'arbitre
// r : les 9 réponses retenues, avec leurs points (1 = facile, 2 = moyen, 5 = difficile)
// b : les bombes — des réponses pièges qui coûtent 5 points si l'équipe les dit
// Les réponses ne sont pas forcément toutes les réponses possibles : ce sont celles du jeu.
// =========================================================

const NEUF_QUESTIONS = [
    // ---------- Rap FR ----------
    { t: "Rap FR", q: "Citez des albums de Booba", r: [["Lunatic", 1], ["Futur", 1], ["Nero Nemesis", 1], ["Trône", 1], ["Ultra", 2], ["D.U.C", 2], ["0.9", 2], ["Panthéon", 5], ["Temps mort", 5]], b: ["92i Veyron", "Kalash"] },
    { t: "Rap FR", q: "Citez des rappeurs de Marseille", r: [["Jul", 1], ["Soprano", 1], ["Alonzo", 2], ["Naps", 2], ["L'Algérino", 2], ["Akhenaton", 2], ["Shurik'n", 5], ["Keny Arkana", 5], ["Kofs", 5]], b: ["Niska"] },
    { t: "Rap FR", q: "Citez des rappeurs du 93", r: [["Kaaris", 1], ["Kalash Criminel", 2], ["JoeyStarr", 1], ["Kool Shen", 2], ["Dinos", 2], ["Fianso", 2], ["Tiakola", 2], ["Hornet La Frappe", 5], ["Sefyu", 5]], b: ["Booba", "Rohff"] },
    { t: "Rap FR", q: "Citez des rappeurs belges", r: [["Damso", 1], ["Hamza", 1], ["Shay", 2], ["Roméo Elvis", 2], ["Caballero", 5], ["JeanJass", 5], ["Krisy", 5], ["Frenetik", 5], ["Isha", 5]], b: ["MHD"] },
    { t: "Pop FR", q: "Citez des chansons d'Aya Nakamura", r: [["Djadja", 1], ["Pookie", 1], ["Copines", 1], ["Comportement", 2], ["Jolie nana", 2], ["Plus jamais", 2], ["Dégaine", 5], ["Love d'un voyou", 5], ["Oumou Sangaré", 5]], b: ["Bella", "Reine"] },
    { t: "Pop FR", q: "Citez des chansons de Gims", r: [["Bella", 1], ["Sapés comme jamais", 1], ["J'me tire", 1], ["Est-ce que tu m'aimes ?", 1], ["Zombie", 2], ["Ciel", 2], ["Hola Señorita", 2], ["Corazon", 2], ["Laissez passer", 5]], b: ["Reine", "Djadja"] },
    { t: "Pop FR", q: "Citez des chansons de Stromae", r: [["Alors on danse", 1], ["Papaoutai", 1], ["Formidable", 1], ["Tous les mêmes", 1], ["Santé", 2], ["L'enfer", 2], ["Ta fête", 2], ["Carmen", 2], ["Te quiero", 5]], b: ["Dernière danse"] },

    // ---------- Rap US / R&B ----------
    { t: "Rap US", q: "Citez des albums de Kanye West", r: [["The College Dropout", 1], ["Graduation", 1], ["Yeezus", 1], ["Donda", 1], ["Late Registration", 2], ["808s & Heartbreak", 2], ["My Beautiful Dark Twisted Fantasy", 2], ["The Life of Pablo", 2], ["Ye", 5]], b: ["The Blueprint"] },
    { t: "Rap US", q: "Citez des albums de Drake", r: [["Take Care", 1], ["Views", 1], ["Scorpion", 1], ["Certified Lover Boy", 1], ["Thank Me Later", 2], ["Nothing Was the Same", 2], ["Her Loss", 2], ["For All the Dogs", 2], ["Honestly, Nevermind", 5]], b: ["Astroworld", "Starboy"] },
    { t: "Rap US", q: "Citez des albums d'Eminem", r: [["The Marshall Mathers LP", 1], ["The Eminem Show", 1], ["Recovery", 1], ["The Slim Shady LP", 2], ["Encore", 2], ["Relapse", 2], ["Kamikaze", 2], ["Revival", 5], ["Music to Be Murdered By", 5]], b: ["Get Rich or Die Tryin'"] },
    { t: "Rap US", q: "Citez des membres du Wu-Tang Clan", r: [["RZA", 1], ["Method Man", 1], ["Ghostface Killah", 1], ["GZA", 2], ["Raekwon", 2], ["Ol' Dirty Bastard", 2], ["Inspectah Deck", 5], ["U-God", 5], ["Masta Killa", 5]], b: ["Redman", "Busta Rhymes"] },
    { t: "Rap US", q: "Citez des rappeurs de Brooklyn", r: [["Jay-Z", 1], ["The Notorious B.I.G.", 1], ["Pop Smoke", 2], ["Lil' Kim", 2], ["Fabolous", 5], ["Busta Rhymes", 5], ["Mos Def", 5], ["Big Daddy Kane", 5], ["Joey Bada$$", 5]], b: ["Nas", "50 Cent"] },
    { t: "Rap US", q: "Citez des rappeuses américaines", r: [["Nicki Minaj", 1], ["Cardi B", 1], ["Megan Thee Stallion", 1], ["Missy Elliott", 2], ["Lil' Kim", 2], ["Doja Cat", 2], ["Ice Spice", 2], ["Latto", 5], ["Queen Latifah", 5]], b: ["Rihanna"] },
    { t: "R&B", q: "Citez des chansons de Beyoncé", r: [["Crazy in Love", 1], ["Single Ladies", 1], ["Halo", 1], ["Formation", 2], ["Drunk in Love", 2], ["Irreplaceable", 2], ["Run the World (Girls)", 2], ["Love On Top", 5], ["Texas Hold 'Em", 5]], b: ["Umbrella"] },
    { t: "R&B", q: "Citez des chansons de Rihanna", r: [["Umbrella", 1], ["Diamonds", 1], ["Work", 1], ["Only Girl (In the World)", 2], ["We Found Love", 2], ["Rude Boy", 2], ["Don't Stop the Music", 2], ["Pon de Replay", 5], ["S&M", 5]], b: ["Halo"] },
    { t: "R&B", q: "Citez des chansons d'Usher", r: [["Yeah!", 1], ["Burn", 2], ["U Got It Bad", 2], ["OMG", 2], ["DJ Got Us Fallin' in Love", 2], ["My Boo", 2], ["Confessions Part II", 5], ["U Remind Me", 5], ["Love in This Club", 5]], b: ["Run It!"] },
    { t: "Légendes", q: "Citez des chansons de Michael Jackson", r: [["Thriller", 1], ["Billie Jean", 1], ["Beat It", 1], ["Bad", 2], ["Smooth Criminal", 2], ["Black or White", 2], ["Man in the Mirror", 2], ["Heal the World", 5], ["Earth Song", 5]], b: ["Purple Rain"] },

    // ---------- Afro ----------
    { t: "Afro", q: "Citez des artistes nigérians", r: [["Burna Boy", 1], ["Wizkid", 1], ["Davido", 1], ["Rema", 2], ["Tems", 2], ["Asake", 2], ["Ayra Starr", 2], ["Fela Kuti", 5], ["Tiwa Savage", 5]], b: ["Stonebwoy", "Fally Ipupa"] },
    { t: "Afro", q: "Citez des artistes congolais (RDC)", r: [["Fally Ipupa", 1], ["Koffi Olomidé", 1], ["Papa Wemba", 2], ["Werrason", 2], ["Ferré Gola", 2], ["JB Mpiana", 5], ["Innoss'B", 5], ["Gaz Mawete", 5], ["Franco", 5]], b: ["Magic System", "DJ Arafat"] },
    { t: "Afro", q: "Citez des artistes ivoiriens", r: [["Magic System", 1], ["DJ Arafat", 1], ["Alpha Blondy", 2], ["Didi B", 2], ["Tiken Jah Fakoly", 2], ["Kiff No Beat", 2], ["Serge Beynaud", 5], ["Debordo Leekunfa", 5], ["Josey", 5]], b: ["Fally Ipupa", "Youssou N'Dour"] },
    { t: "Afro", q: "Citez des pays d'Afrique de l'Ouest", r: [["Sénégal", 1], ["Mali", 1], ["Côte d'Ivoire", 1], ["Ghana", 1], ["Nigeria", 1], ["Guinée", 2], ["Burkina Faso", 2], ["Togo", 2], ["Bénin", 2]], b: ["Cameroun"] },
    { t: "Food", q: "Citez des plats africains", r: [["Mafé", 1], ["Yassa", 1], ["Alloco", 1], ["Jollof", 1], ["Thiéboudienne", 2], ["Attiéké", 2], ["Poulet DG", 2], ["Ndolé", 2], ["Fufu", 2]], b: ["Colombo"] },

    // ---------- Monde ----------
    { t: "Monde", q: "Citez des pays où le français est langue officielle", r: [["France", 1], ["Belgique", 1], ["Suisse", 1], ["Canada", 1], ["Sénégal", 2], ["Côte d'Ivoire", 2], ["Cameroun", 2], ["Haïti", 5], ["Madagascar", 5]], b: ["Algérie", "Maroc"] },
    { t: "Monde", q: "Citez des pays qui touchent la France", r: [["Belgique", 1], ["Allemagne", 1], ["Suisse", 1], ["Italie", 1], ["Espagne", 1], ["Luxembourg", 2], ["Andorre", 2], ["Monaco", 2], ["Brésil", 5]], b: ["Portugal", "Royaume-Uni"] },
    { t: "Monde", q: "Citez des capitales européennes", r: [["Paris", 1], ["Londres", 1], ["Madrid", 1], ["Rome", 1], ["Berlin", 1], ["Lisbonne", 1], ["Bruxelles", 2], ["Amsterdam", 2], ["Varsovie", 2]], b: ["Genève", "Barcelone"] },
    { t: "Monde", q: "Citez des capitales africaines", r: [["Dakar", 1], ["Alger", 1], ["Tunis", 1], ["Le Caire", 1], ["Kinshasa", 1], ["Rabat", 2], ["Bamako", 2], ["Nairobi", 2], ["Accra", 2]], b: ["Abidjan", "Casablanca"] },
    { t: "Monde", q: "Citez des pays qui ont organisé une Coupe du monde de foot", r: [["France", 1], ["Brésil", 1], ["Allemagne", 1], ["Qatar", 1], ["Russie", 1], ["Afrique du Sud", 2], ["Japon", 2], ["Mexique", 2], ["États-Unis", 2]], b: ["Portugal", "Maroc"] },
    { t: "Monde", q: "Citez des jours fériés en France", r: [["Noël", 1], ["1er janvier", 1], ["14 juillet", 1], ["1er mai", 1], ["11 novembre", 1], ["8 mai", 2], ["15 août", 2], ["Toussaint", 2], ["Ascension", 2]], b: ["Halloween", "Saint-Valentin"] },
    { t: "Sciences", q: "Citez des planètes du système solaire", r: [["Terre", 1], ["Mars", 1], ["Jupiter", 1], ["Saturne", 1], ["Vénus", 1], ["Mercure", 2], ["Uranus", 2], ["Neptune", 2]], b: ["Pluton", "Lune"] },
    { t: "Nature", q: "Citez des animaux qui pondent des œufs", r: [["Poule", 1], ["Tortue", 1], ["Serpent", 1], ["Canard", 1], ["Crocodile", 2], ["Autruche", 2], ["Grenouille", 2], ["Saumon", 2], ["Ornithorynque", 5]], b: ["Dauphin", "Chauve-souris"] },
    { t: "Nature", q: "Citez des mammifères marins", r: [["Dauphin", 1], ["Baleine", 1], ["Phoque", 1], ["Orque", 2], ["Otarie", 2], ["Morse", 2], ["Cachalot", 2], ["Lamantin", 5], ["Narval", 5]], b: ["Requin", "Pingouin"] },
    { t: "Food", q: "Citez des boissons gazeuses", r: [["Coca-Cola", 1], ["Fanta", 1], ["Sprite", 1], ["Orangina", 1], ["Pepsi", 1], ["Schweppes", 2], ["7 Up", 2], ["Dr Pepper", 2], ["Perrier", 5]], b: ["Oasis", "Ice Tea"] },
    { t: "Food", q: "Citez des ingrédients de la pâte à crêpes", r: [["Farine", 1], ["Œufs", 1], ["Lait", 1], ["Sucre", 2], ["Beurre", 2], ["Sel", 5], ["Rhum", 5], ["Vanille", 5], ["Eau", 5]], b: ["Levure"] },
    { t: "Food", q: "Citez des fast-foods", r: [["McDonald's", 1], ["KFC", 1], ["Burger King", 1], ["Quick", 1], ["O'Tacos", 1], ["Subway", 2], ["Five Guys", 2], ["Domino's", 2], ["Popeyes", 2]], b: ["Buffalo Grill"] },

    // ---------- Lifestyle ----------
    { t: "Lifestyle", q: "Citez des réseaux sociaux ou messageries", r: [["Instagram", 1], ["TikTok", 1], ["Snapchat", 1], ["Facebook", 1], ["X (Twitter)", 1], ["WhatsApp", 2], ["YouTube", 2], ["Telegram", 5], ["BeReal", 5]], b: ["Netflix", "Spotify"] },
    { t: "Sneakers", q: "Citez des modèles de sneakers Nike", r: [["Air Jordan 1", 1], ["Air Force 1", 1], ["Air Max 90", 1], ["Dunk", 1], ["Air Max Plus (TN)", 2], ["Cortez", 2], ["Blazer", 2], ["Air Max 95", 2], ["Huarache", 5]], b: ["Stan Smith"] },
    { t: "Sneakers", q: "Citez des modèles de sneakers Adidas", r: [["Stan Smith", 1], ["Superstar", 1], ["Gazelle", 1], ["Samba", 1], ["Campus", 2], ["Forum", 2], ["Yeezy", 2], ["Ultraboost", 2], ["NMD", 5]], b: ["Air Force 1", "Old Skool"] },
    { t: "Lifestyle", q: "Citez des marques de luxe", r: [["Louis Vuitton", 1], ["Gucci", 1], ["Chanel", 1], ["Dior", 1], ["Hermès", 2], ["Prada", 2], ["Balenciaga", 2], ["Versace", 2], ["Saint Laurent", 2]], b: ["Zara"] },
    { t: "Auto", q: "Citez des marques de voitures françaises", r: [["Renault", 1], ["Peugeot", 1], ["Citroën", 1], ["Bugatti", 2], ["Alpine", 2], ["DS", 2], ["Simca", 5], ["Matra", 5], ["Venturi", 5]], b: ["Dacia", "Fiat"] },
    { t: "Jeux vidéo", q: "Citez des consoles de jeux", r: [["PlayStation 5", 1], ["Nintendo Switch", 1], ["Xbox Series X", 1], ["PlayStation 4", 1], ["Game Boy", 2], ["Wii", 2], ["Nintendo DS", 2], ["PSP", 2], ["Dreamcast", 5]], b: ["Fortnite"] },
    { t: "Jeux vidéo", q: "Citez des personnages de l'univers Mario", r: [["Mario", 1], ["Luigi", 1], ["Peach", 1], ["Bowser", 1], ["Yoshi", 1], ["Toad", 2], ["Wario", 2], ["Daisy", 2], ["Waluigi", 5]], b: ["Sonic"] },

    // ---------- Séries / dessins animés ----------
    { t: "Séries", q: "Citez des personnages de Breaking Bad", r: [["Walter White", 1], ["Jesse Pinkman", 1], ["Saul Goodman", 1], ["Hank", 2], ["Skyler", 2], ["Gus Fring", 2], ["Mike", 2], ["Tuco", 5], ["Todd", 5]], b: ["Tony Soprano"] },
    { t: "Séries", q: "Citez des personnages de Power", r: [["Ghost", 1], ["Tommy", 1], ["Tasha", 2], ["Kanan", 2], ["Angela", 2], ["Tariq", 2], ["Dre", 5], ["Proctor", 5], ["Holly", 5]], b: ["Lucious Lyon"] },
    { t: "Séries", q: "Citez des personnages du Prince de Bel-Air", r: [["Will", 1], ["Carlton", 1], ["Oncle Phil", 1], ["Geoffrey", 1], ["Tante Viv", 2], ["Hilary", 2], ["Ashley", 2], ["Jazz", 2], ["Nicky", 5]], b: ["Steve Urkel"] },
    { t: "Séries", q: "Citez des séries Netflix", r: [["Stranger Things", 1], ["Squid Game", 1], ["Lupin", 1], ["Mercredi", 1], ["The Crown", 2], ["La Chronique des Bridgerton", 2], ["Narcos", 2], ["Ozark", 2], ["Arcane", 2]], b: ["Game of Thrones", "The Boys"] },
    { t: "Séries", q: "Citez des personnages de Game of Thrones", r: [["Jon Snow", 1], ["Daenerys", 1], ["Tyrion", 1], ["Arya", 1], ["Cersei", 2], ["Ned Stark", 2], ["Sansa", 2], ["Joffrey", 2], ["Khal Drogo", 2]], b: ["Aragorn"] },
    { t: "Dessins animés", q: "Citez des personnages des Simpson", r: [["Homer", 1], ["Marge", 1], ["Bart", 1], ["Lisa", 1], ["Maggie", 1], ["Mr. Burns", 2], ["Ned Flanders", 2], ["Milhouse", 2], ["Apu", 2]], b: ["Peter Griffin"] },

    // ---------- Mangas ----------
    { t: "Mangas", q: "Citez des personnages de One Piece", r: [["Luffy", 1], ["Zoro", 1], ["Nami", 1], ["Sanji", 2], ["Usopp", 2], ["Chopper", 2], ["Shanks", 2], ["Robin", 5], ["Franky", 5]], b: ["Naruto"] },
    { t: "Mangas", q: "Citez des personnages de Naruto", r: [["Naruto", 1], ["Sasuke", 1], ["Sakura", 1], ["Kakashi", 1], ["Itachi", 2], ["Gaara", 2], ["Jiraiya", 2], ["Hinata", 2], ["Madara", 5]], b: ["Vegeta"] },
    { t: "Mangas", q: "Citez des personnages de Dragon Ball", r: [["Goku", 1], ["Vegeta", 1], ["Piccolo", 1], ["Gohan", 1], ["Freezer", 1], ["Krilin", 2], ["Cell", 2], ["Bulma", 2], ["Trunks", 2]], b: ["Saitama"] },
    { t: "Mangas", q: "Citez des personnages de L'Attaque des Titans", r: [["Eren", 1], ["Mikasa", 1], ["Armin", 1], ["Livaï", 1], ["Erwin", 2], ["Hansi", 2], ["Reiner", 2], ["Annie", 5], ["Bertolt", 5]], b: ["Tanjiro"] },
    { t: "Mangas", q: "Citez des personnages de Demon Slayer", r: [["Tanjiro", 1], ["Nezuko", 1], ["Zenitsu", 1], ["Inosuke", 1], ["Giyu", 2], ["Rengoku", 2], ["Muzan", 2], ["Shinobu", 5], ["Tengen", 5]], b: ["Eren"] },

    // ---------- Cinéma ----------
    { t: "Cinéma", q: "Citez des films avec Omar Sy", r: [["Intouchables", 1], ["Samba", 2], ["Chocolat", 2], ["Jurassic World", 2], ["Tirailleurs", 2], ["Les Seigneurs", 5], ["Yao", 5], ["Inferno", 5], ["X-Men: Days of Future Past", 5]], b: ["Le Brio", "Les Misérables"] },
    { t: "Cinéma", q: "Citez des films avec Denzel Washington", r: [["Training Day", 1], ["Malcolm X", 1], ["Man on Fire", 1], ["Equalizer", 1], ["Glory", 2], ["Philadelphia", 2], ["American Gangster", 2], ["Inside Man", 2], ["Flight", 5]], b: ["Ali"] },
    { t: "Cinéma", q: "Citez des acteurs de Fast & Furious", r: [["Vin Diesel", 1], ["Paul Walker", 1], ["Dwayne Johnson", 1], ["Tyrese Gibson", 1], ["Ludacris", 2], ["Michelle Rodriguez", 2], ["Jason Statham", 2], ["Jordana Brewster", 5], ["Sung Kang", 5]], b: ["Will Smith"] },
    { t: "Super-héros", q: "Citez des super-héros Marvel", r: [["Spider-Man", 1], ["Iron Man", 1], ["Captain America", 1], ["Thor", 1], ["Hulk", 1], ["Black Panther", 1], ["Wolverine", 2], ["Doctor Strange", 2], ["Black Widow", 2]], b: ["Batman", "Superman"] },
    { t: "Super-héros", q: "Citez des super-héros DC", r: [["Batman", 1], ["Superman", 1], ["Wonder Woman", 1], ["Flash", 1], ["Aquaman", 1], ["Green Lantern", 2], ["Cyborg", 2], ["Robin", 2], ["Shazam", 5]], b: ["Spider-Man"] },

    // ---------- Foot / NBA ----------
    { t: "Foot", q: "Citez des joueurs passés par le PSG", r: [["Zlatan Ibrahimović", 1], ["Neymar", 1], ["Kylian Mbappé", 1], ["Ronaldinho", 1], ["Lionel Messi", 1], ["Thiago Silva", 2], ["Edinson Cavani", 2], ["Marquinhos", 2], ["Pauleta", 5]], b: ["Cristiano Ronaldo"] },
    { t: "Foot", q: "Citez des joueurs passés par le Real Madrid", r: [["Zinédine Zidane", 1], ["Cristiano Ronaldo", 1], ["Karim Benzema", 1], ["Sergio Ramos", 1], ["Kylian Mbappé", 1], ["Luka Modrić", 2], ["Raphaël Varane", 2], ["David Beckham", 2], ["Roberto Carlos", 2]], b: ["Lionel Messi", "Thierry Henry"] },
    { t: "Foot", q: "Citez des champions du monde 2018 avec la France", r: [["Kylian Mbappé", 1], ["Antoine Griezmann", 1], ["Paul Pogba", 1], ["N'Golo Kanté", 1], ["Hugo Lloris", 1], ["Raphaël Varane", 2], ["Olivier Giroud", 2], ["Samuel Umtiti", 2], ["Blaise Matuidi", 2]], b: ["Karim Benzema", "Franck Ribéry"] },
    { t: "Foot", q: "Citez des champions du monde 1998 avec la France", r: [["Zinédine Zidane", 1], ["Thierry Henry", 1], ["Lilian Thuram", 1], ["Fabien Barthez", 1], ["Didier Deschamps", 1], ["Marcel Desailly", 2], ["Patrick Vieira", 2], ["Emmanuel Petit", 2], ["Bixente Lizarazu", 2]], b: ["Éric Cantona", "Nicolas Anelka"] },
    { t: "Foot", q: "Citez des Ballons d'Or", r: [["Lionel Messi", 1], ["Cristiano Ronaldo", 1], ["Karim Benzema", 1], ["Zinédine Zidane", 1], ["Luka Modrić", 2], ["Ronaldinho", 2], ["Kaká", 2], ["Rodri", 2], ["George Weah", 5]], b: ["Thierry Henry", "Didier Drogba"] },
    { t: "Foot", q: "Citez les clubs de Zlatan", r: [["PSG", 1], ["AC Milan", 1], ["FC Barcelone", 1], ["Inter Milan", 1], ["Manchester United", 2], ["Juventus", 2], ["Ajax", 2], ["LA Galaxy", 2], ["Malmö", 5]], b: ["Real Madrid", "Chelsea"] },
    { t: "Foot", q: "Citez des clubs vainqueurs de la Ligue des champions", r: [["Real Madrid", 1], ["FC Barcelone", 1], ["Bayern Munich", 1], ["Liverpool", 1], ["Marseille", 1], ["PSG", 1], ["AC Milan", 2], ["Chelsea", 2], ["Manchester United", 2]], b: ["Arsenal", "Atlético Madrid"] },
    { t: "Foot", q: "Citez des joueurs passés par Arsenal", r: [["Thierry Henry", 1], ["Bukayo Saka", 1], ["Patrick Vieira", 1], ["Robert Pirès", 2], ["Dennis Bergkamp", 2], ["Mesut Özil", 2], ["Pierre-Emerick Aubameyang", 2], ["Cesc Fàbregas", 2], ["Ian Wright", 5]], b: ["Didier Drogba"] },
    { t: "NBA", q: "Citez des joueurs passés par les Lakers", r: [["Kobe Bryant", 1], ["LeBron James", 1], ["Shaquille O'Neal", 1], ["Magic Johnson", 1], ["Kareem Abdul-Jabbar", 2], ["Anthony Davis", 2], ["Pau Gasol", 2], ["Jerry West", 5], ["Wilt Chamberlain", 5]], b: ["Michael Jordan"] },
    { t: "NBA", q: "Citez des équipes NBA", r: [["Chicago Bulls", 1], ["Los Angeles Lakers", 1], ["Boston Celtics", 1], ["Golden State Warriors", 1], ["Miami Heat", 1], ["New York Knicks", 2], ["Brooklyn Nets", 2], ["Toronto Raptors", 2], ["San Antonio Spurs", 2]], b: ["Seattle SuperSonics"] }
]
