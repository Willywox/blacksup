// =========================================================
// 100 PERSONNES ONT DIT — les sondages
// Chaque question : les réponses les plus données par « 100 personnes »,
// de la plus fréquente à la moins fréquente, avec leur nombre de voix.
// Une réponse peut s'écrire de plusieurs façons : « portable|téléphone|tel ».
// Les chiffres sont des estimations réalistes, pas de vrais sondages.
// =========================================================

const SONDAGE_QUESTIONS = [
    // ---------- Vie quotidienne ----------
    { q: "Une chose qu'on oublie en partant en vacances", r: [["Chargeur|câble", 28], ["Brosse à dents", 19], ["Maillot de bain|maillot", 14], ["Passeport|papiers|carte d'identité", 12], ["Crème solaire", 9], ["Lunettes de soleil|lunettes", 7], ["Médicaments", 5]] },
    { q: "Une chose qu'on fait en se réveillant le matin", r: [["Regarder son téléphone|téléphone|portable", 35], ["Aller aux toilettes|pipi|toilettes", 18], ["Se brosser les dents|dents", 13], ["Boire un café|café", 11], ["Prendre une douche|douche", 9], ["S'étirer|étirer", 6], ["Éteindre le réveil|réveil|snooze", 5]] },
    { q: "Une excuse quand on ne répond pas aux messages", r: [["J'ai pas vu|pas vu", 34], ["Plus de batterie|batterie", 22], ["J'étais occupé|occupé|boulot|travail", 16], ["Je dormais|dormais|dormir", 12], ["Pas de réseau|réseau", 8], ["J'ai oublié|oublié", 5]] },
    { q: "Une chose qu'on trouve dans le sac d'une daronne", r: [["Mouchoirs", 27], ["Clés", 15], ["Portefeuille|porte-monnaie", 13], ["Bonbons|chewing-gum", 12], ["Lunettes", 9], ["Médicaments|doliprane", 8], ["Crème|crème pour les mains", 6]] },
    { q: "Une chose qu'on fait quand on n'arrive pas à dormir", r: [["Regarder son téléphone|téléphone|scroller|tiktok", 38], ["Compter les moutons|moutons", 14], ["Regarder une série|série|film|netflix", 12], ["Boire de l'eau|eau|tisane|lait", 10], ["Lire|livre", 9], ["Manger|grignoter", 7], ["Écouter de la musique|musique", 5]] },
    { q: "Une raison d'arriver en retard au travail", r: [["Bouchons|embouteillages|trafic", 31], ["Réveil|panne de réveil", 24], ["Transports|métro|train|RER|bus", 20], ["Les enfants|enfants", 9], ["Voiture en panne|panne", 7], ["Pas trouvé de place|parking", 4]] },
    { q: "Une chose qu'on fait le dimanche", r: [["Dormir|grasse matinée", 30], ["Repas de famille|famille|manger chez les parents", 18], ["Rien|chiller|glander", 15], ["Le ménage|ménage", 11], ["Regarder le foot|foot", 9], ["Courses|marché", 7], ["Sport", 5]] },
    { q: "Un objet qu'on perd tout le temps", r: [["Clés", 36], ["Téléphone|portable", 21], ["Télécommande", 15], ["Lunettes", 10], ["Écouteurs|airpods", 8], ["Chaussettes|chaussette", 5]] },
    { q: "Une chose qu'on garde dans la boîte à gants", r: [["Papiers de la voiture|carte grise|papiers|assurance", 33], ["Gilet jaune|gilet", 16], ["Lunettes de soleil|lunettes", 14], ["Mouchoirs", 10], ["Chargeur|câble", 9], ["Bonbons|chewing-gum", 6], ["Stylo", 4]] },
    { q: "Une pièce de la maison où on passe le plus de temps", r: [["Chambre|lit", 38], ["Salon|canapé", 34], ["Cuisine", 15], ["Salle de bain", 6], ["Toilettes|WC", 4]] },
    { q: "Une chose qu'on fait avant un premier rendez-vous", r: [["Se doucher|douche", 24], ["Choisir sa tenue|tenue|s'habiller", 21], ["Se parfumer|parfum", 16], ["Se coiffer|coiffeur|cheveux", 12], ["Se brosser les dents|dents|chewing-gum", 9], ["Stalker ses réseaux|stalker|insta", 7], ["Stresser|stress", 5]] },
    { q: "Une chose qu'on fait dans les transports", r: [["Regarder son téléphone|téléphone|portable", 34], ["Écouter de la musique|musique", 27], ["Dormir", 12], ["Lire", 9], ["Regarder les gens|observer", 7], ["Envoyer des messages|messages", 5]] },
    { q: "Une chose qu'on a toujours dans son frigo", r: [["Beurre", 22], ["Lait", 19], ["Œufs|oeufs", 16], ["Fromage", 13], ["Eau", 9], ["Ketchup|sauce|moutarde|mayo", 8], ["Yaourts", 6]] },
    { q: "Une tâche ménagère que personne n'aime faire", r: [["Le repassage|repasser", 29], ["La vaisselle|vaisselle", 24], ["Les toilettes|toilettes|WC", 18], ["Le ménage|ménage|aspirateur", 11], ["Le linge|lessive|étendre", 8], ["Les vitres|vitres", 6]] },
    { q: "Une chose qu'on fait quand il pleut", r: [["Rester à la maison|rester chez soi", 27], ["Regarder une série|série|film|netflix", 22], ["Prendre un parapluie|parapluie", 17], ["Dormir", 12], ["Boire un chocolat chaud|chocolat|thé", 7], ["Jouer aux jeux vidéo|jeux vidéo|console", 6]] },
    { q: "Une chose qui énerve au supermarché", r: [["La queue|attente|file", 41], ["Les prix|prix|cher", 17], ["Les gens|monde", 13], ["Le caddie qui roule mal|caddie|chariot", 10], ["Les caisses automatiques|caisse automatique", 8], ["Les rayons changés|rayon", 5]] },
    { q: "Une chose qu'on fait en attendant le bus", r: [["Regarder son téléphone|téléphone|portable", 42], ["Écouter de la musique|musique", 20], ["Regarder l'heure|heure|horaires", 15], ["S'asseoir|attendre", 8], ["Parler|discuter", 6], ["Fumer|cigarette", 4]] },

    // ---------- Bouffe ----------
    { q: "Un plat qu'on mange devant un match de foot", r: [["Pizza", 39], ["Chips", 18], ["Burger", 13], ["Tacos", 10], ["Ailes de poulet|wings|poulet", 8], ["Kebab|sandwich", 6]] },
    { q: "Une sauce qu'on met dans un kebab", r: [["Blanche|sauce blanche", 31], ["Algérienne", 24], ["Samouraï|samourai", 16], ["Harissa", 10], ["Ketchup", 7], ["Mayonnaise|mayo", 5], ["Andalouse", 4]] },
    { q: "Un aliment qu'on met sur une pizza", r: [["Fromage|mozzarella", 33], ["Jambon", 17], ["Champignons", 13], ["Olives", 10], ["Chorizo|pepperoni", 9], ["Ananas", 7], ["Poulet", 5]] },
    { q: "Une chose qu'on commande au McDo", r: [["Big Mac|bigmac", 27], ["Frites", 22], ["McFlurry|glace", 13], ["Nuggets|chicken mcnuggets", 12], ["Cheeseburger|cheese", 10], ["Menu Best Of|menu", 6], ["Coca", 5]] },
    { q: "Un plat africain très connu", r: [["Mafé", 26], ["Yassa", 18], ["Thiéboudienne|thieb|riz au poisson", 15], ["Couscous", 13], ["Attiéké", 11], ["Alloco|banane plantain", 8], ["Poulet DG|ndolé", 4]] },
    { q: "Un fruit qu'on mange l'été", r: [["Pastèque", 34], ["Melon", 22], ["Fraise|fraises", 13], ["Pêche|pêches", 11], ["Abricot|abricots", 8], ["Cerise|cerises", 6], ["Mangue", 4]] },
    { q: "Une boisson qu'on commande au resto", r: [["Coca", 32], ["Eau", 21], ["Jus d'orange|jus", 13], ["Ice Tea", 10], ["Limonade|Sprite", 8], ["Cocktail|mocktail", 7], ["Vin", 5]] },
    { q: "Un dessert qu'on commande au restaurant", r: [["Fondant au chocolat|fondant|moelleux", 30], ["Tiramisu", 21], ["Café gourmand", 14], ["Crème brûlée", 12], ["Glace", 10], ["Tarte|tarte tatin", 6]] },
    { q: "Un aliment qu'on met dans des crêpes", r: [["Nutella|pâte à tartiner", 41], ["Sucre", 19], ["Confiture", 14], ["Banane", 9], ["Chocolat", 7], ["Miel", 5]] },
    { q: "Un plat qu'on cuisine quand on a la flemme", r: [["Pâtes", 44], ["Œufs|oeufs|omelette", 16], ["Pizza surgelée|surgelé", 12], ["Croque-monsieur|croque", 9], ["Nouilles|ramen", 8], ["Sandwich", 5]] },
    { q: "Une chose qu'on mange au cinéma", r: [["Pop-corn", 68], ["Bonbons", 13], ["Nachos", 8], ["Glace", 5], ["Chocolat|M&M's", 4]] },
    { q: "Un plat de Noël", r: [["Dinde", 30], ["Foie gras", 22], ["Bûche|bûche de Noël", 16], ["Saumon", 11], ["Huîtres", 8], ["Chapon", 6], ["Escargots", 4]] },

    // ---------- Amour ----------
    { q: "Une chose qui fait craquer chez quelqu'un", r: [["Le sourire|sourire", 31], ["Les yeux|regard", 21], ["L'humour|drôle", 17], ["Le style|style", 10], ["L'odeur|parfum", 9], ["La voix|voix", 6]] },
    { q: "Un cadeau pour la Saint-Valentin", r: [["Fleurs|roses|bouquet", 35], ["Bijou|bague|collier", 20], ["Chocolats", 14], ["Parfum", 11], ["Restaurant|resto|dîner", 9], ["Week-end|voyage", 6]] },
    { q: "Un endroit pour un premier date", r: [["Restaurant|resto", 38], ["Cinéma|ciné", 21], ["Café|bar", 15], ["Balade|parc", 11], ["Bowling", 6], ["Chez soi|maison", 5]] },
    { q: "Une raison de se disputer en couple", r: [["La jalousie|jalousie", 28], ["Le ménage|ménage", 21], ["L'argent|argent", 15], ["Le téléphone|téléphone|réseaux", 13], ["Les retards|retard", 9], ["La belle-famille|belle-mère", 7]] },
    { q: "Un signe qu'on plaît à quelqu'un", r: [["Il ou elle sourit|sourit|sourire", 26], ["Il ou elle répond vite|répond vite|messages", 22], ["Regards|regarde", 19], ["Il ou elle rit à nos blagues|rit", 12], ["Il ou elle like tout|like|likes", 9], ["Il ou elle propose de sortir|propose", 6]] },
    { q: "Un surnom qu'on donne à son ou sa chéri(e)", r: [["Bébé|bb", 34], ["Mon cœur|coeur", 22], ["Mon amour|amour", 17], ["Chéri|chérie", 11], ["Ma puce|puce", 6], ["Mon chat|chat", 5]] },
    { q: "Une chose qu'on fait après une rupture", r: [["Pleurer", 28], ["Manger de la glace|manger|glace", 17], ["Sortir avec les potes|sortir|soirée", 15], ["Supprimer les photos|photos|bloquer", 14], ["Écouter des chansons tristes|musique|chansons", 9], ["Changer de coupe|coiffeur|cheveux", 6], ["Faire du sport|sport", 5]] },
    { q: "Une appli de rencontre", r: [["Tinder", 52], ["Bumble", 13], ["Hinge", 11], ["Meetic", 9], ["Happn", 6], ["Fruitz", 4]] },

    // ---------- Musique, écrans ----------
    { q: "Un rappeur français que tout le monde connaît", r: [["Booba", 24], ["Jul", 20], ["Ninho", 16], ["PNL", 11], ["Nekfeu", 9], ["SCH", 6], ["Damso", 6]] },
    { q: "Une chanteuse que tout le monde connaît", r: [["Beyoncé", 29], ["Rihanna", 23], ["Aya Nakamura|Aya", 15], ["Céline Dion", 11], ["Taylor Swift", 8], ["Shakira", 6], ["Adele", 4]] },
    { q: "Une chanson qu'on entend à tous les mariages", r: [["Les Lacs du Connemara|Connemara", 26], ["Dancing Queen", 15], ["Djadja", 13], ["I Will Survive", 12], ["Alexandrie Alexandra|Alexandrie", 11], ["Le Madison|Madison", 8], ["Bella", 6]] },
    { q: "Une série que tout le monde a regardée", r: [["La Casa de Papel|casa de papel", 26], ["Game of Thrones|GOT", 19], ["Stranger Things", 15], ["Prison Break", 13], ["Squid Game", 10], ["Friends", 9], ["Breaking Bad", 5]] },
    { q: "Une appli qu'on ouvre tous les jours", r: [["WhatsApp", 27], ["Instagram|insta", 23], ["TikTok", 18], ["Snapchat|snap", 13], ["YouTube", 9], ["Messages|SMS", 5]] },
    { q: "Un film de Disney", r: [["Le Roi lion|Roi lion", 31], ["La Reine des neiges|Reine des neiges|frozen", 21], ["Aladdin", 13], ["Blanche-Neige", 10], ["La Belle et la Bête|Belle et la Bête", 9], ["La Petite Sirène|Petite Sirène", 7], ["Toy Story", 5]] },
    { q: "Un dessin animé qu'on regardait petit", r: [["Dragon Ball|DBZ", 24], ["Pokémon", 21], ["Bob l'éponge|bob", 14], ["Les Simpson|simpson", 11], ["Totally Spies", 9], ["Oui-Oui", 7], ["Tom et Jerry", 6]] },
    { q: "Un jeu vidéo connu de tous", r: [["Mario|Super Mario|Mario Kart", 26], ["FIFA|FC", 20], ["GTA", 17], ["Fortnite", 13], ["Call of Duty|COD", 10], ["Minecraft", 8], ["Pokémon", 5]] },
    { q: "Un artiste qu'on écoute en soirée", r: [["Aya Nakamura|Aya", 22], ["Jul", 17], ["Burna Boy", 13], ["Drake", 12], ["Gims", 10], ["Tiakola", 8], ["Beyoncé", 6]] },
    { q: "Une émission de télé-réalité", r: [["Les Marseillais|marseillais", 32], ["Koh-Lanta", 18], ["Secret Story", 13], ["Les Anges|anges", 11], ["Loft Story|loft", 8], ["La Villa des cœurs brisés|villa", 7], ["Star Academy", 6]] },

    // ---------- Sport ----------
    { q: "Un footballeur que tout le monde connaît", r: [["Messi", 30], ["Cristiano Ronaldo|Ronaldo|CR7", 27], ["Mbappé", 22], ["Zidane", 9], ["Neymar", 6], ["Benzema", 4]] },
    { q: "Un sport qu'on regarde à la télé", r: [["Foot|football", 52], ["Tennis", 12], ["Rugby", 10], ["Formule 1|F1", 8], ["Basket|NBA", 7], ["Boxe|MMA", 5], ["Handball|hand", 4]] },
    { q: "Un sport qu'on fait pour perdre du poids", r: [["Course à pied|courir|running|footing", 34], ["Natation|nager", 17], ["Musculation|muscu|salle", 15], ["Vélo|spinning", 12], ["Danse|zumba", 9], ["Corde à sauter|corde", 5]] },
    { q: "Un basketteur que tout le monde connaît", r: [["Michael Jordan|Jordan", 35], ["LeBron James|LeBron", 25], ["Kobe Bryant|Kobe", 17], ["Stephen Curry|Curry", 9], ["Shaquille O'Neal|Shaq", 6], ["Wembanyama|Wemby", 5]] },
    { q: "Une chose qu'on crie dans un stade", r: [["But|goal", 37], ["Allez|allez les bleus", 21], ["Arbitre|l'arbitre", 15], ["Le nom du joueur|nom", 9], ["Hors-jeu", 7], ["Penalty", 6]] },

    // ---------- Soirées ----------
    { q: "Une chose qu'on fait en soirée", r: [["Danser", 38], ["Boire|boire un verre", 21], ["Manger", 13], ["Parler|discuter", 11], ["Prendre des photos|photos|stories", 8], ["Chanter|karaoké", 5]] },
    { q: "Une chose qu'on apporte quand on est invité", r: [["Une bouteille|bouteille|vin|champagne", 36], ["Un dessert|dessert|gâteau", 23], ["Des fleurs|fleurs", 14], ["Des chips|apéro|chips", 10], ["Des boissons|soft|jus", 9], ["Rien|soi-même", 4]] },
    { q: "Un jeu qu'on fait en soirée", r: [["Action ou vérité|action vérité", 27], ["Loup-garou", 19], ["Uno", 15], ["Jeu à boire|beer pong", 12], ["Blind test", 10], ["Time's Up", 8], ["Black's Up", 5]] },
    { q: "Une chose qu'on regrette le lendemain d'une soirée", r: [["Avoir trop bu|trop bu|alcool", 34], ["Les messages envoyés|messages|texto", 22], ["Les photos|photos|vidéos", 14], ["Avoir trop dépensé|dépensé|argent", 10], ["S'être couché tard|couché tard|fatigue", 9], ["Avoir trop mangé|kebab|manger", 6]] },
    { q: "Une chose qu'on dit quand on veut partir d'une soirée", r: [["Je suis fatigué|fatigué", 31], ["Je travaille demain|travail demain|boulot", 26], ["On y va|on bouge", 15], ["J'ai un Uber|uber|taxi", 10], ["Je me lève tôt|tôt", 8], ["Mon chat|mon chien|chien|chat", 4]] },
    { q: "Un cocktail connu", r: [["Mojito", 38], ["Piña colada|pina colada", 16], ["Spritz", 13], ["Sex on the beach", 10], ["Caïpirinha|caipi", 8], ["Margarita", 7], ["Ti-punch|punch", 5]] },

    // ---------- Travail, école, argent ----------
    { q: "Une matière qu'on détestait à l'école", r: [["Maths|mathématiques", 39], ["Histoire-géo|histoire|géographie", 17], ["Physique-chimie|physique|chimie", 14], ["Anglais|langues", 11], ["Philosophie|philo", 8], ["Sport|EPS", 6]] },
    { q: "Une chose qu'on trouve dans une trousse", r: [["Stylo|stylos|bic", 37], ["Crayon|crayon à papier", 18], ["Gomme", 14], ["Règle", 10], ["Effaceur|blanco|correcteur", 9], ["Ciseaux", 5], ["Surligneur|stabilo", 4]] },
    { q: "Une chose qu'on achète avec sa première paie", r: [["Des vêtements|fringues|vêtements", 26], ["Un téléphone|téléphone|iPhone", 19], ["Des baskets|sneakers|chaussures", 17], ["Un cadeau pour sa mère|cadeau|maman|parents", 12], ["Un resto|restaurant|bouffe", 9], ["Une console|PS5|jeu vidéo", 8], ["Rien, on épargne|épargne", 5]] },
    { q: "Un métier qui fait rêver les enfants", r: [["Footballeur|foot", 27], ["Pompier", 19], ["Policier|police", 14], ["Médecin|docteur", 12], ["Youtubeur|influenceur", 10], ["Astronaute", 7], ["Vétérinaire", 6]] },
    { q: "Une chose qu'on fait au travail quand on s'ennuie", r: [["Regarder son téléphone|téléphone|portable", 37], ["Pause café|café", 19], ["Parler avec les collègues|discuter|collègues", 14], ["Aller aux toilettes|toilettes", 10], ["Regarder l'heure|heure", 9], ["Surfer sur internet|internet|réseaux", 6]] },
    { q: "Un métier qui gagne beaucoup d'argent", r: [["Footballeur|foot", 31], ["Médecin|chirurgien", 20], ["Avocat", 15], ["Trader|banquier", 12], ["Chef d'entreprise|patron|PDG", 9], ["Influenceur|youtubeur", 7], ["Pilote", 4]] },

    // ---------- Voyages, monde ----------
    { q: "Un pays où on rêve de partir en vacances", r: [["Japon", 21], ["États-Unis|USA|Amérique", 18], ["Thaïlande", 14], ["Maldives", 12], ["Bali|Indonésie", 11], ["Dubaï|Émirats", 9], ["Grèce", 6]] },
    { q: "Une ville où on fait la fête", r: [["Ibiza", 31], ["Paris", 17], ["Las Vegas|Vegas", 15], ["Miami", 11], ["Barcelone", 9], ["Dubaï", 7], ["Marrakech", 5]] },
    { q: "Une chose qu'on met dans sa valise", r: [["Vêtements|habits", 37], ["Brosse à dents|trousse de toilette", 17], ["Chargeur", 13], ["Maillot de bain|maillot", 11], ["Chaussures", 9], ["Médicaments", 5], ["Parfum", 4]] },
    { q: "Un monument célèbre dans le monde", r: [["Tour Eiffel", 37], ["Statue de la Liberté", 18], ["Pyramides|pyramides d'Égypte", 15], ["Colisée", 10], ["Big Ben", 8], ["Taj Mahal", 6], ["Muraille de Chine", 5]] },
    { q: "Une chose qu'on ramène de vacances", r: [["Souvenirs|magnet|porte-clés", 28], ["Bronzage|bronzé", 19], ["Photos", 17], ["Nourriture|spécialités|bouffe", 13], ["Vêtements|t-shirt", 8], ["Coups de soleil|coup de soleil", 7]] },
    { q: "Une chose qu'on fait à la plage", r: [["Se baigner|nager|baignade", 35], ["Bronzer", 27], ["Lire", 9], ["Volley|beach volley|foot", 9], ["Château de sable|sable", 8], ["Dormir|sieste", 6]] },

    // ---------- Famille ----------
    { q: "Une phrase que disent toutes les mamans", r: [["Range ta chambre|range", 26], ["Tu as mangé ?|t'as mangé|mange", 19], ["Mets ton manteau|manteau|couvre-toi", 14], ["Je ne suis pas ta bonne|bonne", 12], ["Demande à ton père|ton père", 10], ["Quand tu seras grand|grand", 7], ["Tu crois que l'argent pousse sur les arbres|argent", 5]] },
    { q: "Une chose qui énerve chez les petits frères et sœurs", r: [["Ils copient tout|copier|copie", 24], ["Ils balancent|balancer|cafter", 22], ["Ils prennent nos affaires|affaires|vêtements", 19], ["Ils crient|bruit|crier", 12], ["Ils sont chouchous|chouchou", 10], ["Ils squattent la télé|télé|console", 6]] },
    { q: "Une chose qu'on fait chez sa grand-mère", r: [["Manger", 47], ["Regarder la télé|télé", 15], ["Dormir|sieste", 10], ["Jouer aux cartes|cartes|jeux de société", 9], ["Écouter ses histoires|discuter|parler", 9], ["Faire des gâteaux|cuisiner", 5]] },
    { q: "Une raison de se disputer en famille", r: [["L'héritage|héritage|argent", 22], ["La politique|politique", 18], ["Le ménage|ménage", 16], ["La télécommande|télé", 12], ["Les retards|retard", 9], ["Les repas de famille|repas", 8], ["La place dans la voiture|voiture", 5]] },

    // ---------- Style ----------
    { q: "Une marque de baskets", r: [["Nike", 44], ["Adidas", 25], ["Jordan", 10], ["New Balance", 8], ["Puma", 6], ["Converse", 4]] },
    { q: "Une coiffure à la mode", r: [["Dégradé|fade", 26], ["Tresses|box braids", 22], ["Locks|dreads", 16], ["Afro", 12], ["Chignon", 9], ["Twists|vanilles", 6]] },
    { q: "Une marque de luxe", r: [["Gucci", 27], ["Louis Vuitton|LV", 25], ["Chanel", 16], ["Dior", 12], ["Prada", 7], ["Balenciaga", 6], ["Hermès", 4]] },
    { q: "Un accessoire qu'on ne quitte jamais", r: [["Téléphone|portable", 37], ["Montre", 18], ["Lunettes|lunettes de soleil", 14], ["Bague|bijou|collier|bracelet", 13], ["Écouteurs|airpods", 9], ["Casquette", 5]] },

    // ---------- Délires ----------
    { q: "Une chose qu'on ferait si on gagnait au loto", r: [["Acheter une maison|maison", 31], ["Voyager|tour du monde|voyage", 21], ["Aider sa famille|famille|parents", 17], ["Arrêter de travailler|démissionner", 12], ["Acheter une voiture|voiture", 10], ["Faire la fête|fête", 5]] },
    { q: "Un super-pouvoir qu'on rêverait d'avoir", r: [["Voler", 29], ["Se téléporter|téléportation", 22], ["Être invisible|invisibilité", 17], ["Lire dans les pensées|pensées", 13], ["Arrêter le temps|temps", 10], ["Super force|force", 5]] },
    { q: "Une chose qu'on emporte sur une île déserte", r: [["Couteau", 22], ["Briquet|allumettes|feu", 20], ["Téléphone|portable", 15], ["Eau|bouteille d'eau", 12], ["Nourriture|bouffe", 10], ["Livre", 7], ["Sa copine|son copain|mon copain|ma copine|chéri", 5]] },
    { q: "Un animal qui fait peur", r: [["Araignée", 34], ["Serpent", 26], ["Requin", 13], ["Lion", 8], ["Crocodile", 7], ["Rat|souris", 6], ["Guêpe|frelon", 4]] },
    { q: "Une chose qu'on fait quand on est seul à la maison", r: [["Dormir", 22], ["Regarder une série|série|netflix", 21], ["Danser|chanter", 17], ["Manger|grignoter", 14], ["Rien|chiller", 10], ["Se balader en sous-vêtements|sous-vêtements|nu", 7], ["Jouer aux jeux vidéo|jeux vidéo", 6]] },
    { q: "Une chose qu'on ne prête jamais", r: [["Brosse à dents", 34], ["Téléphone|portable", 18], ["Argent|thune", 14], ["Voiture", 11], ["Sous-vêtements|culotte|caleçon", 10], ["Son copain|sa copine|chéri", 6]] },
    { q: "Un animal qu'on aimerait avoir chez soi", r: [["Chien", 41], ["Chat", 30], ["Lapin", 8], ["Perroquet|oiseau", 6], ["Tortue", 5], ["Cheval", 4]] },
    { q: "Une chose qui fait peur la nuit", r: [["Le noir|noir", 31], ["Un bruit|bruits", 25], ["Les voleurs|cambrioleur|voleur", 14], ["Les fantômes|fantôme", 12], ["Les monstres sous le lit|monstre", 8], ["Les araignées|araignée", 5]] },
    { q: "Une chose qu'on fait dans les embouteillages", r: [["Écouter de la musique|musique|radio", 33], ["Klaxonner|klaxon", 19], ["Râler|s'énerver|insulter", 17], ["Regarder son téléphone|téléphone", 13], ["Chanter", 8], ["Manger|grignoter", 5]] },
    { q: "Une excuse pour ne pas aller au sport", r: [["Pas le temps|temps", 30], ["Fatigué|fatigue", 26], ["Mal quelque part|mal|blessure", 14], ["Il pleut|pluie|météo", 11], ["Demain|je commence lundi|lundi", 10], ["Pas d'affaires|affaires", 4]] },
    { q: "Une chose qu'on trouve sous un lit", r: [["Poussière|moutons", 36], ["Chaussettes|chaussette", 22], ["Chaussures", 12], ["Valise|cartons|boîte", 10], ["Monstre", 8], ["Jouets", 6]] },
    { q: "Un métier où on porte un uniforme", r: [["Policier|police", 32], ["Pompier", 21], ["Militaire|soldat", 14], ["Infirmier|infirmière|médecin", 11], ["Pilote|hôtesse de l'air", 9], ["Cuisinier|chef", 6]] },
    { q: "Une chose qu'on fait quand on a gagné un match", r: [["Faire la fête|fête|célébrer", 33], ["Crier|hurler", 22], ["Danser", 15], ["Chambrer|se moquer|chambrer l'adversaire", 12], ["Poster sur les réseaux|story|poster", 8], ["Boire|boire un verre", 6]] },
    { q: "Un objet qu'on trouve dans une salle de bain", r: [["Brosse à dents", 26], ["Savon|gel douche", 20], ["Serviette", 15], ["Shampoing", 13], ["Miroir", 10], ["Dentifrice", 8], ["Sèche-cheveux", 5]] },
    { q: "Un moyen de transport pour aller au travail", r: [["Voiture", 41], ["Métro", 18], ["Bus", 13], ["Vélo", 10], ["Train|RER", 9], ["À pied|marcher", 6]] },
    { q: "Une chose qu'on fait sur son téléphone aux toilettes", r: [["Scroller|réseaux|tiktok|insta", 39], ["Répondre aux messages|messages", 20], ["Jouer|jeux", 15], ["Regarder des vidéos|vidéos|youtube", 13], ["Lire les infos|infos|actualité", 6], ["Faire ses courses|acheter|shopping", 4]] }
]
