// =========================================================
// LES 9 — les questions
// t : thème · q : la question lue par l'arbitre
// r : les 9 réponses retenues, avec leurs points (1 = facile, 2 = moyen, 5 = difficile)
// b : les bombes — des réponses pièges qui coûtent 5 points si l'équipe les dit
// Les réponses ne sont pas forcément toutes les réponses possibles : ce sont celles du jeu.
// =========================================================

const NEUF_QUESTIONS = [
    // ---------- Rap FR ----------
    { t: "Rap FR", q: "Citez 9 albums de Booba", r: [["Lunatic", 1], ["Futur", 1], ["Nero Nemesis", 1], ["Trône", 1], ["Ultra", 2], ["D.U.C", 2], ["0.9", 2], ["Panthéon", 5], ["Temps mort", 5]], b: ["92i Veyron", "Kalash"] },
    { t: "Rap FR", q: "Citez 9 rappeurs de Marseille", r: [["Jul", 1], ["Soprano", 1], ["Alonzo", 2], ["Naps", 2], ["L'Algérino", 2], ["Akhenaton", 2], ["Shurik'n", 5], ["Keny Arkana", 5], ["Kofs", 5]], b: ["Niska"] },
    { t: "Rap FR", q: "Citez 9 rappeurs du 93", r: [["Kaaris", 1], ["Kalash Criminel", 2], ["JoeyStarr", 1], ["Kool Shen", 2], ["Dinos", 2], ["Fianso", 2], ["Tiakola", 2], ["Hornet La Frappe", 5], ["Sefyu", 5]], b: ["Booba", "Rohff"] },
    { t: "Rap FR", q: "Citez 9 rappeurs belges", r: [["Damso", 1], ["Hamza", 1], ["Shay", 2], ["Roméo Elvis", 2], ["Caballero", 5], ["JeanJass", 5], ["Krisy", 5], ["Frenetik", 5], ["Isha", 5]], b: ["MHD"] },
    { t: "Pop FR", q: "Citez 9 chansons d'Aya Nakamura", r: [["Djadja", 1], ["Pookie", 1], ["Copines", 1], ["Comportement", 2], ["Jolie nana", 2], ["Plus jamais", 2], ["Dégaine", 5], ["Love d'un voyou", 5], ["Oumou Sangaré", 5]], b: ["Bella", "Reine"] },
    { t: "Pop FR", q: "Citez 9 chansons de Gims", r: [["Bella", 1], ["Sapés comme jamais", 1], ["J'me tire", 1], ["Est-ce que tu m'aimes ?", 1], ["Zombie", 2], ["Ciel", 2], ["Hola Señorita", 2], ["Corazon", 2], ["Laissez passer", 5]], b: ["Reine", "Djadja"] },
    { t: "Pop FR", q: "Citez 9 chansons de Stromae", r: [["Alors on danse", 1], ["Papaoutai", 1], ["Formidable", 1], ["Tous les mêmes", 1], ["Santé", 2], ["L'enfer", 2], ["Ta fête", 2], ["Carmen", 2], ["Te quiero", 5]], b: ["Dernière danse"] },

    // ---------- Rap US / R&B ----------
    { t: "Rap US", q: "Citez 9 albums de Kanye West", r: [["The College Dropout", 1], ["Graduation", 1], ["Yeezus", 1], ["Donda", 1], ["Late Registration", 2], ["808s & Heartbreak", 2], ["My Beautiful Dark Twisted Fantasy", 2], ["The Life of Pablo", 2], ["Ye", 5]], b: ["The Blueprint"] },
    { t: "Rap US", q: "Citez 9 albums de Drake", r: [["Take Care", 1], ["Views", 1], ["Scorpion", 1], ["Certified Lover Boy", 1], ["Thank Me Later", 2], ["Nothing Was the Same", 2], ["Her Loss", 2], ["For All the Dogs", 2], ["Honestly, Nevermind", 5]], b: ["Astroworld", "Starboy"] },
    { t: "Rap US", q: "Citez 9 albums d'Eminem", r: [["The Marshall Mathers LP", 1], ["The Eminem Show", 1], ["Recovery", 1], ["The Slim Shady LP", 2], ["Encore", 2], ["Relapse", 2], ["Kamikaze", 2], ["Revival", 5], ["Music to Be Murdered By", 5]], b: ["Get Rich or Die Tryin'"] },
    { t: "Rap US", q: "Citez 9 membres du Wu-Tang Clan", r: [["RZA", 1], ["Method Man", 1], ["Ghostface Killah", 1], ["GZA", 2], ["Raekwon", 2], ["Ol' Dirty Bastard", 2], ["Inspectah Deck", 5], ["U-God", 5], ["Masta Killa", 5]], b: ["Redman", "Busta Rhymes"] },
    { t: "Rap US", q: "Citez 9 rappeurs de Brooklyn", r: [["Jay-Z", 1], ["The Notorious B.I.G.", 1], ["Pop Smoke", 2], ["Lil' Kim", 2], ["Fabolous", 5], ["Busta Rhymes", 5], ["Mos Def", 5], ["Big Daddy Kane", 5], ["Joey Bada$$", 5]], b: ["Nas", "50 Cent"] },
    { t: "Rap US", q: "Citez 9 rappeuses américaines", r: [["Nicki Minaj", 1], ["Cardi B", 1], ["Megan Thee Stallion", 1], ["Missy Elliott", 2], ["Lil' Kim", 2], ["Doja Cat", 2], ["Ice Spice", 2], ["Latto", 5], ["Queen Latifah", 5]], b: ["Rihanna"] },
    { t: "R&B", q: "Citez 9 chansons de Beyoncé", r: [["Crazy in Love", 1], ["Single Ladies", 1], ["Halo", 1], ["Formation", 2], ["Drunk in Love", 2], ["Irreplaceable", 2], ["Run the World (Girls)", 2], ["Love On Top", 5], ["Texas Hold 'Em", 5]], b: ["Umbrella"] },
    { t: "R&B", q: "Citez 9 chansons de Rihanna", r: [["Umbrella", 1], ["Diamonds", 1], ["Work", 1], ["Only Girl (In the World)", 2], ["We Found Love", 2], ["Rude Boy", 2], ["Don't Stop the Music", 2], ["Pon de Replay", 5], ["S&M", 5]], b: ["Halo"] },
    { t: "R&B", q: "Citez 9 chansons d'Usher", r: [["Yeah!", 1], ["Burn", 2], ["U Got It Bad", 2], ["OMG", 2], ["DJ Got Us Fallin' in Love", 2], ["My Boo", 2], ["Confessions Part II", 5], ["U Remind Me", 5], ["Love in This Club", 5]], b: ["Run It!"] },
    { t: "Légendes", q: "Citez 9 chansons de Michael Jackson", r: [["Thriller", 1], ["Billie Jean", 1], ["Beat It", 1], ["Bad", 2], ["Smooth Criminal", 2], ["Black or White", 2], ["Man in the Mirror", 2], ["Heal the World", 5], ["Earth Song", 5]], b: ["Purple Rain"] },

    // ---------- Afro ----------
    { t: "Afro", q: "Citez 9 artistes nigérians", r: [["Burna Boy", 1], ["Wizkid", 1], ["Davido", 1], ["Rema", 2], ["Tems", 2], ["Asake", 2], ["Ayra Starr", 2], ["Fela Kuti", 5], ["Tiwa Savage", 5]], b: ["Stonebwoy", "Fally Ipupa"] },
    { t: "Afro", q: "Citez 9 artistes congolais (RDC)", r: [["Fally Ipupa", 1], ["Koffi Olomidé", 1], ["Papa Wemba", 2], ["Werrason", 2], ["Ferré Gola", 2], ["JB Mpiana", 5], ["Innoss'B", 5], ["Gaz Mawete", 5], ["Franco", 5]], b: ["Magic System", "DJ Arafat"] },
    { t: "Afro", q: "Citez 9 artistes ivoiriens", r: [["Magic System", 1], ["DJ Arafat", 1], ["Alpha Blondy", 2], ["Didi B", 2], ["Tiken Jah Fakoly", 2], ["Kiff No Beat", 2], ["Serge Beynaud", 5], ["Debordo Leekunfa", 5], ["Josey", 5]], b: ["Fally Ipupa", "Youssou N'Dour"] },
    { t: "Afro", q: "Citez 9 pays d'Afrique de l'Ouest", r: [["Sénégal", 1], ["Mali", 1], ["Côte d'Ivoire", 1], ["Ghana", 1], ["Nigeria", 1], ["Guinée", 2], ["Burkina Faso", 2], ["Togo", 2], ["Bénin", 2]], b: ["Cameroun"] },
    { t: "Food", q: "Citez 9 plats africains", r: [["Mafé", 1], ["Yassa", 1], ["Alloco", 1], ["Jollof", 1], ["Thiéboudienne", 2], ["Attiéké", 2], ["Poulet DG", 2], ["Ndolé", 2], ["Fufu", 2]], b: ["Colombo"] },

    // ---------- Monde ----------
    { t: "Monde", q: "Citez 9 pays où le français est langue officielle", r: [["France", 1], ["Belgique", 1], ["Suisse", 1], ["Canada", 1], ["Sénégal", 2], ["Côte d'Ivoire", 2], ["Cameroun", 2], ["Haïti", 5], ["Madagascar", 5]], b: ["Algérie", "Maroc"] },
    { t: "Monde", q: "Citez 9 pays qui touchent la France", r: [["Belgique", 1], ["Allemagne", 1], ["Suisse", 1], ["Italie", 1], ["Espagne", 1], ["Luxembourg", 2], ["Andorre", 2], ["Monaco", 2], ["Brésil", 5]], b: ["Portugal", "Royaume-Uni"] },
    { t: "Monde", q: "Citez 9 capitales européennes", r: [["Paris", 1], ["Londres", 1], ["Madrid", 1], ["Rome", 1], ["Berlin", 1], ["Lisbonne", 1], ["Bruxelles", 2], ["Amsterdam", 2], ["Varsovie", 2]], b: ["Genève", "Barcelone"] },
    { t: "Monde", q: "Citez 9 capitales africaines", r: [["Dakar", 1], ["Alger", 1], ["Tunis", 1], ["Le Caire", 1], ["Kinshasa", 1], ["Rabat", 2], ["Bamako", 2], ["Nairobi", 2], ["Accra", 2]], b: ["Abidjan", "Casablanca"] },
    { t: "Monde", q: "Citez 9 pays qui ont organisé une Coupe du monde de foot", r: [["France", 1], ["Brésil", 1], ["Allemagne", 1], ["Qatar", 1], ["Russie", 1], ["Afrique du Sud", 2], ["Japon", 2], ["Mexique", 2], ["États-Unis", 2]], b: ["Portugal", "Maroc"] },
    { t: "Monde", q: "Citez 9 jours fériés en France", r: [["Noël", 1], ["1er janvier", 1], ["14 juillet", 1], ["1er mai", 1], ["11 novembre", 1], ["8 mai", 2], ["15 août", 2], ["Toussaint", 2], ["Ascension", 2]], b: ["Halloween", "Saint-Valentin"] },
    { t: "Sciences", q: "Citez des planètes du système solaire", r: [["Terre", 1], ["Mars", 1], ["Jupiter", 1], ["Saturne", 1], ["Vénus", 1], ["Mercure", 2], ["Uranus", 2], ["Neptune", 2]], b: ["Pluton", "Lune"] },
    { t: "Nature", q: "Citez 9 animaux qui pondent des œufs", r: [["Poule", 1], ["Tortue", 1], ["Serpent", 1], ["Canard", 1], ["Crocodile", 2], ["Autruche", 2], ["Grenouille", 2], ["Saumon", 2], ["Ornithorynque", 5]], b: ["Dauphin", "Chauve-souris"] },
    { t: "Nature", q: "Citez 9 mammifères marins", r: [["Dauphin", 1], ["Baleine", 1], ["Phoque", 1], ["Orque", 2], ["Otarie", 2], ["Morse", 2], ["Cachalot", 2], ["Lamantin", 5], ["Narval", 5]], b: ["Requin", "Pingouin"] },
    { t: "Food", q: "Citez 9 boissons gazeuses", r: [["Coca-Cola", 1], ["Fanta", 1], ["Sprite", 1], ["Orangina", 1], ["Pepsi", 1], ["Schweppes", 2], ["7 Up", 2], ["Dr Pepper", 2], ["Perrier", 5]], b: ["Oasis", "Ice Tea"] },
    { t: "Food", q: "Citez 9 ingrédients de la pâte à crêpes", r: [["Farine", 1], ["Œufs", 1], ["Lait", 1], ["Sucre", 2], ["Beurre", 2], ["Sel", 5], ["Rhum", 5], ["Vanille", 5], ["Eau", 5]], b: ["Levure"] },
    { t: "Food", q: "Citez 9 fast-foods", r: [["McDonald's", 1], ["KFC", 1], ["Burger King", 1], ["Quick", 1], ["O'Tacos", 1], ["Subway", 2], ["Five Guys", 2], ["Domino's", 2], ["Popeyes", 2]], b: ["Buffalo Grill"] },

    // ---------- Lifestyle ----------
    { t: "Lifestyle", q: "Citez 9 réseaux sociaux ou messageries", r: [["Instagram", 1], ["TikTok", 1], ["Snapchat", 1], ["Facebook", 1], ["X (Twitter)", 1], ["WhatsApp", 2], ["YouTube", 2], ["Telegram", 5], ["BeReal", 5]], b: ["Netflix", "Spotify"] },
    { t: "Sneakers", q: "Citez 9 modèles de sneakers Nike", r: [["Air Jordan 1", 1], ["Air Force 1", 1], ["Air Max 90", 1], ["Dunk", 1], ["Air Max Plus (TN)", 2], ["Cortez", 2], ["Blazer", 2], ["Air Max 95", 2], ["Huarache", 5]], b: ["Stan Smith"] },
    { t: "Sneakers", q: "Citez 9 modèles de sneakers Adidas", r: [["Stan Smith", 1], ["Superstar", 1], ["Gazelle", 1], ["Samba", 1], ["Campus", 2], ["Forum", 2], ["Yeezy", 2], ["Ultraboost", 2], ["NMD", 5]], b: ["Air Force 1", "Old Skool"] },
    { t: "Lifestyle", q: "Citez 9 marques de luxe", r: [["Louis Vuitton", 1], ["Gucci", 1], ["Chanel", 1], ["Dior", 1], ["Hermès", 2], ["Prada", 2], ["Balenciaga", 2], ["Versace", 2], ["Saint Laurent", 2]], b: ["Zara"] },
    { t: "Auto", q: "Citez 9 marques de voitures françaises", r: [["Renault", 1], ["Peugeot", 1], ["Citroën", 1], ["Bugatti", 2], ["Alpine", 2], ["DS", 2], ["Simca", 5], ["Matra", 5], ["Venturi", 5]], b: ["Dacia", "Fiat"] },
    { t: "Jeux vidéo", q: "Citez 9 consoles de jeux", r: [["PlayStation 5", 1], ["Nintendo Switch", 1], ["Xbox Series X", 1], ["PlayStation 4", 1], ["Game Boy", 2], ["Wii", 2], ["Nintendo DS", 2], ["PSP", 2], ["Dreamcast", 5]], b: ["Fortnite"] },
    { t: "Jeux vidéo", q: "Citez 9 personnages de l'univers Mario", r: [["Mario", 1], ["Luigi", 1], ["Peach", 1], ["Bowser", 1], ["Yoshi", 1], ["Toad", 2], ["Wario", 2], ["Daisy", 2], ["Waluigi", 5]], b: ["Sonic"] },

    // ---------- Séries / dessins animés ----------
    { t: "Séries", q: "Citez 9 personnages de Breaking Bad", r: [["Walter White", 1], ["Jesse Pinkman", 1], ["Saul Goodman", 1], ["Hank", 2], ["Skyler", 2], ["Gus Fring", 2], ["Mike", 2], ["Tuco", 5], ["Todd", 5]], b: ["Tony Soprano"] },
    { t: "Séries", q: "Citez 9 personnages de Power", r: [["Ghost", 1], ["Tommy", 1], ["Tasha", 2], ["Kanan", 2], ["Angela", 2], ["Tariq", 2], ["Dre", 5], ["Proctor", 5], ["Holly", 5]], b: ["Lucious Lyon"] },
    { t: "Séries", q: "Citez 9 personnages du Prince de Bel-Air", r: [["Will", 1], ["Carlton", 1], ["Oncle Phil", 1], ["Geoffrey", 1], ["Tante Viv", 2], ["Hilary", 2], ["Ashley", 2], ["Jazz", 2], ["Nicky", 5]], b: ["Steve Urkel"] },
    { t: "Séries", q: "Citez 9 séries Netflix", r: [["Stranger Things", 1], ["Squid Game", 1], ["Lupin", 1], ["Mercredi", 1], ["The Crown", 2], ["La Chronique des Bridgerton", 2], ["Narcos", 2], ["Ozark", 2], ["Arcane", 2]], b: ["Game of Thrones", "The Boys"] },
    { t: "Séries", q: "Citez 9 personnages de Game of Thrones", r: [["Jon Snow", 1], ["Daenerys", 1], ["Tyrion", 1], ["Arya", 1], ["Cersei", 2], ["Ned Stark", 2], ["Sansa", 2], ["Joffrey", 2], ["Khal Drogo", 2]], b: ["Aragorn"] },
    { t: "Dessins animés", q: "Citez 9 personnages des Simpson", r: [["Homer", 1], ["Marge", 1], ["Bart", 1], ["Lisa", 1], ["Maggie", 1], ["Mr. Burns", 2], ["Ned Flanders", 2], ["Milhouse", 2], ["Apu", 2]], b: ["Peter Griffin"] },

    // ---------- Mangas ----------
    { t: "Mangas", q: "Citez 9 personnages de One Piece", r: [["Luffy", 1], ["Zoro", 1], ["Nami", 1], ["Sanji", 2], ["Usopp", 2], ["Chopper", 2], ["Shanks", 2], ["Robin", 5], ["Franky", 5]], b: ["Naruto"] },
    { t: "Mangas", q: "Citez 9 personnages de Naruto", r: [["Naruto", 1], ["Sasuke", 1], ["Sakura", 1], ["Kakashi", 1], ["Itachi", 2], ["Gaara", 2], ["Jiraiya", 2], ["Hinata", 2], ["Madara", 5]], b: ["Vegeta"] },
    { t: "Mangas", q: "Citez 9 personnages de Dragon Ball", r: [["Goku", 1], ["Vegeta", 1], ["Piccolo", 1], ["Gohan", 1], ["Freezer", 1], ["Krilin", 2], ["Cell", 2], ["Bulma", 2], ["Trunks", 2]], b: ["Saitama"] },
    { t: "Mangas", q: "Citez 9 personnages de L'Attaque des Titans", r: [["Eren", 1], ["Mikasa", 1], ["Armin", 1], ["Livaï", 1], ["Erwin", 2], ["Hansi", 2], ["Reiner", 2], ["Annie", 5], ["Bertolt", 5]], b: ["Tanjiro"] },
    { t: "Mangas", q: "Citez 9 personnages de Demon Slayer", r: [["Tanjiro", 1], ["Nezuko", 1], ["Zenitsu", 1], ["Inosuke", 1], ["Giyu", 2], ["Rengoku", 2], ["Muzan", 2], ["Shinobu", 5], ["Tengen", 5]], b: ["Eren"] },

    // ---------- Cinéma ----------
    { t: "Cinéma", q: "Citez 9 films avec Omar Sy", r: [["Intouchables", 1], ["Samba", 2], ["Chocolat", 2], ["Jurassic World", 2], ["Tirailleurs", 2], ["Les Seigneurs", 5], ["Yao", 5], ["Inferno", 5], ["X-Men: Days of Future Past", 5]], b: ["Le Brio", "Les Misérables"] },
    { t: "Cinéma", q: "Citez 9 films avec Denzel Washington", r: [["Training Day", 1], ["Malcolm X", 1], ["Man on Fire", 1], ["Equalizer", 1], ["Glory", 2], ["Philadelphia", 2], ["American Gangster", 2], ["Inside Man", 2], ["Flight", 5]], b: ["Ali"] },
    { t: "Cinéma", q: "Citez 9 acteurs de Fast & Furious", r: [["Vin Diesel", 1], ["Paul Walker", 1], ["Dwayne Johnson", 1], ["Tyrese Gibson", 1], ["Ludacris", 2], ["Michelle Rodriguez", 2], ["Jason Statham", 2], ["Jordana Brewster", 5], ["Sung Kang", 5]], b: ["Will Smith"] },
    { t: "Super-héros", q: "Citez 9 super-héros Marvel", r: [["Spider-Man", 1], ["Iron Man", 1], ["Captain America", 1], ["Thor", 1], ["Hulk", 1], ["Black Panther", 1], ["Wolverine", 2], ["Doctor Strange", 2], ["Black Widow", 2]], b: ["Batman", "Superman"] },
    { t: "Super-héros", q: "Citez 9 super-héros DC", r: [["Batman", 1], ["Superman", 1], ["Wonder Woman", 1], ["Flash", 1], ["Aquaman", 1], ["Green Lantern", 2], ["Cyborg", 2], ["Robin", 2], ["Shazam", 5]], b: ["Spider-Man"] },

    // ---------- Foot / NBA ----------
    { t: "Foot", q: "Citez 9 joueurs passés par le PSG", r: [["Zlatan Ibrahimović", 1], ["Neymar", 1], ["Kylian Mbappé", 1], ["Ronaldinho", 1], ["Lionel Messi", 1], ["Thiago Silva", 2], ["Edinson Cavani", 2], ["Marquinhos", 2], ["Pauleta", 5]], b: ["Cristiano Ronaldo"] },
    { t: "Foot", q: "Citez 9 joueurs passés par le Real Madrid", r: [["Zinédine Zidane", 1], ["Cristiano Ronaldo", 1], ["Karim Benzema", 1], ["Sergio Ramos", 1], ["Kylian Mbappé", 1], ["Luka Modrić", 2], ["Raphaël Varane", 2], ["David Beckham", 2], ["Roberto Carlos", 2]], b: ["Lionel Messi", "Thierry Henry"] },
    { t: "Foot", q: "Citez 9 champions du monde 2018 avec la France", r: [["Kylian Mbappé", 1], ["Antoine Griezmann", 1], ["Paul Pogba", 1], ["N'Golo Kanté", 1], ["Hugo Lloris", 1], ["Raphaël Varane", 2], ["Olivier Giroud", 2], ["Samuel Umtiti", 2], ["Blaise Matuidi", 2]], b: ["Karim Benzema", "Franck Ribéry"] },
    { t: "Foot", q: "Citez 9 champions du monde 1998 avec la France", r: [["Zinédine Zidane", 1], ["Thierry Henry", 1], ["Lilian Thuram", 1], ["Fabien Barthez", 1], ["Didier Deschamps", 1], ["Marcel Desailly", 2], ["Patrick Vieira", 2], ["Emmanuel Petit", 2], ["Bixente Lizarazu", 2]], b: ["Éric Cantona", "Nicolas Anelka"] },
    { t: "Foot", q: "Citez 9 Ballons d'Or", r: [["Lionel Messi", 1], ["Cristiano Ronaldo", 1], ["Karim Benzema", 1], ["Zinédine Zidane", 1], ["Luka Modrić", 2], ["Ronaldinho", 2], ["Kaká", 2], ["Rodri", 2], ["George Weah", 5]], b: ["Thierry Henry", "Didier Drogba"] },
    { t: "Foot", q: "Citez les clubs de Zlatan", r: [["PSG", 1], ["AC Milan", 1], ["FC Barcelone", 1], ["Inter Milan", 1], ["Manchester United", 2], ["Juventus", 2], ["Ajax", 2], ["LA Galaxy", 2], ["Malmö", 5]], b: ["Real Madrid", "Chelsea"] },
    { t: "Foot", q: "Citez 9 clubs vainqueurs de la Ligue des champions", r: [["Real Madrid", 1], ["FC Barcelone", 1], ["Bayern Munich", 1], ["Liverpool", 1], ["Marseille", 1], ["PSG", 1], ["AC Milan", 2], ["Chelsea", 2], ["Manchester United", 2]], b: ["Arsenal", "Atlético Madrid"] },
    { t: "Foot", q: "Citez 9 joueurs passés par Arsenal", r: [["Thierry Henry", 1], ["Bukayo Saka", 1], ["Patrick Vieira", 1], ["Robert Pirès", 2], ["Dennis Bergkamp", 2], ["Mesut Özil", 2], ["Pierre-Emerick Aubameyang", 2], ["Cesc Fàbregas", 2], ["Ian Wright", 5]], b: ["Didier Drogba"] },
    { t: "NBA", q: "Citez 9 joueurs passés par les Lakers", r: [["Kobe Bryant", 1], ["LeBron James", 1], ["Shaquille O'Neal", 1], ["Magic Johnson", 1], ["Kareem Abdul-Jabbar", 2], ["Anthony Davis", 2], ["Pau Gasol", 2], ["Jerry West", 5], ["Wilt Chamberlain", 5]], b: ["Michael Jordan"] },
    { t: "NBA", q: "Citez 9 équipes NBA", r: [["Chicago Bulls", 1], ["Los Angeles Lakers", 1], ["Boston Celtics", 1], ["Golden State Warriors", 1], ["Miami Heat", 1], ["New York Knicks", 2], ["Brooklyn Nets", 2], ["Toronto Raptors", 2], ["San Antonio Spurs", 2]], b: ["Seattle SuperSonics"] },
    // =========================================================
    // Grand public : maison, quotidien, cinéma, culture
    // =========================================================

    // ---------- La maison et le quotidien ----------
    { t: "Maison", q: "Citez 9 choses qu'on trouve dans une cuisine", r: [["Frigo", 1], ["Four", 1], ["Micro-ondes", 1], ["Évier", 1], ["Plaques de cuisson", 2], ["Casseroles", 2], ["Lave-vaisselle", 2], ["Grille-pain", 2], ["Hotte", 5]], b: ["Barbecue"] },
    { t: "Maison", q: "Citez 9 choses qu'on trouve dans une salle de bain", r: [["Douche", 1], ["Lavabo", 1], ["Miroir", 1], ["Brosse à dents", 1], ["Baignoire", 2], ["Serviette", 2], ["Dentifrice", 2], ["Sèche-cheveux", 2], ["Pèse-personne", 5]], b: ["Lave-vaisselle"] },
    { t: "Maison", q: "Citez 9 choses qu'on trouve dans une chambre", r: [["Lit", 1], ["Oreiller", 1], ["Armoire", 1], ["Lampe de chevet", 2], ["Table de nuit", 2], ["Couette", 2], ["Rideaux", 2], ["Réveil", 2], ["Commode", 5]], b: ["Four"] },
    { t: "Maison", q: "Citez 9 appareils électroménagers", r: [["Frigo", 1], ["Lave-linge", 1], ["Lave-vaisselle", 1], ["Micro-ondes", 1], ["Aspirateur", 2], ["Fer à repasser", 2], ["Sèche-linge", 2], ["Bouilloire", 2], ["Robot pâtissier", 5]], b: ["Télécommande"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on emporte à la plage", r: [["Serviette", 1], ["Crème solaire", 1], ["Maillot de bain", 1], ["Lunettes de soleil", 1], ["Parasol", 2], ["Tongs", 2], ["Chapeau", 2], ["Glacière", 5], ["Ballon", 5]], b: ["Parapluie"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on met dans sa valise", r: [["Vêtements", 1], ["Brosse à dents", 1], ["Chargeur", 1], ["Sous-vêtements", 2], ["Chaussures", 2], ["Trousse de toilette", 2], ["Pyjama", 2], ["Maillot de bain", 5], ["Médicaments", 5]], b: ["Grille-pain"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on trouve dans un sac à main", r: [["Portefeuille", 1], ["Clés", 1], ["Téléphone", 1], ["Rouge à lèvres", 2], ["Mouchoirs", 2], ["Lunettes de soleil", 2], ["Chewing-gums", 2], ["Parfum", 5], ["Écouteurs", 5]], b: ["Casserole"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on mange au petit-déjeuner", r: [["Croissant", 1], ["Céréales", 1], ["Pain", 1], ["Confiture", 2], ["Beurre", 2], ["Yaourt", 2], ["Œufs", 2], ["Pain au chocolat", 2], ["Pancakes", 5]], b: ["Raclette"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on trouve dans une trousse d'écolier", r: [["Stylo", 1], ["Crayon", 1], ["Gomme", 1], ["Règle", 1], ["Taille-crayon", 2], ["Ciseaux", 2], ["Colle", 2], ["Surligneur", 2], ["Compas", 5]], b: ["Cahier"] },
    { t: "Quotidien", q: "Citez 9 rayons d'un supermarché", r: [["Fruits et légumes", 1], ["Boucherie", 1], ["Boulangerie", 1], ["Surgelés", 2], ["Produits laitiers", 2], ["Boissons", 2], ["Hygiène", 2], ["Poissonnerie", 2], ["Animalerie", 5]], b: ["Pharmacie"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on trouve dans une voiture", r: [["Volant", 1], ["Sièges", 1], ["Ceinture de sécurité", 1], ["Rétroviseur", 1], ["Pédales", 2], ["Boîte à gants", 2], ["Klaxon", 2], ["Airbag", 2], ["Frein à main", 5]], b: ["Guidon"] },
    { t: "Quotidien", q: "Citez 9 choses qu'on fait le matin avant de partir", r: [["Se doucher", 1], ["Se brosser les dents", 1], ["S'habiller", 1], ["Prendre le petit-déj", 1], ["Se coiffer", 2], ["Regarder son téléphone", 2], ["Se maquiller", 2], ["Faire son lit", 5], ["Boire un café", 2]], b: ["Mettre son pyjama"] },
    { t: "Fêtes", q: "Citez 9 choses qu'on voit à un anniversaire", r: [["Gâteau", 1], ["Bougies", 1], ["Cadeaux", 1], ["Ballons", 1], ["Chanson Joyeux anniversaire", 2], ["Guirlandes", 2], ["Confettis", 2], ["Chapeaux pointus", 5], ["Carte d'anniversaire", 5]], b: ["Sapin"] },
    { t: "Fêtes", q: "Citez 9 choses qu'on associe à Noël", r: [["Sapin", 1], ["Père Noël", 1], ["Cadeaux", 1], ["Guirlandes", 1], ["Bûche", 2], ["Neige", 2], ["Rennes", 2], ["Chaussettes", 5], ["Foie gras", 5]], b: ["Citrouille"] },
    { t: "Fêtes", q: "Citez 9 choses qu'on voit à un mariage", r: [["Robe blanche", 1], ["Alliances", 1], ["Gâteau", 1], ["Témoins", 2], ["Bouquet", 2], ["Photographe", 2], ["Première danse", 2], ["Voile", 5], ["Lancer de riz", 5]], b: ["Bougies d'anniversaire"] },
    { t: "Quotidien", q: "Citez 9 métiers de la santé", r: [["Médecin", 1], ["Infirmier", 1], ["Dentiste", 1], ["Pharmacien", 1], ["Chirurgien", 2], ["Kiné", 2], ["Sage-femme", 2], ["Ophtalmo", 2], ["Orthophoniste", 5]], b: ["Vétérinaire"] },
    { t: "Quotidien", q: "Citez 9 métiers en uniforme", r: [["Policier", 1], ["Pompier", 1], ["Militaire", 1], ["Infirmier", 2], ["Pilote", 2], ["Hôtesse de l'air", 2], ["Gendarme", 2], ["Cuisinier", 5], ["Facteur", 5]], b: ["Comptable"] },
    { t: "Sport", q: "Citez 9 choses qu'on trouve dans une salle de sport", r: [["Haltères", 1], ["Tapis de course", 1], ["Vélo", 1], ["Banc de musculation", 2], ["Miroirs", 2], ["Vestiaires", 2], ["Tapis de sol", 2], ["Corde à sauter", 5], ["Rameur", 5]], b: ["Ballon de rugby"] },

    // ---------- Food ----------
    { t: "Food", q: "Citez 9 fromages français", r: [["Camembert", 1], ["Brie", 1], ["Roquefort", 1], ["Comté", 1], ["Reblochon", 2], ["Raclette", 2], ["Chèvre", 2], ["Munster", 2], ["Saint-Nectaire", 5]], b: ["Mozzarella", "Cheddar"] },
    { t: "Food", q: "Citez 9 garnitures de pizza", r: [["Fromage", 1], ["Jambon", 1], ["Champignons", 1], ["Chorizo", 2], ["Olives", 2], ["Poivrons", 2], ["Oignons", 2], ["Ananas", 5], ["Thon", 5]], b: ["Céréales"] },
    { t: "Food", q: "Citez 9 fruits exotiques", r: [["Mangue", 1], ["Ananas", 1], ["Banane", 1], ["Noix de coco", 1], ["Papaye", 2], ["Fruit de la passion", 2], ["Goyave", 2], ["Litchi", 2], ["Corossol", 5]], b: ["Pomme", "Poire"] },
    { t: "Food", q: "Citez 9 légumes", r: [["Carotte", 1], ["Pomme de terre", 1], ["Courgette", 1], ["Haricots verts", 1], ["Poireau", 2], ["Brocoli", 2], ["Épinards", 2], ["Chou-fleur", 2], ["Navet", 5]], b: ["Banane"] },
    { t: "Food", q: "Citez 9 desserts", r: [["Tiramisu", 1], ["Mousse au chocolat", 1], ["Crème brûlée", 1], ["Tarte aux pommes", 2], ["Fondant au chocolat", 2], ["Île flottante", 2], ["Profiteroles", 2], ["Panna cotta", 5], ["Paris-Brest", 5]], b: ["Quiche"] },
    { t: "Food", q: "Citez 9 viennoiseries ou pâtisseries de boulangerie", r: [["Croissant", 1], ["Pain au chocolat", 1], ["Éclair", 1], ["Pain aux raisins", 2], ["Chausson aux pommes", 2], ["Brioche", 2], ["Religieuse", 2], ["Millefeuille", 2], ["Chouquette", 5]], b: ["Baguette"] },
    { t: "Food", q: "Citez 9 épices ou herbes", r: [["Poivre", 1], ["Curry", 1], ["Cannelle", 1], ["Paprika", 2], ["Cumin", 2], ["Basilic", 2], ["Curcuma", 2], ["Gingembre", 2], ["Safran", 5]], b: ["Sucre"] },
    { t: "Food", q: "Citez 9 cocktails", r: [["Mojito", 1], ["Piña colada", 1], ["Sex on the Beach", 2], ["Margarita", 2], ["Cosmopolitan", 2], ["Caïpirinha", 2], ["Spritz", 2], ["Tequila Sunrise", 5], ["Planteur", 5]], b: ["Champagne"] },
    { t: "Food", q: "Citez 9 plats italiens", r: [["Pizza", 1], ["Lasagnes", 1], ["Spaghetti bolognaise", 1], ["Risotto", 2], ["Carbonara", 2], ["Tiramisu", 2], ["Gnocchis", 2], ["Raviolis", 2], ["Osso buco", 5]], b: ["Paella"] },
    { t: "Food", q: "Citez 9 menus ou produits de chez McDo", r: [["Big Mac", 1], ["Frites", 1], ["Nuggets", 1], ["McFlurry", 1], ["Cheeseburger", 2], ["Royal Cheese", 2], ["McChicken", 2], ["Filet-O-Fish", 2], ["Happy Meal", 2]], b: ["Whopper"] },

    // ---------- Animaux / nature ----------
    { t: "Nature", q: "Citez 9 animaux de la savane", r: [["Lion", 1], ["Éléphant", 1], ["Girafe", 1], ["Zèbre", 1], ["Hippopotame", 2], ["Rhinocéros", 2], ["Guépard", 2], ["Hyène", 2], ["Gnou", 5]], b: ["Tigre", "Kangourou"] },
    { t: "Nature", q: "Citez 9 animaux de la ferme", r: [["Vache", 1], ["Cochon", 1], ["Poule", 1], ["Mouton", 1], ["Cheval", 2], ["Chèvre", 2], ["Canard", 2], ["Lapin", 2], ["Dindon", 5]], b: ["Renard"] },
    { t: "Nature", q: "Citez 9 races de chiens", r: [["Berger allemand", 1], ["Labrador", 1], ["Chihuahua", 1], ["Golden retriever", 2], ["Bulldog", 2], ["Caniche", 2], ["Husky", 2], ["Pitbull", 2], ["Dalmatien", 5]], b: ["Persan"] },
    { t: "Nature", q: "Citez 9 insectes", r: [["Mouche", 1], ["Fourmi", 1], ["Abeille", 1], ["Moustique", 1], ["Papillon", 2], ["Coccinelle", 2], ["Guêpe", 2], ["Sauterelle", 2], ["Libellule", 5]], b: ["Araignée"] },
    { t: "Nature", q: "Citez 9 oiseaux", r: [["Pigeon", 1], ["Aigle", 1], ["Perroquet", 1], ["Moineau", 2], ["Corbeau", 2], ["Hibou", 2], ["Mouette", 2], ["Flamant rose", 2], ["Colibri", 5]], b: ["Chauve-souris"] },

    // ---------- Cinéma grand public ----------
    { t: "Cinéma", q: "Citez 9 films Disney (animation)", r: [["Le Roi Lion", 1], ["La Reine des neiges", 1], ["Aladdin", 1], ["Blanche-Neige", 2], ["Cendrillon", 2], ["La Belle et la Bête", 2], ["Mulan", 2], ["Vaiana", 2], ["Raiponce", 2]], b: ["Shrek"] },
    { t: "Cinéma", q: "Citez 9 films Pixar", r: [["Toy Story", 1], ["Le Monde de Nemo", 1], ["Cars", 1], ["Monstres et Cie", 2], ["Ratatouille", 2], ["Les Indestructibles", 2], ["Là-haut", 2], ["Vice-versa", 2], ["Coco", 2]], b: ["Shrek", "L'Âge de glace"] },
    { t: "Cinéma", q: "Citez 9 princesses Disney", r: [["Cendrillon", 1], ["Blanche-Neige", 1], ["Ariel", 1], ["Jasmine", 1], ["Belle", 2], ["Raiponce", 2], ["Mulan", 2], ["Pocahontas", 2], ["Tiana", 5]], b: ["Fiona"] },
    { t: "Cinéma", q: "Citez 9 personnages de Harry Potter", r: [["Harry Potter", 1], ["Hermione", 1], ["Ron", 1], ["Dumbledore", 1], ["Voldemort", 1], ["Rogue", 2], ["Hagrid", 2], ["Drago Malefoy", 2], ["Sirius Black", 2]], b: ["Gandalf"] },
    { t: "Cinéma", q: "Citez 9 personnages de Star Wars", r: [["Dark Vador", 1], ["Luke Skywalker", 1], ["Yoda", 1], ["Princesse Leia", 1], ["Han Solo", 2], ["Chewbacca", 2], ["Obi-Wan Kenobi", 2], ["R2-D2", 2], ["Jabba", 5]], b: ["Spock"] },
    { t: "Cinéma", q: "Citez 9 films de Louis de Funès", r: [["La Grande Vadrouille", 1], ["Le Gendarme de Saint-Tropez", 1], ["Les Aventures de Rabbi Jacob", 1], ["La Folie des grandeurs", 2], ["Le Corniaud", 2], ["Fantômas", 2], ["L'Aile ou la Cuisse", 2], ["Oscar", 5], ["Le Grand Restaurant", 5]], b: ["Les Visiteurs"] },
    { t: "Cinéma", q: "Citez 9 comédies françaises", r: [["Bienvenue chez les Ch'tis", 1], ["Intouchables", 1], ["Les Visiteurs", 1], ["Le Dîner de cons", 1], ["Qu'est-ce qu'on a fait au Bon Dieu ?", 2], ["Astérix et Obélix : Mission Cléopâtre", 2], ["La Cité de la peur", 2], ["Les Bronzés", 2], ["OSS 117", 2]], b: ["Les Misérables"] },
    { t: "Cinéma", q: "Citez 9 acteurs ou actrices français", r: [["Omar Sy", 1], ["Jean Dujardin", 1], ["Marion Cotillard", 1], ["Gérard Depardieu", 1], ["Jean Reno", 2], ["Audrey Tautou", 2], ["Vincent Cassel", 2], ["Kad Merad", 2], ["Isabelle Adjani", 5]], b: ["Penélope Cruz"] },
    { t: "Cinéma", q: "Citez 9 films de la saga Marvel avec les Avengers", r: [["Avengers", 1], ["Avengers: Endgame", 1], ["Avengers: Infinity War", 1], ["Avengers : L'Ère d'Ultron", 2], ["Captain America: Civil War", 2], ["Iron Man", 2], ["Thor : Ragnarok", 2], ["Black Panther", 2], ["Les Gardiens de la Galaxie", 5]], b: ["Justice League"] },
    { t: "Cinéma", q: "Citez 9 films d'horreur", r: [["Scream", 1], ["Saw", 1], ["Conjuring", 1], ["Ça", 1], ["Annabelle", 2], ["Paranormal Activity", 2], ["L'Exorciste", 2], ["Halloween", 2], ["Get Out", 5]], b: ["Titanic"] },
    { t: "Cinéma", q: "Citez 9 films avec Will Smith", r: [["Men in Black", 1], ["Bad Boys", 1], ["Je suis une légende", 1], ["Ali", 2], ["Hancock", 2], ["À la recherche du bonheur", 2], ["Independence Day", 2], ["Aladdin", 2], ["La Méthode Williams", 5]], b: ["Matrix"] },
    { t: "Cinéma", q: "Citez 9 films avec Leonardo DiCaprio", r: [["Titanic", 1], ["Inception", 1], ["Le Loup de Wall Street", 1], ["The Revenant", 2], ["Django Unchained", 2], ["Arrête-moi si tu peux", 2], ["Shutter Island", 2], ["Gatsby le Magnifique", 2], ["Les Infiltrés", 5]], b: ["Fight Club"] },

    // ---------- Séries / télé grand public ----------
    { t: "Séries", q: "Citez 9 personnages de Friends", r: [["Rachel", 1], ["Ross", 1], ["Monica", 1], ["Chandler", 1], ["Joey", 1], ["Phoebe", 1], ["Gunther", 2], ["Janice", 5], ["Mike", 5]], b: ["Ted Mosby"] },
    { t: "Séries", q: "Citez 9 personnages de La Casa de Papel", r: [["Le Professeur", 1], ["Tokyo", 1], ["Berlin", 1], ["Nairobi", 1], ["Rio", 2], ["Denver", 2], ["Lisbonne", 2], ["Moscou", 2], ["Helsinki", 5]], b: ["Paris"] },
    { t: "Séries", q: "Citez 9 personnages de Squid Game", r: [["Seong Gi-hun", 1], ["Le Front Man", 2], ["Sang-woo", 2], ["Kang Sae-byeok", 2], ["Oh Il-nam", 2], ["Ali", 2], ["Jang Deok-su", 5], ["Han Mi-nyeo", 5], ["Ji-yeong", 5]], b: ["Tokyo"] },
    { t: "Télé", q: "Citez 9 émissions de télé-réalité", r: [["Les Marseillais", 1], ["Koh-Lanta", 1], ["Secret Story", 1], ["Loft Story", 2], ["Les Anges", 2], ["La Villa des cœurs brisés", 2], ["Star Academy", 2], ["L'amour est dans le pré", 2], ["Mariés au premier regard", 2]], b: ["Questions pour un champion"] },
    { t: "Télé", q: "Citez 9 jeux télévisés", r: [["Questions pour un champion", 1], ["Qui veut gagner des millions ?", 1], ["Le Juste Prix", 1], ["Fort Boyard", 1], ["Des chiffres et des lettres", 2], ["Le Maillon faible", 2], ["N'oubliez pas les paroles", 2], ["Pyramide", 5], ["Slam", 5]], b: ["Les Marseillais"] },
    { t: "Dessins animés", q: "Citez 9 dessins animés des années 90-2000", r: [["Pokémon", 1], ["Dragon Ball Z", 1], ["Les Razmoket", 2], ["Bob l'éponge", 1], ["Totally Spies", 2], ["Code Lyoko", 2], ["Kid Paddle", 5], ["Yu-Gi-Oh!", 2], ["Les Simpson", 2]], b: ["Bluey"] },

    // ---------- Musique grand public ----------
    { t: "Variété", q: "Citez 9 chanteurs ou chanteuses de variété française", r: [["Johnny Hallyday", 1], ["Céline Dion", 1], ["Jean-Jacques Goldman", 1], ["Michel Sardou", 2], ["Mylène Farmer", 2], ["Indochine", 2], ["Vianney", 2], ["Louane", 2], ["Patrick Bruel", 2]], b: ["Shakira"] },
    { t: "Variété", q: "Citez 9 chansons qu'on chante en soirée", r: [["Les Lacs du Connemara", 1], ["Alexandrie Alexandra", 1], ["Le Coup de soleil", 2], ["L'Aventurier", 2], ["Champs-Élysées", 2], ["Dernière danse", 2], ["Djadja", 2], ["Tourner dans le vide", 5], ["Femme Like U", 2]], b: ["Frère Jacques"] },
    { t: "Musique", q: "Citez 9 instruments de musique", r: [["Guitare", 1], ["Piano", 1], ["Batterie", 1], ["Violon", 1], ["Trompette", 2], ["Saxophone", 2], ["Flûte", 2], ["Harpe", 2], ["Violoncelle", 5]], b: ["Micro"] },
    { t: "Musique", q: "Citez 9 stars internationales de la pop", r: [["Beyoncé", 1], ["Rihanna", 1], ["Taylor Swift", 1], ["Michael Jackson", 1], ["Madonna", 2], ["Lady Gaga", 2], ["Bruno Mars", 2], ["Ed Sheeran", 2], ["Dua Lipa", 2]], b: ["Johnny Hallyday"] },

    // ---------- Monde / culture ----------
    { t: "Monde", q: "Citez 9 pays d'Amérique du Sud", r: [["Brésil", 1], ["Argentine", 1], ["Colombie", 1], ["Chili", 2], ["Pérou", 2], ["Venezuela", 2], ["Bolivie", 2], ["Uruguay", 2], ["Équateur", 5]], b: ["Mexique", "Cuba"] },
    { t: "Monde", q: "Citez 9 pays d'Asie", r: [["Chine", 1], ["Japon", 1], ["Inde", 1], ["Corée du Sud", 1], ["Thaïlande", 2], ["Vietnam", 2], ["Indonésie", 2], ["Philippines", 2], ["Mongolie", 5]], b: ["Australie"] },
    { t: "Monde", q: "Citez 9 monuments célèbres", r: [["Tour Eiffel", 1], ["Statue de la Liberté", 1], ["Pyramides de Gizeh", 1], ["Colisée", 1], ["Big Ben", 2], ["Taj Mahal", 2], ["Grande Muraille de Chine", 2], ["Arc de Triomphe", 2], ["Machu Picchu", 5]], b: ["Disneyland"] },
    { t: "Monde", q: "Citez 9 villes de France", r: [["Paris", 1], ["Marseille", 1], ["Lyon", 1], ["Toulouse", 1], ["Nice", 1], ["Bordeaux", 2], ["Lille", 2], ["Strasbourg", 2], ["Nantes", 2]], b: ["Bruxelles", "Genève"] },
    { t: "Monde", q: "Citez 9 langues parlées dans le monde", r: [["Anglais", 1], ["Espagnol", 1], ["Arabe", 1], ["Chinois", 1], ["Portugais", 2], ["Russe", 2], ["Hindi", 2], ["Japonais", 2], ["Swahili", 5]], b: ["Latin"] },
    { t: "Culture", q: "Citez 9 jeux de société", r: [["Monopoly", 1], ["Uno", 1], ["Scrabble", 1], ["Cluedo", 2], ["Puissance 4", 2], ["Dames", 2], ["Échecs", 2], ["Jungle Speed", 5], ["Loup-garou", 2]], b: ["Fortnite"] },
    { t: "Culture", q: "Citez 9 couleurs", r: [["Rouge", 1], ["Bleu", 1], ["Vert", 1], ["Jaune", 1], ["Violet", 2], ["Orange", 2], ["Rose", 2], ["Turquoise", 5], ["Bordeaux", 5]], b: ["Transparent"] },
    { t: "Culture", q: "Citez 9 signes du zodiaque", r: [["Lion", 1], ["Scorpion", 1], ["Bélier", 1], ["Taureau", 2], ["Gémeaux", 2], ["Cancer", 2], ["Vierge", 2], ["Balance", 2], ["Capricorne", 2]], b: ["Dragon", "Licorne"] },
    { t: "Culture", q: "Citez 9 marques de téléphones", r: [["Apple", 1], ["Samsung", 1], ["Huawei", 1], ["Xiaomi", 2], ["Google", 2], ["Nokia", 2], ["Sony", 2], ["Oppo", 5], ["OnePlus", 5]], b: ["Netflix"] },
    { t: "Culture", q: "Citez 9 applications qu'on a tous sur son téléphone", r: [["WhatsApp", 1], ["Instagram", 1], ["Snapchat", 1], ["TikTok", 1], ["YouTube", 2], ["Spotify", 2], ["Google Maps", 2], ["Netflix", 2], ["Uber", 5]], b: ["Minitel"] },

    // ---------- Sport grand public ----------
    { t: "Sport", q: "Citez 9 sports olympiques", r: [["Athlétisme", 1], ["Natation", 1], ["Judo", 1], ["Basket", 1], ["Football", 2], ["Handball", 2], ["Escrime", 2], ["Boxe", 2], ["Tir à l'arc", 5]], b: ["Pétanque"] },
    { t: "Sport", q: "Citez 9 sports de balle ou de ballon", r: [["Football", 1], ["Basket", 1], ["Rugby", 1], ["Volley", 1], ["Handball", 2], ["Tennis", 2], ["Water-polo", 2], ["Baseball", 5], ["Golf", 5]], b: ["Hockey sur glace"] },
    { t: "Sport", q: "Citez 9 sportifs français célèbres", r: [["Kylian Mbappé", 1], ["Zinédine Zidane", 1], ["Teddy Riner", 1], ["Tony Parker", 1], ["Antoine Dupont", 2], ["Léon Marchand", 2], ["Victor Wembanyama", 2], ["Marie-José Pérec", 5], ["Yannick Noah", 2]], b: ["Rafael Nadal"] },
    { t: "Sport", q: "Citez 9 champions de boxe", r: [["Mohamed Ali", 1], ["Mike Tyson", 1], ["Floyd Mayweather", 1], ["Manny Pacquiao", 2], ["Tyson Fury", 2], ["Anthony Joshua", 2], ["Canelo Álvarez", 2], ["Tony Yoka", 5], ["Sugar Ray Leonard", 5]], b: ["Conor McGregor"] }
]
