// =========================================================
// LES 9 — les questions
// Chaque question : un thème (t), l'intitulé (q), les bonnes réponses (b) et les pièges (p).
// Toujours 9 cases au total (b + p = 9), entre 4 et 7 bonnes réponses.
// =========================================================

const NEUF_QUESTIONS = [
    // ---------- Rap FR ----------
    { t: "Rap FR", q: "Ce sont des albums de Booba", b: ["Temps mort", "Panthéon", "Ouest Side", "0.9", "Lunatic", "Futur", "Nero Nemesis"], p: ["Métal Noir", "Bitume Gold"] },
    { t: "Rap FR", q: "Ils ont fait partie de la Sexion d'Assaut", b: ["Maître Gims", "Black M", "Lefa", "Barack Adama", "Maska", "JR O Crom"], p: ["Dadju", "Niska", "Soprano"] },
    { t: "Rap FR", q: "Ils viennent de Marseille", b: ["Jul", "Soprano", "Alonzo", "Naps", "L'Algérino", "Akhenaton"], p: ["Ninho", "Niska", "Kaaris"] },
    { t: "Rap FR", q: "Ils viennent du 93", b: ["Kaaris", "Kalash Criminel", "JoeyStarr", "Kool Shen", "Dinos", "Fianso"], p: ["Rohff", "Booba", "Niska"] },
    { t: "Rap FR", q: "Ils viennent de l'Essonne (91)", b: ["Niska", "Ninho", "PNL", "Koba LaD", "Sinik"], p: ["Jul", "Kaaris", "SCH", "Soprano"] },
    { t: "Rap FR", q: "Ils ont fait partie de la Mafia K'1 Fry", b: ["Rohff", "Kery James", "Rim'K", "Mokobé", "AP", "Manu Key"], p: ["Booba", "Oxmo Puccino", "Diam's"] },
    { t: "Rap FR", q: "Ils ont fait partie d'IAM", b: ["Akhenaton", "Shurik'n", "Kheops", "Imhotep", "Kephren", "Freeman"], p: ["Soprano", "Jul", "Alonzo"] },
    { t: "Rap FR", q: "Ce sont des rappeuses", b: ["Diam's", "Shay", "Chilla", "Le Juiice", "Lala &ce", "Keny Arkana"], p: ["Angèle", "Vitaa", "Louane"] },
    { t: "Belgique", q: "Ces artistes sont belges", b: ["Damso", "Hamza", "Shay", "Roméo Elvis", "Angèle", "Stromae"], p: ["Niska", "Tiakola", "Naps"] },
    { t: "Pop FR", q: "Ce sont des chansons d'Aya Nakamura", b: ["Djadja", "Pookie", "Copines", "Comportement", "Jolie nana", "Plus jamais"], p: ["Bella", "Dernière danse", "Ma meilleure ennemie"] },
    { t: "Pop FR", q: "Ce sont des chansons de Gims", b: ["Bella", "Sapés comme jamais", "J'me tire", "Est-ce que tu m'aimes ?", "Zombie"], p: ["Djadja", "Alors on danse", "Reine", "Tout oublier"] },
    { t: "Pop FR", q: "Ce sont des chansons de Stromae", b: ["Alors on danse", "Papaoutai", "Formidable", "Tous les mêmes", "Santé", "L'enfer"], p: ["Dernière danse", "Bella", "Djadja"] },

    // ---------- Rap US ----------
    { t: "Rap US", q: "Ils ont fait partie du Wu-Tang Clan", b: ["RZA", "GZA", "Method Man", "Raekwon", "Ghostface Killah", "Inspectah Deck", "Ol' Dirty Bastard"], p: ["Busta Rhymes", "Redman"] },
    { t: "Rap US", q: "Ils ont fait partie de N.W.A", b: ["Dr. Dre", "Eazy-E", "Ice Cube", "MC Ren", "DJ Yella"], p: ["Snoop Dogg", "Tupac", "Kendrick Lamar", "Coolio"] },
    { t: "Rap US", q: "Ce sont des albums de Kanye West", b: ["The College Dropout", "Late Registration", "Graduation", "808s & Heartbreak", "My Beautiful Dark Twisted Fantasy", "Yeezus", "The Life of Pablo"], p: ["The Blueprint", "To Pimp a Butterfly"] },
    { t: "Rap US", q: "Ce sont des albums de Drake", b: ["Thank Me Later", "Take Care", "Nothing Was the Same", "Views", "Scorpion", "Certified Lover Boy"], p: ["DAMN.", "Astroworld", "Starboy"] },
    { t: "Rap US", q: "Ce sont des albums de Kendrick Lamar", b: ["Section.80", "good kid, m.A.A.d city", "To Pimp a Butterfly", "DAMN.", "Mr. Morale & the Big Steppers", "GNX"], p: ["Astroworld", "4:44", "Blonde"] },
    { t: "Rap US", q: "Ce sont des albums de Jay-Z", b: ["Reasonable Doubt", "The Blueprint", "The Black Album", "4:44", "American Gangster", "Kingdom Come"], p: ["Illmatic", "The Chronic", "Ready to Die"] },
    { t: "Rap US", q: "Ce sont des sons de Tupac", b: ["California Love", "Changes", "Dear Mama", "Hit 'Em Up", "Ambitionz Az a Ridah", "Keep Ya Head Up"], p: ["Juicy", "Still D.R.E.", "Gin and Juice"] },
    { t: "Rap US", q: "Ils viennent de Brooklyn", b: ["Jay-Z", "The Notorious B.I.G.", "Pop Smoke", "Lil' Kim", "Fabolous", "Busta Rhymes"], p: ["Nas", "50 Cent", "Eminem"] },
    { t: "Rap US", q: "Ils viennent de Californie", b: ["Kendrick Lamar", "Dr. Dre", "Snoop Dogg", "Ice Cube", "Nipsey Hussle", "Tyler, The Creator", "YG"], p: ["Drake", "J. Cole"] },
    { t: "Rap US", q: "Ce sont des rappeuses", b: ["Nicki Minaj", "Cardi B", "Megan Thee Stallion", "Missy Elliott", "Lil' Kim", "Doja Cat", "Ice Spice"], p: ["Rihanna", "Beyoncé"] },

    // ---------- R&B / Pop ----------
    { t: "R&B", q: "Elles ont fait partie des Destiny's Child", b: ["Beyoncé", "Kelly Rowland", "Michelle Williams", "LeToya Luckett", "LaTavia Roberson", "Farrah Franklin"], p: ["Ciara", "Brandy", "Aaliyah"] },
    { t: "R&B", q: "Ce sont des chansons de Beyoncé", b: ["Crazy in Love", "Single Ladies", "Halo", "Formation", "Drunk in Love", "Irreplaceable", "Run the World (Girls)"], p: ["Umbrella", "No Scrubs"] },
    { t: "R&B", q: "Ce sont des chansons de Rihanna", b: ["Umbrella", "Diamonds", "Work", "Only Girl (In the World)", "We Found Love", "Rude Boy"], p: ["Halo", "Toxic", "Hips Don't Lie"] },
    { t: "R&B", q: "Ce sont des chansons d'Usher", b: ["Yeah!", "Burn", "Confessions Part II", "U Got It Bad", "OMG", "DJ Got Us Fallin' in Love"], p: ["Umbrella", "Single Ladies", "Run It!"] },
    { t: "R&B", q: "Ce sont des chanteurs de R&B", b: ["Usher", "Chris Brown", "Ne-Yo", "Trey Songz", "Bryson Tiller", "The Weeknd", "Brian McKnight"], p: ["Eminem", "50 Cent"] },
    { t: "Légendes", q: "Ce sont des chansons de Michael Jackson", b: ["Thriller", "Billie Jean", "Beat It", "Bad", "Smooth Criminal", "Black or White", "Man in the Mirror"], p: ["Purple Rain", "Superstition"] },

    // ---------- Afrique ----------
    { t: "Afro", q: "Ces artistes sont nigérians", b: ["Burna Boy", "Wizkid", "Davido", "Rema", "Tems", "Asake"], p: ["Stonebwoy", "Fally Ipupa", "Aya Nakamura"] },
    { t: "Afro", q: "Ces artistes sont congolais (RDC)", b: ["Fally Ipupa", "Koffi Olomidé", "Papa Wemba", "Werrason", "Ferré Gola", "JB Mpiana"], p: ["Magic System", "DJ Arafat", "Youssou N'Dour"] },
    { t: "Afro", q: "Ces artistes sont ivoiriens", b: ["Magic System", "DJ Arafat", "Alpha Blondy", "Didi B", "Tiken Jah Fakoly", "Serge Beynaud"], p: ["Fally Ipupa", "Youssou N'Dour", "Burna Boy"] },
    { t: "Afro", q: "Ils font partie de Magic System", b: ["A'Salfo", "Goudé", "Tino", "Manadja"], p: ["DJ Arafat", "Didi B", "Debordo Leekunfa", "Serge Beynaud", "Mokobé"] },
    { t: "Afro", q: "Ces pays sont en Afrique de l'Ouest", b: ["Sénégal", "Mali", "Côte d'Ivoire", "Ghana", "Nigeria", "Guinée", "Burkina Faso"], p: ["Kenya", "Éthiopie"] },
    { t: "Afro", q: "Ce sont des capitales", b: ["Dakar", "Bamako", "Accra", "Nairobi", "Kinshasa", "Addis-Abeba"], p: ["Lagos", "Casablanca", "Douala"] },
    { t: "Monde", q: "Dans ces pays, le français est langue officielle", b: ["Sénégal", "Côte d'Ivoire", "Cameroun", "Belgique", "Suisse", "Haïti", "Canada"], p: ["Ghana", "Nigeria"] },
    { t: "Food", q: "Ce sont des plats africains", b: ["Mafé", "Yassa", "Thiéboudienne", "Attiéké", "Poulet DG", "Ndolé", "Alloco"], p: ["Paella", "Moussaka"] },
    { t: "Culture", q: "Ce sont des instruments africains", b: ["Djembé", "Kora", "Balafon", "Sanza", "Tama"], p: ["Didgeridoo", "Cornemuse", "Sitar", "Accordéon"] },
    { t: "Culture", q: "Ce sont des danses afro ou urbaines", b: ["Coupé-décalé", "Azonto", "Ndombolo", "Krump", "Voguing", "Dancehall"], p: ["Valse", "Tango", "Flamenco"] },

    // ---------- Séries ----------
    { t: "Séries", q: "Ce sont des personnages de Breaking Bad", b: ["Walter White", "Jesse Pinkman", "Saul Goodman", "Hank Schrader", "Skyler White", "Gus Fring", "Mike Ehrmantraut"], p: ["Tony Soprano", "Omar Little"] },
    { t: "Séries", q: "Ce sont des personnages de The Wire (Sur écoute)", b: ["Omar Little", "Stringer Bell", "Avon Barksdale", "Jimmy McNulty", "Bubbles", "Marlo Stanfield"], p: ["Walter White", "Nucky Thompson", "Tommy Shelby"] },
    { t: "Séries", q: "Ce sont des personnages de Power", b: ["Ghost", "Tommy Egan", "Tasha St. Patrick", "Kanan Stark", "Angela Valdes", "Tariq St. Patrick"], p: ["Lucious Lyon", "Cookie Lyon", "Omar Little"] },
    { t: "Séries", q: "Ce sont des personnages d'Empire", b: ["Lucious Lyon", "Cookie Lyon", "Jamal Lyon", "Hakeem Lyon", "Andre Lyon", "Anika"], p: ["Tasha St. Patrick", "Kanan Stark", "Olivia Pope"] },
    { t: "Séries", q: "Ce sont des séries Netflix", b: ["Stranger Things", "Squid Game", "The Crown", "Lupin", "La Chronique des Bridgerton", "Mercredi", "Narcos"], p: ["Game of Thrones", "The Boys"] },
    { t: "Séries", q: "Ce sont des personnages du Prince de Bel-Air", b: ["Will", "Carlton Banks", "Philip Banks", "Vivian Banks", "Hilary Banks", "Ashley Banks", "Geoffrey"], p: ["Steve Urkel", "Michael Kyle"] },
    { t: "Séries", q: "Ce sont des personnages de La Vie de famille", b: ["Steve Urkel", "Carl Winslow", "Harriette Winslow", "Laura Winslow", "Eddie Winslow"], p: ["Carlton Banks", "Geoffrey", "Michael Kyle", "Chris Rock"] },
    { t: "Séries", q: "Ce sont des personnages de Game of Thrones", b: ["Jon Snow", "Daenerys Targaryen", "Tyrion Lannister", "Arya Stark", "Cersei Lannister", "Ned Stark", "Khal Drogo"], p: ["Aragorn", "Geralt de Riv"] },

    // ---------- Mangas / jeux ----------
    { t: "Mangas", q: "Ce sont des personnages de One Piece", b: ["Luffy", "Zoro", "Nami", "Sanji", "Usopp", "Chopper", "Shanks"], p: ["Naruto", "Goku"] },
    { t: "Mangas", q: "Ce sont des personnages de Naruto", b: ["Naruto", "Sasuke", "Sakura", "Kakashi", "Itachi", "Gaara"], p: ["Luffy", "Vegeta", "Eren"] },
    { t: "Mangas", q: "Ce sont des personnages de Dragon Ball", b: ["Goku", "Vegeta", "Piccolo", "Gohan", "Krilin", "Freezer", "Cell"], p: ["Naruto", "Saitama"] },
    { t: "Mangas", q: "Ce sont des personnages de L'Attaque des Titans", b: ["Eren", "Mikasa", "Armin", "Livaï", "Erwin", "Hansi"], p: ["Kakashi", "Zoro", "Tanjiro"] },
    { t: "Mangas", q: "Ce sont des personnages de Demon Slayer", b: ["Tanjiro", "Nezuko", "Zenitsu", "Inosuke", "Giyu", "Rengoku"], p: ["Eren", "Itachi", "Gon"] },
    { t: "Jeux vidéo", q: "Ce sont des villes des jeux GTA", b: ["Los Santos", "Liberty City", "Vice City", "San Fierro", "Las Venturas"], p: ["Night City", "Gotham", "Raccoon City", "Hope County"] },
    { t: "Jeux vidéo", q: "Ce sont des personnages de l'univers Mario", b: ["Mario", "Luigi", "Peach", "Bowser", "Yoshi", "Toad", "Wario"], p: ["Sonic", "Link"] },

    // ---------- Cinéma ----------
    { t: "Cinéma", q: "Omar Sy joue dans ces films", b: ["Intouchables", "Samba", "Chocolat", "Jurassic World", "Yao", "Tirailleurs"], p: ["Le Brio", "Les Misérables", "La Haine"] },
    { t: "Cinéma", q: "Ce sont des films de Spike Lee", b: ["Do the Right Thing", "Malcolm X", "BlacKkKlansman", "Inside Man", "Da 5 Bloods", "She's Gotta Have It"], p: ["Boyz n the Hood", "Moonlight", "Get Out"] },
    { t: "Cinéma", q: "Denzel Washington joue dans ces films", b: ["Training Day", "Malcolm X", "Glory", "Philadelphia", "Man on Fire", "American Gangster", "Equalizer"], p: ["Ali", "Django Unchained"] },
    { t: "Cinéma", q: "Ce sont des films Marvel (MCU)", b: ["Black Panther", "Iron Man", "Thor", "Avengers: Endgame", "Captain America: Civil War", "Doctor Strange", "Spider-Man: Homecoming"], p: ["The Dark Knight", "Man of Steel"] },
    { t: "Cinéma", q: "Ils jouent dans la saga Fast & Furious", b: ["Vin Diesel", "Paul Walker", "Tyrese Gibson", "Ludacris", "Michelle Rodriguez", "Dwayne Johnson", "Jason Statham"], p: ["Denzel Washington", "Samuel L. Jackson"] },
    { t: "Cinéma", q: "Ce sont des réalisateurs noirs", b: ["Spike Lee", "Jordan Peele", "Ryan Coogler", "Barry Jenkins", "Ava DuVernay", "John Singleton", "Ladj Ly"], p: ["Quentin Tarantino", "Steven Spielberg"] },
    { t: "Cinéma", q: "Ils ont gagné un Oscar d'acteur ou d'actrice", b: ["Denzel Washington", "Jamie Foxx", "Halle Berry", "Will Smith", "Forest Whitaker", "Viola Davis", "Mahershala Ali"], p: ["Eddie Murphy", "Kevin Hart"] },

    // ---------- Foot ----------
    { t: "Foot", q: "Ils ont joué au PSG", b: ["Zlatan Ibrahimović", "Neymar", "Kylian Mbappé", "Ronaldinho", "Lionel Messi", "Thiago Silva", "Edinson Cavani"], p: ["Cristiano Ronaldo", "Karim Benzema"] },
    { t: "Foot", q: "Ils ont joué au Real Madrid", b: ["Zinédine Zidane", "Karim Benzema", "Cristiano Ronaldo", "Raphaël Varane", "Ronaldo (le Brésilien)", "David Beckham", "Kylian Mbappé"], p: ["Lionel Messi", "Thierry Henry"] },
    { t: "Foot", q: "Ils ont joué à Arsenal", b: ["Thierry Henry", "Patrick Vieira", "Robert Pirès", "Dennis Bergkamp", "Ian Wright", "Mesut Özil", "Pierre-Emerick Aubameyang"], p: ["Didier Drogba", "Steven Gerrard"] },
    { t: "Foot", q: "Ils ont joué à Chelsea", b: ["Didier Drogba", "Frank Lampard", "John Terry", "Claude Makélélé", "N'Golo Kanté", "Eden Hazard"], p: ["Wayne Rooney", "Thierry Henry", "Steven Gerrard"] },
    { t: "Foot", q: "Zlatan a joué dans ces clubs", b: ["Ajax", "Juventus", "Inter Milan", "FC Barcelone", "AC Milan", "PSG", "Manchester United"], p: ["Real Madrid", "Chelsea"] },
    { t: "Foot", q: "Champions du monde 2018 avec la France", b: ["Kylian Mbappé", "Antoine Griezmann", "Paul Pogba", "N'Golo Kanté", "Hugo Lloris", "Raphaël Varane", "Olivier Giroud"], p: ["Karim Benzema", "Franck Ribéry"] },
    { t: "Foot", q: "Champions du monde 1998 avec la France", b: ["Zinédine Zidane", "Thierry Henry", "Lilian Thuram", "Fabien Barthez", "Marcel Desailly", "Didier Deschamps", "Patrick Vieira"], p: ["Éric Cantona", "Nicolas Anelka"] },
    { t: "Foot", q: "Ils ont gagné le Ballon d'Or", b: ["Lionel Messi", "Cristiano Ronaldo", "Karim Benzema", "Luka Modrić", "Zinédine Zidane", "Ronaldinho", "Kaká"], p: ["Thierry Henry", "Didier Drogba"] },
    { t: "Foot", q: "Ces pays ont organisé une Coupe du monde", b: ["France", "Brésil", "Allemagne", "Afrique du Sud", "Russie", "Qatar", "Japon"], p: ["Nigeria", "Portugal"] },

    // ---------- Basket ----------
    { t: "NBA", q: "Ils ont joué aux Lakers", b: ["Kobe Bryant", "Shaquille O'Neal", "Magic Johnson", "Kareem Abdul-Jabbar", "LeBron James", "Anthony Davis"], p: ["Michael Jordan", "Stephen Curry", "Tim Duncan"] },
    { t: "NBA", q: "Ce sont des équipes NBA", b: ["Chicago Bulls", "Boston Celtics", "Miami Heat", "Golden State Warriors", "Brooklyn Nets", "Toronto Raptors"], p: ["Paris Panthers", "Las Vegas Snakes", "Miami Hurricanes"] },

    // ---------- Sneakers & lifestyle ----------
    { t: "Sneakers", q: "Ce sont des modèles Nike", b: ["Air Jordan 1", "Air Force 1", "Air Max 90", "Dunk", "Cortez", "Blazer", "Air Max 95"], p: ["Stan Smith", "Old Skool"] },
    { t: "Sneakers", q: "Ce sont des modèles Adidas", b: ["Stan Smith", "Superstar", "Gazelle", "Samba", "Campus", "Forum", "Yeezy Boost 350"], p: ["Air Force 1", "Chuck Taylor"] },
    { t: "Culture", q: "Ce sont des signes du zodiaque", b: ["Bélier", "Taureau", "Gémeaux", "Cancer", "Lion", "Vierge", "Balance"], p: ["Dragon", "Licorne"] },
    { t: "Food", q: "Ça va dans une pâte à crêpes", b: ["Farine", "Œufs", "Lait", "Sucre", "Beurre"], p: ["Riz", "Tomate", "Moutarde", "Fromage râpé"] }
]
