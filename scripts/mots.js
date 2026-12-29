// =========================================================
// BLACK'S UP! — les mots
//
// Les mots sont rangés par catégories : ça permettra plus tard
// de choisir des thèmes avant une partie.
// Pour ajouter un mot : l'écrire entre guillemets, suivi d'une virgule,
// dans la bonne catégorie. Les doublons sont retirés automatiquement.
// =========================================================

const CATEGORIES = {

    "rap-us": {
        nom: "Rap US",
        mots: [
            "Tupac", "The Notorious B.I.G.", "Jay-Z", "Nas", "Snoop Dogg", "Dr. Dre", "Eminem", "50 Cent",
            "Kanye West", "Lil Wayne", "Drake", "Kendrick Lamar", "J. Cole", "Travis Scott", "Nicki Minaj",
            "Cardi B", "Megan Thee Stallion", "Missy Elliott", "Lauryn Hill", "Ice Cube", "Eazy-E", "N.W.A",
            "Wu-Tang Clan", "Busta Rhymes", "DMX", "Ludacris", "Lil Jon", "Pharrell Williams", "Future",
            "Lil Baby", "Post Malone", "A$AP Rocky", "Tyler, the Creator", "Childish Gambino", "Kid Cudi",
            "Pop Smoke", "Juice WRLD", "Lil Uzi Vert", "Playboi Carti", "21 Savage", "Metro Boomin",
            "Doja Cat", "Lil Nas X", "Ice Spice", "GloRilla", "Jack Harlow", "Mac Miller", "Wiz Khalifa",
            "Rick Ross", "Meek Mill", "Gucci Mane", "Migos", "Lil Yachty", "Tyga", "Nelly", "OutKast",
            "Run-DMC", "Public Enemy", "Flavor Flav", "Queen Latifah", "Lil' Kim", "Coolio", "MC Hammer",
            "Vanilla Ice", "Soulja Boy", "Akon", "T-Pain", "Lil Durk", "Young Thug", "Big Sean", "Logic",
            "Gangsta's Paradise", "In Da Club", "Lose Yourself", "Hotline Bling", "Sicko Mode",
            "Old Town Road", "WAP", "Not Like Us", "HUMBLE.", "Gold Digger", "Still D.R.E.",
            "California Love", "Empire State of Mind", "Hey Ya!", "Drop It Like It's Hot", "Without Me",
            "God's Plan", "Mockingbird", "Stan", "Rap God",
            "Freestyle", "Beef", "Diss track", "Mixtape", "Featuring", "Auto-Tune", "Beatbox",
            "Grillz", "Chaîne en or", "Disque de platine", "Côte Est contre Côte Ouest", "Death Row Records",
            "Def Jam", "Battle de rap", "8 Mile", "Straight Outta Compton", "Bling-bling", "Drill",
            "Trap", "Gangsta rap", "Le Grammy du meilleur album rap",
            "Kodak Black", "NBA YoungBoy", "Roddy Ricch", "DaBaby", "Polo G", "Gunna", "Offset", "Quavo", "Pusha T", "Mos Def", "Common", "A Tribe Called Quest", "De La Soul", "The Fugees", "Wyclef Jean", "LL Cool J", "Salt-N-Pepa", "Grandmaster Flash", "Sugarhill Gang", "Rapper's Delight", "Ja Rule", "Fat Joe", "Mobb Deep", "Method Man", "Redman", "Ghostface Killah", "Ol' Dirty Bastard", "RZA", "Xzibit", "The Game", "Bow Wow", "Swizz Beatz", "Timbaland", "Nipsey Hussle", "XXXTentacion", "Lil Peep", "Chief Keef", "Lil Kim", "Eve", "Trina", "Latto", "Sexyy Red", "Doechii", "Central Cee", "Skepta", "Stormzy", "Dave", "Bodak Yellow", "Rockstar", "Lucid Dreams", "Mo Bamba", "Super Bass", "Anaconda", "Starships", "Thrift Shop", "Bad and Boujee", "Panda", "Ms. Jackson", "Juicy", "Big Poppa", "Hypnotize", "C.R.E.A.M.", "The Real Slim Shady", "Love the Way You Lie", "Forgot About Dre", "The Next Episode", "Candy Shop", "21 Questions", "Lollipop", "A Milli", "Stronger", "Power", "Alright", "DNA.", "Money Trees", "No Role Modelz", "Middle Child", "Started from the Bottom", "Nice for What", "Goosebumps", "FE!N", "Rich Flex", "Hot in Herre", "Dilemma", "Low", "Mask Off", "XO Tour Llif3", "Cypher", "Ad-libs", "Flow", "Punchline", "Ghostwriter", "Hip-hop", "Breakdance", "Graffiti", "Boombox", "Platine vinyle", "Scratch", "DJ", "MC", "Cassette audio", "Durag", "Bandana", "Baggy", "Timberland", "Chaîne cubaine", "Clip de rap", "Verzuz", "Kendrick contre Drake", "Le Pulitzer de Kendrick Lamar", "Yeezy", "Studio d'enregistrement", "Micro", "Instru", "Beatmaker", "Producteur", "Label", "Disque d'or", "Concert à guichets fermés", "Tournée mondiale", "Rappeur masqué"
        ]
    },

    "rnb-pop": {
        nom: "R&B, pop & soul",
        mots: [
            "Beyoncé", "Rihanna", "Usher", "Chris Brown", "Alicia Keys", "Mariah Carey", "Whitney Houston",
            "Michael Jackson", "Janet Jackson", "Prince", "Stevie Wonder", "Marvin Gaye", "Aretha Franklin",
            "James Brown", "Ray Charles", "Tina Turner", "Destiny's Child", "TLC", "Aaliyah", "Brandy",
            "Ciara", "Ne-Yo", "John Legend", "Bruno Mars", "The Weeknd", "Frank Ocean", "SZA", "Lizzo",
            "Erykah Badu", "Sade", "Boyz II Men", "Jennifer Hudson", "Tems", "Kehlani",
            "Taylor Swift", "Ariana Grande", "Billie Eilish", "Dua Lipa", "Lady Gaga", "Justin Bieber",
            "Justin Timberlake", "Britney Spears", "Christina Aguilera", "Madonna", "Katy Perry", "Adele",
            "Ed Sheeran", "Harry Styles", "One Direction", "Sabrina Carpenter", "Olivia Rodrigo",
            "Miley Cyrus", "Selena Gomez", "Shakira", "Jennifer Lopez", "Bad Bunny", "Rosalía", "BTS",
            "BLACKPINK", "Coldplay", "Queen", "The Beatles", "Elvis Presley", "Bob Marley",
            "Freddie Mercury", "Daft Punk", "David Guetta", "Calvin Harris", "Avicii", "Celine Dion",
            "Thriller", "Billie Jean", "Crazy in Love", "Single Ladies", "Halo", "Umbrella", "Diamonds",
            "Despacito", "Macarena", "Gangnam Style", "Blinding Lights", "Shape of You",
            "Bohemian Rhapsody", "Toxic", "Baby de Justin Bieber", "Bad Guy", "Hello d'Adele", "Happy",
            "Uptown Funk", "We Are the World", "I Will Always Love You", "Respect", "APT.", "Espresso",
            "Let It Go", "Waka Waka", "Get Lucky", "Titanium",
            "Eras Tour", "Coachella", "Beychella", "Grammy Awards", "BET Awards", "MTV Video Music Awards",
            "Halftime show du Super Bowl", "Fenty Beauty", "Karaoké", "Boys band", "Comédie musicale",
            "Gospel", "Chorale",
            "Luther Vandross", "Lionel Richie", "Diana Ross", "The Supremes", "The Jackson 5", "Earth, Wind & Fire", "Barry White", "Nina Simone", "Etta James", "Otis Redding", "Sam Cooke", "Al Green", "Donna Summer", "Gloria Gaynor", "I Will Survive", "Kool & the Gang", "Lenny Kravitz", "Seal", "Toni Braxton", "Monica", "Ashanti", "Keyshia Cole", "Mary J. Blige", "Jill Scott", "D'Angelo", "Maxwell", "Ginuwine", "Blackstreet", "No Diggity", "Craig David", "Jason Derulo", "Trey Songz", "Miguel", "Khalid", "H.E.R.", "Daniel Caesar", "Summer Walker", "Jhené Aiko", "Victoria Monét", "Tyla", "Coco Jones", "Ella Mai", "Normani", "Little Mix", "Spice Girls", "Backstreet Boys", "NSYNC", "Jonas Brothers", "Shawn Mendes", "Camila Cabello", "Charli XCX", "Chappell Roan", "Lana Del Rey", "Sia", "Pink", "Avril Lavigne", "Nelly Furtado", "Black Eyed Peas", "Gwen Stefani", "Maroon 5", "Imagine Dragons", "Linkin Park", "Nirvana", "Michael Bublé", "Frank Sinatra", "Louis Armstrong", "What a Wonderful World", "ABBA", "Amy Winehouse", "Rehab", "Back to Black", "Rolling in the Deep", "Someone Like You", "Bad Romance", "Poker Face", "Levitating", "Flowers", "Anti-Hero", "Shake It Off", "Love Story", "Drivers License", "Watermelon Sugar", "As It Was", "Peaches", "Sorry", "Chandelier", "Roar", "Firework", "Hips Don't Lie", "Danza Kuduro", "Dynamite", "Smooth Criminal", "Beat It", "Black or White", "Man in the Mirror", "Superstition", "Isn't She Lovely", "Let's Stay Together", "Sexual Healing", "Ain't No Mountain High Enough", "My Girl", "Stand by Me", "I Got You (I Feel Good)", "Hit the Road Jack", "Proud Mary", "Survivor", "Say My Name", "No Scrubs", "Waterfalls", "Yeah!", "Burn", "Confessions", "Run the World", "Formation", "Drunk in Love", "Irreplaceable", "Rude Boy", "Work", "We Found Love", "Love on Top", "Leave the Door Open", "24K Magic", "Just the Way You Are", "Grenade", "Die With a Smile", "Starboy", "Kill Bill", "Water", "Freed from Desire", "September", "Le Moonwalk", "Slow langoureux", "Voix de tête", "Choriste", "Clip en noir et blanc", "Duo surprise", "Tube de l'été"
        ]
    },

    "musique-fr-afro": {
        nom: "Rap FR, afro & caribéen",
        mots: [
            "Booba", "Kaaris", "La Fouine", "Rohff", "IAM", "NTM", "JoeyStarr", "MC Solaar", "Diam's",
            "Sexion d'Assaut", "Gims", "Black M", "Soprano", "Jul", "PNL", "Ninho", "Niska", "Damso",
            "Nekfeu", "Orelsan", "SCH", "Gazo", "Tiakola", "Werenoi", "Aya Nakamura", "Dadju", "Tayc",
            "Naza", "MHD", "Lacrim", "Hamza", "Bigflo et Oli", "Vald", "Lomepal", "Stromae", "Angèle",
            "Indila", "Wejdene", "Sneazzy", "Alpha Wann", "Koba LaD", "Heuss l'Enfoiré", "Fally Ipupa",
            "Koffi Olomidé", "Magic System", "DJ Arafat", "Burna Boy", "Wizkid", "Davido", "Rema",
            "Calm Down", "Kassav'", "Shatta Wale", "Alpha Blondy", "Youssou N'Dour", "Manu Dibango",
            "Premier Gaou", "Djadja", "Pookie", "Tchikita", "Papaoutai", "Alors on danse",
            "Coupé-décalé", "Afrobeats", "Zouk", "Kompa", "Dancehall", "Reggaeton", "Ndombolo",
            "Mapouka", "Disque d'or", "Planète Rap", "Skyrock", "Les Victoires de la musique",
            "Fête de la musique", "Concert à Bercy", "Stade de France complet", "Feat surprise",
            "Booba", "Kaaris", "Rohff", "La Fouine", "Sexion d'Assaut", "Gims", "Black M", "Lefa", "PNL", "Nekfeu", "Orelsan", "Damso", "Hamza", "Niska", "MHD", "Dadju", "Tayc", "Aya Nakamura", "Ninho", "Jul", "SCH", "Naps", "Soolking", "Lacrim", "Kery James", "IAM", "Akhenaton", "NTM", "Joey Starr", "MC Solaar", "Diam's", "Sinik", "Sefyu", "Mafia K'1 Fry", "113", "Lino", "Oxmo Puccino", "Youssoupha", "Médine", "Sniper", "Alonzo", "Soprano", "Keblack", "Naza", "Franglish", "Vegedream", "Dosseh", "Alpha Wann", "Laylow", "Gazo", "Tiakola", "Werenoi", "Leto", "Koba LaD", "Zola", "Heuss l'Enfoiré", "Rim'K", "Wejdene", "Imen Es", "Lyna Mahyem", "Shay", "Angèle", "Stromae", "Lomepal", "Bigflo et Oli", "Vald", "Freeze Corleone", "Gradur", "Kalash", "Kalash Criminel", "Josman", "Fianso", "Fally Ipupa", "Koffi Olomidé", "Papa Wemba", "Magic System", "Premier Gaou", "DJ Arafat", "Davido", "Wizkid", "Burna Boy", "Rema", "Calm Down", "Tiwa Savage", "Ayra Starr", "Asake", "Fela Kuti", "Youssou N'Dour", "Angélique Kidjo", "Salif Keita", "Amadou et Mariam", "Oumou Sangaré", "Kassav'", "Zouk", "Kompa", "Dancehall", "Shatta", "Admiral T", "Krys", "Bouyon", "Sean Paul", "Shaggy", "Vybz Kartel", "Popcaan", "Damian Marley", "Afrobeats", "Coupé-décalé", "Ndombolo", "Rumba congolaise", "Raï", "Khaled", "Aïcha", "Cheb Mami", "Djadja", "Pookie", "Copines", "Bande organisée", "Jefe", "Tchikita", "Bella", "Sapés comme jamais", "Ma Benz", "DKR", "Mwaka Moon", "Tout va bien", "Petit génie", "Bolide allemand", "Alors on danse", "Papaoutai", "Formidable", "Balance ton quoi", "Dernière danse", "Le Mia", "Laisse pas traîner ton fils", "Caroline", "Rentre dans le cercle", "Planète Rap", "Skyrock", "Les Victoires de la musique", "Disque de diamant", "Showcase", "Clip tourné au bled", "Featuring surprise", "Album surprise"
        ]
    },

    "sport": {
        nom: "Sport",
        mots: [
            "LeBron James", "Kobe Bryant", "Michael Jordan", "Stephen Curry", "Shaquille O'Neal",
            "Kevin Durant", "Giannis Antetokounmpo", "Victor Wembanyama", "Tony Parker", "Magic Johnson",
            "Allen Iverson", "Dennis Rodman", "Dwyane Wade", "Kyrie Irving", "Luka Dončić",
            "Chicago Bulls", "Los Angeles Lakers", "Golden State Warriors", "NBA", "Dunk", "Panier à 3 points",
            "Lionel Messi", "Cristiano Ronaldo", "Kylian Mbappé", "Neymar", "Zinédine Zidane",
            "Thierry Henry", "Ronaldinho", "Pelé", "Diego Maradona", "Didier Drogba", "Samuel Eto'o",
            "Paul Pogba", "Karim Benzema", "Ousmane Dembélé", "Antoine Griezmann", "N'Golo Kanté",
            "Erling Haaland", "Mohamed Salah", "Sadio Mané", "Vinícius Júnior", "Lamine Yamal",
            "Jude Bellingham", "Zlatan Ibrahimović", "David Beckham", "Didier Deschamps",
            "PSG", "Real Madrid", "FC Barcelone", "Olympique de Marseille", "Manchester United", "Liverpool",
            "Ballon d'Or", "Coupe du monde", "Ligue des champions", "Coupe d'Afrique des nations",
            "Carton rouge", "Penalty", "Hors-jeu", "Retourné acrobatique", "La Ola", "Le Siuuu de Ronaldo",
            "Muhammad Ali", "Mike Tyson", "Floyd Mayweather", "Francis Ngannou", "Conor McGregor", "UFC",
            "Serena Williams", "Venus Williams", "Roger Federer", "Rafael Nadal", "Novak Djokovic",
            "Roland-Garros", "Wimbledon", "Usain Bolt", "Simone Biles", "Michael Phelps", "Teddy Riner",
            "Léon Marchand", "Lewis Hamilton", "Formule 1", "Tom Brady", "Super Bowl", "Touchdown",
            "The Rock", "John Cena", "The Undertaker", "Catch", "Jeux olympiques", "Médaille d'or",
            "Marathon", "Tour de France", "Course de relais", "Saut à la perche", "Lancer de javelot",
            "Surf", "Skateboard", "Ski", "Patinage artistique", "Haltérophilie", "Musculation",
            "Arbitre", "Hooligan", "Supporter", "Mercato", "Vestiaire", "Prolongations",
            "Tirs au but", "Banc de touche", "Ramasseur de balles", "Échauffement", "Tacle glissé",
            "Zinédine Zidane", "Thierry Henry", "Kylian Mbappé", "Antoine Griezmann", "Ousmane Dembélé", "Paul Pogba", "N'Golo Kanté", "Didier Drogba", "Samuel Eto'o", "George Weah", "Sadio Mané", "Mohamed Salah", "Riyad Mahrez", "Achraf Hakimi", "Victor Osimhen", "Jay-Jay Okocha", "Ronaldinho", "Ronaldo", "Cristiano Ronaldo", "Lionel Messi", "Neymar", "Pelé", "Maradona", "Erling Haaland", "Jude Bellingham", "Vinícius Júnior", "Lamine Yamal", "Zlatan Ibrahimović", "Karim Benzema", "Franck Ribéry", "Lilian Thuram", "Claude Makélélé", "Didier Deschamps", "Mike Maignan", "Hugo Lloris", "Le coup de boule de Zidane", "Panenka", "Retourné acrobatique", "Petit pont", "Penalty", "Carton rouge", "Hors-jeu", "VAR", "Tirs au but", "Ballon d'or", "Ligue des champions", "Coupe du monde", "Coupe d'Afrique des nations", "PSG", "OM", "Real Madrid", "FC Barcelone", "Manchester United", "Liverpool", "Arsenal", "Chelsea", "Bayern Munich", "Juventus", "Le Clasico", "LeBron James", "Michael Jordan", "Kobe Bryant", "Stephen Curry", "Shaquille O'Neal", "Victor Wembanyama", "Tony Parker", "Magic Johnson", "Dunk", "Panier à trois points", "Harlem Globetrotters", "Serena Williams", "Venus Williams", "Roger Federer", "Rafael Nadal", "Novak Djokovic", "Yannick Noah", "Roland-Garros", "Wimbledon", "Usain Bolt", "Carl Lewis", "Marie-José Pérec", "Teddy Riner", "Léon Marchand", "Simone Biles", "Michael Phelps", "Mohamed Ali", "Mike Tyson", "Floyd Mayweather", "Francis Ngannou", "Conor McGregor", "UFC", "Lewis Hamilton", "Formule 1", "Tour de France", "Maillot jaune", "Tiger Woods", "Surf", "Skateboard", "Marathon", "Saut à la perche", "Flamme olympique", "Médaille d'or", "Podium", "Supporter", "La ola", "Vuvuzela", "Mercato", "Antoine Dupont", "Rugby", "Haka", "Super Bowl", "Touchdown", "Patrick Mahomes", "Tom Brady", "Pétanque", "Baby-foot", "Ping-pong", "Bowling", "Billard", "Fléchettes", "Musculation", "Yoga", "Crossfit", "Zumba", "Arbitre", "Sifflet", "Vestiaire", "Prolongations", "Remontada", "But contre son camp", "Gardien de but", "Banc de touche", "Hymne national", "Célébration de but", "Siuuu"
        ]
    },

    "cinema": {
        nom: "Cinéma",
        mots: [
            "Titanic", "Avatar", "Le Parrain", "Scarface", "Pulp Fiction", "Kill Bill", "Django Unchained",
            "Matrix", "Inception", "Interstellar", "Oppenheimer", "Barbie", "Black Panther", "Avengers",
            "Spider-Man", "The Dark Knight", "Joker", "Star Wars", "Jurassic Park", "Le Roi Lion",
            "La Reine des Neiges", "Toy Story", "Shrek", "Le Seigneur des Anneaux", "Harry Potter",
            "Pirates des Caraïbes", "Fast and Furious", "Mission impossible", "James Bond", "Rocky",
            "Creed", "Get Out", "Moonlight", "Boyz n the Hood", "Friday", "Un prince à New York",
            "Bad Boys", "Men in Black", "Rush Hour", "Forrest Gump", "Gladiator", "300", "Rambo",
            "Terminator", "Retour vers le futur", "E.T.", "Les Dents de la mer", "SOS Fantômes",
            "Le Loup de Wall Street", "Very Bad Trip", "Scary Movie", "Fight Club", "Space Jam",
            "Dune", "Top Gun", "John Wick", "Hunger Games", "Twilight", "Deadpool", "Wicked",
            "Parasite", "Intouchables", "La Haine", "Les Visiteurs", "Bienvenue chez les Ch'tis", "Taxi",
            "Astérix et Obélix : Mission Cléopâtre", "Le Dîner de cons", "OSS 117", "Le Fabuleux Destin d'Amélie Poulain",
            "Les Bronzés font du ski", "Encanto", "Vaiana", "Coco", "Ratatouille", "Le Monde de Nemo",
            "Les Indestructibles", "Les Minions", "Moi, moche et méchant", "Kung Fu Panda", "Madagascar",
            "L'Âge de glace", "Cars", "Là-haut", "Vice-Versa", "Aladdin", "La Petite Sirène",
            "Le Livre de la jungle", "Les Évadés", "Seven", "Scream", "Ça", "Saw", "Conjuring",
            "King Kong", "Godzilla", "Rasta Rockett", "Sister Act", "Bodyguard", "Ghost", "Dirty Dancing",
            "Grease", "Pretty Woman", "Mean Girls", "Le Diable s'habille en Prada", "Love Actually",
            "Maman, j'ai raté l'avion", "Le Grinch", "Mamma Mia!", "The Greatest Showman", "La La Land",
            "KPop Demon Hunters", "Sinners", "Spider-Man : New Generation", "Les Gardiens de la Galaxie",
            "Steven Spielberg", "Quentin Tarantino", "Christopher Nolan", "Martin Scorsese", "Spike Lee",
            "Ryan Coogler", "Jordan Peele", "Tyler Perry", "James Cameron", "George Lucas", "Tim Burton",
            "Luc Besson", "Hayao Miyazaki", "Stanley Kubrick", "Alfred Hitchcock",
            "Denzel Washington", "Will Smith", "Samuel L. Jackson", "Morgan Freeman", "Eddie Murphy",
            "Martin Lawrence", "Kevin Hart", "Chris Rock", "Dwayne Johnson", "Idris Elba", "Viola Davis",
            "Halle Berry", "Zendaya", "Michael B. Jordan", "Chadwick Boseman", "Lupita Nyong'o",
            "Jamie Foxx", "Taraji P. Henson", "Whoopi Goldberg", "Wesley Snipes", "Leonardo DiCaprio",
            "Brad Pitt", "Tom Cruise", "Tom Hanks", "Johnny Depp", "Margot Robbie", "Scarlett Johansson",
            "Robert Downey Jr.", "Keanu Reeves", "Jackie Chan", "Bruce Lee", "Jim Carrey",
            "Angelina Jolie", "Jennifer Lawrence", "Timothée Chalamet", "Tom Holland", "Ryan Gosling",
            "Ryan Reynolds", "Vin Diesel", "Jason Statham", "Sylvester Stallone", "Arnold Schwarzenegger",
            "Al Pacino", "Robert De Niro", "Meryl Streep", "Marilyn Monroe", "Charlie Chaplin",
            "Pedro Pascal", "Jenna Ortega", "Cillian Murphy", "Omar Sy", "Jamel Debbouze",
            "Jean Dujardin", "Marion Cotillard", "Kev Adams", "Louis de Funès",
            "Oscars", "Festival de Cannes", "Tapis rouge", "Bande-annonce", "Popcorn au cinéma",
            "Cascadeur", "Film d'horreur", "Comédie romantique", "Suite décevante", "Spoiler",
            "Black Panther", "Wakanda Forever", "Get Out", "Moonlight", "12 Years a Slave", "Django Unchained", "Malcolm X", "Boyz n the Hood", "Friday", "Bad Boys", "Men in Black", "Independence Day", "Hitch", "Rocky", "Creed", "Un prince à New York", "Le Flic de Beverly Hills", "Rush Hour", "Jackie Chan", "Bruce Lee", "Le Roi lion", "Aladdin", "La Reine des neiges", "Vaiana", "Encanto", "La Princesse et la Grenouille", "Soul", "Coco", "Toy Story", "Le Monde de Nemo", "Les Indestructibles", "Cars", "Shrek", "Madagascar", "L'Âge de glace", "Moi, moche et méchant", "Kung Fu Panda", "Spider-Man : New Generation", "Avengers : Endgame", "Thanos", "Iron Man", "Captain America", "Doctor Strange", "Les Gardiens de la Galaxie", "Groot", "Deadpool", "X-Men", "Le Joker", "Superman", "Aquaman", "Star Wars", "Luke Skywalker", "Le Seigneur des anneaux", "Voldemort", "Hermione", "Titanic", "Avatar", "Jurassic Park", "E.T.", "Retour vers le futur", "Indiana Jones", "Les Dents de la mer", "Terminator", "Matrix", "Fast and Furious", "Vin Diesel", "Dwayne Johnson", "Mission impossible", "Tom Cruise", "James Bond", "Pirates des Caraïbes", "Jack Sparrow", "Le Parrain", "Scarface", "Pulp Fiction", "Kill Bill", "Inception", "Interstellar", "Oppenheimer", "Barbie", "Gladiator", "Forrest Gump", "Le Silence des agneaux", "Shining", "Scream", "Saw", "Destination finale", "La Haine", "Intouchables", "Bienvenue chez les Ch'tis", "Les Visiteurs", "Le Dîner de cons", "Astérix : Mission Cléopâtre", "Taxi", "Le Fabuleux Destin d'Amélie Poulain", "Les Bronzés font du ski", "La Cité de la peur", "OSS 117", "Brice de Nice", "Les Tuche", "Qu'est-ce qu'on a fait au Bon Dieu ?", "Banlieusards", "Bande de filles", "Les Misérables", "Athena", "Tout simplement noir", "Omar Sy", "Jamel Debbouze", "Kev Adams", "Eric et Ramzy", "Will Smith", "Denzel Washington", "Morgan Freeman", "Samuel L. Jackson", "Eddie Murphy", "Kevin Hart", "Viola Davis", "Lupita Nyong'o", "Zendaya", "Idris Elba", "Chadwick Boseman", "Michael B. Jordan", "Halle Berry", "Jamie Foxx", "Leonardo DiCaprio", "Brad Pitt", "Angelina Jolie", "Johnny Depp", "Keanu Reeves", "Margot Robbie", "Ryan Gosling", "Timothée Chalamet", "Tom Holland", "Scarlett Johansson", "Les Oscars", "Festival de Cannes", "Tapis rouge", "Bande-annonce", "Spoiler", "Générique de fin", "Scène post-générique", "Cascadeur", "Clap de cinéma", "Film d'horreur", "Comédie romantique", "Remake", "Dune", "Wicked", "Mufasa", "Sinners", "Les Figures de l'ombre", "Le Prince d'Égypte", "Space Jam", "Sister Act", "Whoopi Goldberg", "Mulan", "Ratatouille", "Là-haut", "Vice-Versa", "Zootopie", "Les Minions"
        ]
    },

    "series-tele": {
        nom: "Séries & télé",
        mots: [
            "Le Prince de Bel-Air", "Friends", "Breaking Bad", "Game of Thrones", "House of the Dragon",
            "Stranger Things", "La Casa de Papel", "Squid Game", "Lupin", "Peaky Blinders", "Prison Break",
            "The Walking Dead", "Grey's Anatomy", "Desperate Housewives", "How I Met Your Mother",
            "The Office", "Les Simpson", "South Park", "Les Griffin", "Rick et Morty", "Bob l'éponge",
            "Ma famille d'abord", "Tout le monde déteste Chris", "Atlanta", "Power", "Empire",
            "Insecure", "Euphoria", "Snowfall", "The Boys", "Mercredi", "La Chronique des Bridgerton",
            "The Crown", "Sex Education", "Black Mirror", "Narcos", "The Last of Us", "Arcane",
            "The Witcher", "The Mandalorian", "Dexter", "Lost", "Gossip Girl", "Hannah Montana",
            "Phénomène Raven", "Dr House", "Les Experts", "Malcolm", "Scrubs", "Totally Spies",
            "Les Sopranos", "The Wire", "Suits", "Vikings", "Emily in Paris", "Shameless",
            "Kaamelott", "Plus belle la vie", "Caméra Café", "Validé", "Scènes de ménages",
            "Koh-Lanta", "Les Marseillais", "Fort Boyard", "Qui veut gagner des millions ?",
            "Star Academy", "The Voice", "Top Chef", "Pékin Express", "L'amour est dans le pré",
            "Les Kardashian", "Questions pour un champion", "Les Guignols de l'info", "Le Bigdil",
            "Télé-achat", "Le Juste Prix", "Un dîner presque parfait", "Mariés au premier regard",
            "Netflix and chill", "Binge-watching", "Cliffhanger", "Générique de fin", "Saison 2",
            "Télécommande", "Zapping", "Météo à la télé", "Journal de 20 heures",
            "Friends", "The Office", "Breaking Bad", "Game of Thrones", "Stranger Things", "La Casa de Papel", "Squid Game", "Lupin", "Mercredi", "The Crown", "La Chronique des Bridgerton", "Euphoria", "Insecure", "Atlanta", "Power", "Empire", "Scandal", "Murder", "Le Prince de Bel-Air", "Ma famille d'abord", "Tout le monde déteste Chris", "Kenan et Kel", "Phénomène Raven", "Martin", "Black-ish", "Abbott Elementary", "Snowfall", "The Wire", "Les Soprano", "Prison Break", "Lost", "Dexter", "Grey's Anatomy", "Dr House", "Urgences", "Les Experts", "NCIS", "Narcos", "Peaky Blinders", "The Walking Dead", "The Boys", "The Last of Us", "House of the Dragon", "The Witcher", "Black Mirror", "Sex Education", "Elite", "Emily in Paris", "Validé", "Kaamelott", "Plus belle la vie", "Dix pour cent", "Caméra Café", "Un gars, une fille", "Scènes de ménages", "Koh-Lanta", "Les Marseillais", "Les Anges de la téléréalité", "Loft Story", "Star Academy", "Secret Story", "Pékin Express", "Top Chef", "Le Meilleur Pâtissier", "Qui veut gagner des millions ?", "Questions pour un champion", "Fort Boyard", "Le Maillon faible", "Une famille en or", "N'oubliez pas les paroles", "La Roue de la fortune", "Burger Quiz", "The Voice", "Danse avec les stars", "Mask Singer", "Love Island", "L'amour est dans le pré", "Mariés au premier regard", "Les Simpson", "South Park", "Les Griffin", "Totally Spies", "Code Lyoko", "Téléfoot", "Le JT de 20 heures", "La météo", "Quotidien", "Touche pas à mon poste", "Cyril Hanouna", "Netflix", "Binge-watching", "Saison 2", "Épisode final", "Cliffhanger", "Générique de série", "Télécommande", "Zapper", "Les Feux de l'amour", "Le Bureau des légendes", "Arcane", "The Bear", "Gossip Girl", "Desperate Housewives", "Glee", "Hannah Montana", "Les Sorciers de Waverly Place", "iCarly", "Malcolm", "Smallville", "Buffy contre les vampires", "Charmed", "Les Frères Scott", "Vampire Diaries", "Riverdale", "13 Reasons Why", "MacGyver", "K 2000", "Alerte à Malibu", "Columbo", "Joséphine, ange gardien", "Camping Paradis", "Les Mystères de l'amour", "Hélène et les Garçons", "Pause pub", "Replay", "Téléréalité", "Émission culinaire", "Jeu télévisé", "Présentateur télé", "Public en plateau", "Rires enregistrés"
        ]
    },

    "manga": {
        nom: "Manga & anime",
        mots: [
            "Dragon Ball Z", "One Piece", "Naruto", "Bleach", "Death Note", "L'Attaque des Titans",
            "My Hero Academia", "Demon Slayer", "Jujutsu Kaisen", "Hunter x Hunter", "Fullmetal Alchemist",
            "One Punch Man", "Tokyo Ghoul", "Chainsaw Man", "Solo Leveling", "Blue Lock", "Olive et Tom",
            "Les Chevaliers du Zodiaque", "Sailor Moon", "Pokémon", "Yu-Gi-Oh!", "Digimon",
            "Spy x Family", "Haikyū!!", "Black Clover", "Fairy Tail", "Le Voyage de Chihiro",
            "Mon voisin Totoro", "Princesse Mononoké", "Akira", "Ken le Survivant", "City Hunter",
            "Captain Tsubasa", "Detective Conan", "Dragon Ball Super",
            "Goku", "Vegeta", "Kamehameha", "Super Saiyan", "Les Boules de cristal", "Freezer",
            "Luffy", "Zoro", "Fruit du Démon", "Naruto qui court", "Sasuke", "Kakashi", "Itachi",
            "Rasengan", "Sharingan", "Light Yagami", "Ryuk", "Tanjiro", "Gojo", "Saitama",
            "Pikachu", "Sacha", "Dracaufeu", "Mewtwo", "Ronflex", "Rondoudou", "Attrapez-les tous !",
            "Dresseur Pokémon", "Pokéball", "Otaku", "Cosplay", "Japan Expo", "Shonen",
            "One Piece", "Luffy", "Zoro", "Sanji", "Nami", "Naruto", "Sasuke", "Kakashi", "Itachi", "Sakura", "Dragon Ball Z", "Goku", "Vegeta", "Piccolo", "Freezer", "Cell", "Boo", "Super Saiyan", "Kamehameha", "L'Attaque des Titans", "Eren", "Livaï", "Mikasa", "Death Note", "Light Yagami", "Ryuk", "Demon Slayer", "Tanjiro", "Nezuko", "Jujutsu Kaisen", "Gojo", "Sukuna", "My Hero Academia", "All Might", "Hunter x Hunter", "Gon", "Kirua", "Bleach", "Ichigo", "Fullmetal Alchemist", "One Punch Man", "Saitama", "Chainsaw Man", "Spy x Family", "Tokyo Ghoul", "Fairy Tail", "Black Clover", "Haikyuu!!", "Blue Lock", "Olive et Tom", "Les Chevaliers du Zodiaque", "Sailor Moon", "Ken le Survivant", "Goldorak", "Albator", "Nicky Larson", "Yu-Gi-Oh!", "Beyblade", "Digimon", "Pokémon", "Pikachu", "Sacha", "La Team Rocket", "Mewtwo", "Ronflex", "Évoli", "Dracaufeu", "Rondoudou", "Miyazaki", "Le Voyage de Chihiro", "Mon voisin Totoro", "Princesse Mononoké", "Le Château ambulant", "Akira", "Solo Leveling", "Frieren", "Dandadan", "Berserk", "JoJo's Bizarre Adventure", "Vinland Saga", "Doraemon", "Hamtaro", "Ranma ½", "Inuyasha", "Cosplay", "Japan Expo", "Shōnen", "Otaku", "Crunchyroll", "Opening d'anime", "Kawaii", "Senpai", "Fruit du démon", "Sharingan", "Rasengan", "Bankai", "Gear 5", "Akatsuki", "Shenron", "Boules de cristal", "Capsule Corp", "Tortue Géniale", "Krilin", "Gohan", "Trunks", "Broly", "Kurama", "Jiraiya", "Orochimaru", "Madara", "Shanks", "Barbe Blanche", "Ace", "Chopper", "Usopp", "Robin", "Franky", "Brook", "Jinbe", "Le Grand Line", "Le One Piece (trésor)", "Mangaka", "Tome 1", "Chapitre de la semaine"
        ]
    },

    "univers-cultes": {
        nom: "Personnages & univers cultes",
        mots: [
            "Hermione Granger", "Ron Weasley", "Dumbledore", "Voldemort", "Rogue", "Dobby", "Hagrid",
            "Poudlard", "Quidditch", "Le Choixpeau", "Expelliarmus", "Avada Kedavra", "Vif d'or",
            "Baguette magique", "Cape d'invisibilité", "Le Quai 9 ¾", "Moldu",
            "Dark Vador", "Yoda", "Luke Skywalker", "Chewbacca", "Sabre laser", "Je suis ton père",
            "Stormtrooper", "Gandalf", "Gollum", "Frodon", "Mon précieux", "L'Anneau unique",
            "Iron Man", "Captain America", "Thor", "Hulk", "Black Widow", "Thanos", "Wolverine",
            "Le claquement de doigts de Thanos", "Wakanda Forever", "Batman", "Superman", "Wonder Woman",
            "Le Joker", "Harley Quinn", "Catwoman", "Aquaman", "Flash",
            "Jon Snow", "Daenerys Targaryen", "Tyrion Lannister", "Le Trône de fer", "Winter is coming",
            "Dragon", "Marcheur blanc",
            "Mickey Mouse", "Minnie", "Donald Duck", "Simba", "Timon et Pumbaa", "Hakuna Matata",
            "Elsa", "Olaf", "L'Âne de Shrek", "Le Chat potté", "Buzz l'Éclair", "Woody", "Stitch",
            "Le Génie d'Aladdin", "Cendrillon", "Blanche-Neige", "La Belle et la Bête", "Raiponce",
            "Mulan", "Pocahontas", "Tiana", "Peter Pan", "Clochette", "Pinocchio", "Dumbo", "Bambi",
            "Jack Sparrow", "Indiana Jones", "Rocky Balboa", "Tony Montana", "Hannibal Lecter",
            "Freddy Krueger", "Chucky", "Ghostface", "Pennywise", "Annabelle", "Jason Voorhees",
            "Dracula", "Frankenstein", "Momie", "Zombie", "Loup-garou", "Vampire",
            "Sherlock Holmes", "Tintin", "Milou", "Astérix", "Obélix", "Idéfix", "Lucky Luke",
            "Les Schtroumpfs", "Gargamel", "Garfield", "Snoopy", "Homer Simpson", "Bart Simpson",
            "Scooby-Doo", "Tom et Jerry", "Bugs Bunny", "Titi et Grosminet", "Bip Bip et Coyote",
            "Popeye", "Casper", "Barbie", "Ken", "Le Père Noël", "Le Lapin de Pâques", "La petite souris",
            "Mario", "Luigi", "Princesse Peach", "Bowser", "Yoshi", "Sonic", "Pac-Man", "Lara Croft",
            "Kratos", "Link", "Zelda", "Kirby", "Donkey Kong", "Steve de Minecraft", "Creeper",
            "GTA", "EA Sports FC", "Call of Duty", "Fortnite", "Minecraft", "Among Us", "Roblox",
            "League of Legends", "Mario Kart", "Tetris", "Candy Crush", "Pokémon GO", "Clash Royale",
            "Red Dead Redemption", "Street Fighter", "Mortal Kombat", "Tekken", "Just Dance",
            "Super Smash Bros.", "Assassin's Creed", "The Sims", "Animal Crossing",
            "PlayStation", "Xbox", "Nintendo Switch", "Game Boy", "Wii", "Manette", "Game Over",
            "Boss de fin", "Rage quit", "Cheat code",
            "Mario", "Luigi", "Princesse Peach", "Bowser", "Yoshi", "Donkey Kong", "Link", "Zelda", "Sonic", "Pac-Man", "Tetris", "Minecraft", "Creeper", "Fortnite", "Among Us", "GTA", "Call of Duty", "FIFA", "Kratos", "Lara Croft", "Master Chief", "Kirby", "Street Fighter", "Mortal Kombat", "Tekken", "Rayman", "Les Lapins crétins", "Crash Bandicoot", "Spyro", "Animal Crossing", "Les Sims", "Roblox", "League of Legends", "Clash Royale", "Candy Crush", "Angry Birds", "Flappy Bird", "Subway Surfers", "PlayStation", "Xbox", "Nintendo Switch", "Game Boy", "Manette", "Mickey", "Minnie", "Donald", "Dingo", "Pluto", "Stitch", "Simba", "Timon et Pumbaa", "Scar", "Elsa", "Olaf", "Buzz l'Éclair", "Woody", "Nemo", "Dory", "Bob l'éponge", "Patrick l'étoile de mer", "Bugs Bunny", "Titi et Grosminet", "Scooby-Doo", "Tom et Jerry", "Les Schtroumpfs", "Astérix", "Obélix", "Tintin", "Milou", "Lucky Luke", "Gaston Lagaffe", "Le Petit Prince", "Kirikou", "Barbapapa", "Oui-Oui", "T'choupi", "Peppa Pig", "Dora l'exploratrice", "Les Teletubbies", "Winnie l'ourson", "L'Âne de Shrek", "Le Chat Potté", "Gru", "Dark Vador", "Yoda", "Chewbacca", "R2-D2", "Spider-Man", "Batman", "Hulk", "Wolverine", "Tornade", "Harley Quinn", "Wonder Woman", "Harry Potter", "Dumbledore", "Hagrid", "Dobby", "Gandalf", "Frodon", "Gollum", "Sherlock Holmes", "Dracula", "Frankenstein", "La Momie", "Le Père Noël", "La Petite Souris", "Cendrillon", "Blanche-Neige", "Les Sept Nains", "La Belle au bois dormant", "Raiponce", "Ariel", "Pinocchio", "Peter Pan", "Fée Clochette", "Capitaine Crochet", "Alice au pays des merveilles", "Le Chapelier fou", "Robin des Bois", "Zorro", "Le Grinch", "Freddy Krueger", "Chucky", "Pennywise", "Ghostface", "Godzilla", "King Kong", "Hello Kitty", "Garfield", "Snoopy", "Les Razmoket", "Les Pierrafeu", "La Panthère rose", "Casimir", "Mister Bean", "Charlie Chaplin", "Les Bisounours", "Power Rangers", "Les Tortues Ninja", "Transformers", "Barbie", "Ken", "Lego", "Playmobil", "Rubik's Cube", "Tamagotchi", "Super Mario Kart", "Boss final", "Game over", "Point de sauvegarde", "Champignon de Mario", "Anneau de Sonic", "Épée de Link", "Sabre laser", "Baguette magique", "Cape d'invisibilité", "Choixpeau", "Anneau unique"
        ]
    },

    "internet": {
        nom: "Internet, réseaux & mèmes",
        mots: [
            "Instagram", "TikTok", "Snapchat", "YouTube", "Twitch", "X (Twitter)", "Facebook", "WhatsApp",
            "Netflix", "Spotify", "Tinder", "Uber", "Uber Eats", "Amazon", "ChatGPT", "Intelligence artificielle",
            "Google", "Wikipédia", "Siri", "Shazam", "Vinted", "Leboncoin", "Deliveroo", "Waze",
            "iPhone", "AirPods", "Selfie", "Story Instagram", "Live TikTok", "Influenceur", "Youtubeur",
            "Streamer", "Hashtag", "Like", "Emoji", "GIF", "Mème", "Filtre Snapchat", "Commentaire haineux",
            "Abonnés", "Certification bleue", "Placement de produit", "Code promo", "Vu à 3h du matin",
            "Message vocal", "Groupe WhatsApp de la famille", "Notification", "Mot de passe oublié",
            "Wi-Fi", "Batterie à 1 %", "Mode avion", "Captcha", "Bug", "Hacker", "Fake news", "Deepfake",
            "Rickroll", "Ice Bucket Challenge", "Mannequin Challenge", "Harlem Shake", "Le Dab",
            "Le Floss", "Le Griddy", "Skibidi Toilet", "Rizz", "Aura", "Delulu", "6-7", "Brainrot",
            "Sigma", "NPC", "Main character", "Red flag", "Green flag", "Situationship", "Crush", "Ratio",
            "Cringe", "Flex", "Drip", "Swag", "Bae", "GOAT", "FOMO", "POV", "Glow up", "Slay",
            "Ghosting", "Stan", "Clash en commentaire", "Thread", "Unboxing", "ASMR", "Tuto maquillage",
            "Vlog", "Haul", "Mukbang", "Prank", "Réaction en live", "Clickbait", "Algorithme",
            "Wesh", "Frérot", "Askip", "Avoir le seum", "Chiller", "Gênance", "Dinguerie",
            "C'est carré", "Masterclass", "En PLS", "Le sang de la veine", "Wallah", "Tiens tiens tiens",
            "MrBeast", "Squeezie", "Inoxtag", "IShowSpeed", "Kai Cenat", "Cyprien", "Norman",
            "Elon Musk", "Mark Zuckerberg", "Jeff Bezos", "Steve Jobs", "Bill Gates",
            "Kim Kardashian", "Kylie Jenner", "Nabilla", "Labubu", "Chocolat de Dubaï", "Bubble tea",
            "Crocs", "Trottinette électrique", "Bitcoin", "NFT", "Visio sur Zoom", "Télétravail",
            "TikTok", "Instagram", "Snapchat", "YouTube", "Twitch", "X (ex-Twitter)", "Facebook", "WhatsApp", "Discord", "BeReal", "LinkedIn", "Tinder", "Pinterest", "Reddit", "Wikipédia", "Google", "ChatGPT", "Influenceur", "Youtubeur", "Streamer", "Live Instagram", "Story", "Réel Instagram", "Filtre Snapchat", "Selfie", "Hashtag", "Like", "Abonnés", "Commentaire", "Retweet", "Trend TikTok", "Challenge", "Ice Bucket Challenge", "Mannequin Challenge", "Harlem Shake", "Rickroll", "Doge", "Grumpy Cat", "Nyan Cat", "Distracted boyfriend", "This is fine", "Bernie Sanders et ses moufles", "Ratio", "Bad buzz", "Fake news", "Deepfake", "Emoji", "GIF", "Mème", "Vocal WhatsApp", "Ghosting", "Crush", "DM", "Compte fake", "Hater", "Troll", "Putaclic", "Unboxing", "ASMR", "Vlog", "Mukbang", "Prank", "Vidéo réaction", "Podcast", "Squeezie", "Cyprien", "Norman", "Mister V", "Inoxtag", "Michou", "Amixem", "Tibo InShape", "Léna Situations", "Zerator", "Kameto", "Le Zevent", "GP Explorer", "MrBeast", "KSI", "Kai Cenat", "IShowSpeed", "Khaby Lame", "Charli D'Amelio", "Kim Kardashian", "Kylie Jenner", "Nabilla", "Allô quoi", "Mode avion", "Wi-Fi", "Batterie à 1 %", "Chargeur", "Mot de passe oublié", "Captcha", "Mise à jour", "Écran cassé", "AirPods", "Smartphone", "iPhone", "Emoji qui pleure de rire", "Labubu", "Fidget spinner", "Pokémon Go", "Wordle", "Netflix and chill", "Skibidi", "Rizz", "Sigma", "Aura", "NPC", "Main character", "Delulu", "Cringe", "Flop", "Slay", "POV", "Speedrun", "Streak Snapchat", "Snap Map", "Close friends", "Compte privé", "Bloquer quelqu'un", "Capture d'écran", "Photo de profil", "Bio Instagram", "Lien en bio", "Placement de produit", "Code promo", "Get ready with me", "Shadowban", "Algorithme", "Pour toi (TikTok)", "Duo TikTok", "Live qui part en clash", "Notifications", "Message vu", "Écrit en majuscules", "Double coche bleue"
        ]
    },

    "marques-mode": {
        nom: "Marques, mode & style",
        mots: [
            "Nike", "Air Jordan", "Air Force 1", "Adidas", "Yeezy", "Puma", "New Balance", "Supreme",
            "Off-White", "Gucci", "Louis Vuitton", "Balenciaga", "Versace", "Chanel", "Dior", "Prada",
            "Hermès", "Lacoste", "Ralph Lauren", "Tommy Hilfiger", "The North Face", "Moncler",
            "Canada Goose", "Timberland", "Converse", "Vans", "Rolex", "Cartier", "Skims", "Zara",
            "H&M", "Shein", "Sephora", "Virgil Abloh",
            "Tesla", "Lamborghini", "Ferrari", "Mercedes", "Range Rover", "Coca-Cola", "Pepsi",
            "McDonald's", "KFC", "Burger King", "Starbucks", "Red Bull", "Nutella", "Haribo", "IKEA",
            "Apple", "Samsung", "Lego", "Disney+",
            "Durag", "Grillz", "Bob", "Survêtement", "Casquette à l'envers", "Lunettes de soleil",
            "Doudoune", "Sac banane", "Tresses africaines", "Afro", "Dreadlocks", "Perruque",
            "Ongles en gel", "Tatouage", "Piercing", "Barbe bien taillée", "Dégradé chez le coiffeur",
            "Fashion Week", "Met Gala", "Défilé de mode", "Mannequin", "Talons aiguilles",
            "Costume trois pièces", "Robe de soirée", "Contrefaçon", "Soldes", "Cabine d'essayage",
            "Sneakers en édition limitée", "Faire la queue pour des sneakers",
            "Nike", "Adidas", "Puma", "Jordan", "Air Force 1", "Air Max", "Yeezy", "Gucci", "Louis Vuitton", "Chanel", "Dior", "Balenciaga", "Prada", "Versace", "Hermès", "Lacoste", "Ralph Lauren", "Tommy Hilfiger", "Supreme", "Off-White", "Moncler", "Canada Goose", "The North Face", "Stone Island", "Zara", "H&M", "Shein", "Primark", "Uniqlo", "Levi's", "Converse", "Vans", "Crocs", "Birkenstock", "Ugg", "Dr. Martens", "Rolex", "Cartier", "Casio", "Ray-Ban", "Coca-Cola", "Pepsi", "McDonald's", "KFC", "Burger King", "Starbucks", "Red Bull", "Haribo", "Kinder", "Tesla", "Ferrari", "Lamborghini", "Mercedes", "BMW", "Porsche", "Renault Clio", "Range Rover", "Fenty", "Skims", "Jacquemus", "Kenzo", "Balmain", "Olivier Rousteing", "Virgil Abloh", "Pharrell chez Louis Vuitton", "Fashion Week", "Met Gala", "Défilé de mode", "Mannequin", "Top model", "Naomi Campbell", "Tyra Banks", "Survêtement", "Jogging", "Doudoune", "Casquette", "Bob", "Bonnet", "Lunettes de soleil", "Sacoche", "Sac banane", "Sneakers", "Talons aiguilles", "Mocassins", "Claquettes-chaussettes", "Robe de soirée", "Costume", "Cravate", "Nœud papillon", "Tresses", "Box braids", "Locks", "Afro", "Perruque", "Lace wig", "Tissage", "Dégradé", "Coiffeur", "Barbier", "Ongles en gel", "Manucure", "Faux cils", "Rouge à lèvres", "Gloss", "Parfum", "Tatouage", "Piercing", "Créoles", "Montre de luxe", "Wax", "Boubou", "Pagne", "Kente", "Friperie", "Vinted", "Contrefaçon", "Soldes", "Black Friday", "Drop de sneakers", "Collab", "Logo", "Tendance", "Sac Birkin", "Monogramme", "Tote bag", "Mini-jupe", "Combinaison", "Kimono", "Pyjama", "Peignoir", "Chaussettes dépareillées", "Ensemble assorti", "Look du jour", "Dress code"
        ]
    },

    "moments": {
        nom: "Moments & événements cultes",
        mots: [
            "Covid-19", "Confinement", "Masque chirurgical", "Attestation de sortie",
            "Applaudissements de 20 heures", "Pénurie de papier toilette", "Gel hydroalcoolique",
            "Test PCR", "JO de Paris 2024", "La France championne du monde 2018",
            "La finale Argentine-France 2022", "Le coup de boule de Zidane", "La main de Dieu",
            "La gifle de Will Smith aux Oscars", "Kanye interrompt Taylor Swift",
            "Le clash Drake contre Kendrick", "Kendrick Lamar au Super Bowl", "Beyoncé à Coachella",
            "Le moonwalk de Michael Jackson", "Obama élu président", "Barbenheimer",
            "Allô, non mais allô quoi", "L'incendie de Notre-Dame", "Le mariage de Harry et Meghan",
            "Les Gilets jaunes", "Le Brexit", "Le bug de l'an 2000", "Premier pas sur la Lune",
            "La chute du mur de Berlin", "Le 11 septembre", "Le naufrage du Titanic",
            "Le Nouvel An", "Le compte à rebours du 31 décembre", "La Saint-Valentin", "Halloween",
            "Noël", "Le Ramadan", "L'Aïd", "Un anniversaire surprise", "Une demande en mariage",
            "Un mariage", "Une gender reveal party", "Un baby shower", "Une crémaillère",
            "Le bac", "Les vacances d'été", "La rentrée scolaire", "Le Black Friday",
            "La finale de la Coupe du monde", "L'élection présidentielle", "Le Super Bowl",
            "La cérémonie des Oscars", "Le carnaval de Rio", "La Fashion Week de Paris",
            "Une éclipse solaire", "Une panne d'électricité géante", "Une grève de la SNCF",
            "La main de Thierry Henry", "Kanye West interrompt Taylor Swift", "La gifle aux Oscars", "Le moonwalk de Michael Jackson", "Le Super Bowl de Rihanna", "L'élection d'Obama", "Le premier pas sur la Lune", "La chute du mur de Berlin", "Le bug de l'an 2000", "Le confinement", "Le Mondial 98", "Black-Blanc-Beur", "La finale de la Coupe du monde 2022", "Messi soulève la Coupe du monde", "Le record de Bolt", "La cérémonie d'ouverture des JO de Paris", "Aya Nakamura et la Garde républicaine", "Céline Dion sur la tour Eiffel", "L'incendie de Notre-Dame", "La réouverture de Notre-Dame", "Le Brexit", "Le mariage de Harry et Meghan", "Le discours « I have a dream »", "La libération de Nelson Mandela", "Le compte à rebours du Nouvel An", "Le lancer du bouquet", "Le premier baiser", "Le premier jour d'école", "Le bac", "Le permis de conduire", "Le premier salaire", "Le premier appartement", "La demande en mariage", "La lune de miel", "La pendaison de crémaillère", "L'enterrement de vie de garçon", "La baby shower", "La gender reveal", "L'anniversaire surprise", "Les 18 ans", "La remise des diplômes", "Les grandes vacances", "La rentrée", "Le réveillon de Noël", "Halloween", "La Saint-Valentin", "La fête des mères", "La fête de la musique", "Le 14 Juillet", "Le carnaval", "Le Ramadan", "L'Aïd", "Pâques", "Le Nouvel An chinois", "L'éclipse solaire", "La finale de Koh-Lanta", "Le concert de Jul au Vélodrome", "Beyoncé à Coachella", "L'album surprise de Beyoncé", "Le Verzuz Brandy contre Monica", "Le baptême", "La communion", "Le mariage à la mairie", "Le vin d'honneur", "La première danse des mariés", "Le discours du témoin", "Le gâteau qui tombe", "La photo de classe", "Le voyage scolaire", "La boum", "Le premier concert", "Le premier téléphone", "La première paie", "Le pot de départ", "Le départ en vacances", "Les bouchons du 15 août", "Le retour de vacances", "La victoire en finale", "La remontée fantastique"
        ]
    },

    "histoire": {
        nom: "Histoire & grandes figures",
        mots: [
            "Napoléon", "Jules César", "Cléopâtre", "Toutânkhamon", "Jeanne d'Arc", "Louis XIV",
            "Marie-Antoinette", "Charlemagne", "Martin Luther King", "Malcolm X", "Rosa Parks",
            "Nelson Mandela", "Barack Obama", "Michelle Obama", "Gandhi", "Che Guevara",
            "Abraham Lincoln", "John F. Kennedy", "Winston Churchill", "Charles de Gaulle",
            "Thomas Sankara", "Patrice Lumumba", "Mansa Moussa", "Shaka Zulu", "Hannibal",
            "Albert Einstein", "Isaac Newton", "Marie Curie", "Léonard de Vinci", "Christophe Colomb",
            "Neil Armstrong", "Elizabeth II", "Lady Diana", "Gengis Khan", "Attila", "Spartacus",
            "Robin des Bois", "Le roi Arthur", "Mère Teresa", "Simone Veil", "Joséphine Baker",
            "La Révolution française", "La prise de la Bastille", "La Première Guerre mondiale",
            "La Seconde Guerre mondiale", "Le Débarquement", "L'abolition de l'esclavage",
            "La fin de l'apartheid", "I Have a Dream", "La guerre froide", "La conquête spatiale",
            "La Préhistoire", "Les dinosaures", "L'homme de Cro-Magnon", "L'Égypte ancienne",
            "Les pharaons", "Les Vikings", "Les samouraïs", "Les chevaliers", "Les pirates",
            "Les gladiateurs", "Le Moyen Âge", "La Renaissance", "La ruée vers l'or", "Le Far West",
            "Les cow-boys", "La Prohibition", "Les années folles", "Mai 68", "Woodstock",
            "La découverte de l'Amérique", "L'invention de l'imprimerie", "L'invention de la roue",
            "La découverte du feu", "Le premier iPhone",
            "Martin Luther King", "Malcolm X", "Rosa Parks", "Nelson Mandela", "Barack Obama", "Michelle Obama", "Harriet Tubman", "Frederick Douglass", "Toussaint Louverture", "Thomas Sankara", "Patrice Lumumba", "Kwame Nkrumah", "Haïlé Sélassié", "Marcus Garvey", "Angela Davis", "Les Black Panthers", "Joséphine Baker", "Aimé Césaire", "Frantz Fanon", "Léopold Sédar Senghor", "Gisèle Halimi", "Simone Veil", "Victor Schœlcher", "Le chevalier de Saint-George", "Alexandre Dumas", "Soundiata Keïta", "Mansa Moussa", "Cléopâtre", "Toutânkhamon", "Ramsès II", "Napoléon", "Louis XIV", "Marie-Antoinette", "Jeanne d'Arc", "Charlemagne", "Jules César", "Vercingétorix", "Christophe Colomb", "Marco Polo", "Gandhi", "Abraham Lincoln", "George Washington", "John F. Kennedy", "Charles de Gaulle", "Winston Churchill", "Mère Teresa", "Che Guevara", "La Révolution française", "La prise de la Bastille", "L'abolition de l'esclavage", "Le mouvement des droits civiques", "La marche sur Washington", "L'apartheid", "Les indépendances africaines", "La Première Guerre mondiale", "La Seconde Guerre mondiale", "Le Débarquement", "Les tirailleurs sénégalais", "La guerre froide", "L'homme de Cro-Magnon", "Lucy", "Les Vikings", "Les chevaliers", "Les pirates", "Les samouraïs", "Les gladiateurs", "Les pharaons", "Les Gaulois", "Les Aztèques", "Les Incas", "Le Moyen Âge", "La Renaissance", "La reine Elizabeth II", "Christiane Taubira", "Hatchepsout", "La reine de Saba", "Shaka Zulu", "Ruby Bridges", "Jesse Owens", "Katherine Johnson", "Wangari Maathai", "Kofi Annan", "Desmond Tutu", "Miriam Makeba", "Solitude (héroïne guadeloupéenne)", "Louis Delgrès", "Gaston Monnerville", "Félix Éboué", "Les Romains", "Les Égyptiens"
        ]
    },

    "culture-generale": {
        nom: "Littérature, art & sciences",
        mots: [
            "Victor Hugo", "Molière", "Shakespeare", "Jules Verne", "Jean de La Fontaine",
            "Alexandre Dumas", "Aimé Césaire", "Stephen King", "J.K. Rowling", "Agatha Christie",
            "Roméo et Juliette", "Les Misérables", "Le Petit Prince", "Les Trois Mousquetaires",
            "Le Comte de Monte-Cristo", "Alice au pays des merveilles", "Le Petit Chaperon rouge",
            "La Belle au bois dormant", "Hansel et Gretel", "Les Trois Petits Cochons", "Boucles d'or",
            "Le Tour du monde en 80 jours", "Vingt mille lieues sous les mers", "Don Quichotte",
            "Les Fables de La Fontaine", "La Cigale et la Fourmi", "Le Corbeau et le Renard",
            "Le Lièvre et la Tortue", "Les Mille et Une Nuits", "Ali Baba", "Le Journal d'Anne Frank",
            "La Joconde", "Picasso", "Van Gogh", "Frida Kahlo", "Jean-Michel Basquiat", "Andy Warhol",
            "Banksy", "Michel-Ange", "Salvador Dalí", "Claude Monet", "La Nuit étoilée", "Le Cri",
            "Le Penseur de Rodin", "La Vénus de Milo", "La Chapelle Sixtine", "Graffiti", "Street art",
            "Mozart", "Beethoven", "Opéra", "Orchestre", "Chef d'orchestre", "Ballet", "Le Lac des cygnes",
            "La théorie du Big Bang", "Un trou noir", "L'ADN", "La gravité", "Le système solaire",
            "La Voie lactée", "Une étoile filante", "Une comète", "Un volcan", "Un tremblement de terre",
            "Un tsunami", "Une tornade", "Un arc-en-ciel", "Une aurore boréale", "La photosynthèse",
            "Le tableau périodique", "Un microscope", "Un télescope", "Un robot", "Une fusée",
            "Un astronaute", "Un extraterrestre", "Une soucoupe volante", "La Station spatiale internationale",
            "Le réchauffement climatique", "Le recyclage", "Le cerveau", "Le cœur", "Un squelette",
            "Une greffe", "Un vaccin", "Les mathématiques", "Pi", "Une équation", "La philosophie",
            "Socrate", "Platon", "Aristote", "Sigmund Freud", "Charles Darwin", "La théorie de l'évolution",
            "Albert Einstein", "Isaac Newton", "Marie Curie", "Galilée", "Charles Darwin", "Léonard de Vinci", "La Joconde", "Picasso", "Van Gogh", "Basquiat", "Banksy", "Frida Kahlo", "Michel-Ange", "Molière", "Victor Hugo", "Jules Verne", "Shakespeare", "Roméo et Juliette", "Maya Angelou", "Toni Morrison", "Chimamanda Ngozi Adichie", "La Fontaine", "Le Corbeau et le Renard", "Le Lièvre et la Tortue", "Le Petit Chaperon rouge", "Les Mille et Une Nuits", "L'Odyssée", "Zeus", "Hercule", "Méduse", "Le cheval de Troie", "Poséidon", "Anubis", "L'Atlantide", "Le système solaire", "Mars", "Saturne", "Trou noir", "Étoile filante", "Big Bang", "ADN", "Volcan", "Tremblement de terre", "Tsunami", "Arc-en-ciel", "Aurore boréale", "Photosynthèse", "Gravité", "Électricité", "Aimant", "Microscope", "Télescope", "Fusée", "Astronaute", "Robot", "Intelligence artificielle", "T-rex", "Mammouth", "Requin", "Baleine", "Pieuvre", "Éléphant", "Girafe", "Lion", "Gorille", "Panda", "Kangourou", "Pingouin", "Flamant rose", "Caméléon", "Paresseux", "Ornithorynque", "Abeille", "Papillon", "Licorne", "Dragon", "Sirène", "Vampire", "Loup-garou", "Zombie", "Fantôme", "Extraterrestre", "Piano", "Guitare", "Batterie", "Violon", "Saxophone", "Trompette", "Djembé", "Kora", "Balafon", "Orchestre", "Chef d'orchestre", "Opéra", "Ballet", "Dictionnaire", "Alphabet", "Calculatrice", "Tableau noir", "Dictée", "Contrôle surprise", "Bulletin de notes", "Cantine", "Récréation", "Cartable", "Trousse", "Compas", "Sudoku", "Mots croisés", "Échecs", "Origami", "Sculpture", "Peinture à l'huile", "Autoportrait", "Statue", "Pyramide de Maslow", "Théorème de Pythagore", "Table de multiplication", "Nombre pi", "Le Penseur de Rodin", "La Vénus de Milo", "Le Cri"
        ]
    },

    "lieux": {
        nom: "Lieux & monuments",
        mots: [
            "Paris", "New York", "Los Angeles", "Atlanta", "Miami", "Las Vegas", "Compton", "Brooklyn",
            "Harlem", "Hollywood", "Londres", "Tokyo", "Dubaï", "Marrakech", "Dakar", "Abidjan",
            "Kinshasa", "Lagos", "Johannesburg", "Rio de Janeiro", "Rome", "Barcelone", "Marseille",
            "Venise", "Amsterdam", "Bali", "Les Maldives", "La Jamaïque", "La Guadeloupe", "La Martinique",
            "La Réunion", "Tour Eiffel", "Arc de Triomphe", "Champs-Élysées", "Statue de la Liberté",
            "Times Square", "Burj Khalifa", "Pyramides de Gizeh", "Le Sphinx", "Grande Muraille de Chine",
            "Colisée", "Tour de Pise", "Taj Mahal", "Machu Picchu", "Louvre", "Disneyland",
            "Maison Blanche", "Mont Everest", "Sahara", "Amazonie", "Antarctique", "Pôle Nord",
            "Alcatraz", "Zone 51", "Triangle des Bermudes", "Wakanda", "Gotham City", "Atlantide",
            "Le Mont-Saint-Michel", "Versailles", "Big Ben", "Buckingham Palace", "Stonehenge",
            "Les chutes du Niagara", "Le Grand Canyon", "Hollywood Walk of Fame", "Le Vatican",
            "Une île déserte", "Un aéroport", "Une boîte de nuit", "Un casino", "Une prison",
            "Un hôpital", "Une salle de sport", "Un salon de coiffure", "Un kebab à 3h du matin",
            "Un fast-food", "Un parc d'attractions", "Une fête foraine", "Un zoo", "Un cirque",
            "Un musée", "Un cimetière", "Une maison hantée", "Une plage", "Une piscine", "Un sauna",
            "Un ascenseur", "Un escalator", "Un métro bondé", "Un embouteillage",
            "Tour Eiffel", "Arc de Triomphe", "Champs-Élysées", "Louvre", "Notre-Dame de Paris", "Sacré-Cœur", "Montmartre", "Versailles", "Mont-Saint-Michel", "Disneyland Paris", "Parc Astérix", "Stade de France", "Vélodrome", "Parc des Princes", "Châtelet-Les Halles", "Gare du Nord", "Barbès", "Marseille", "Le Vieux-Port", "Lyon", "Bordeaux", "Lille", "Toulouse", "Nice", "Saint-Tropez", "Cannes", "Corse", "Guadeloupe", "Martinique", "La Réunion", "Guyane", "Mayotte", "New York", "Times Square", "Statue de la Liberté", "Brooklyn", "Harlem", "Le Bronx", "Los Angeles", "Hollywood", "Las Vegas", "Miami", "Atlanta", "Chicago", "La Maison-Blanche", "Grand Canyon", "Londres", "Big Ben", "Buckingham Palace", "Rome", "Le Colisée", "Venise", "Tour de Pise", "Barcelone", "La Sagrada Família", "Madrid", "Berlin", "Amsterdam", "Dubaï", "Burj Khalifa", "Le Caire", "Les pyramides de Gizeh", "Le Sphinx", "Marrakech", "Casablanca", "Alger", "Tunis", "Dakar", "L'île de Gorée", "Abidjan", "Lagos", "Kinshasa", "Bamako", "Johannesburg", "Le Cap", "Le Kilimandjaro", "Les chutes Victoria", "Le Sahara", "Madagascar", "Zanzibar", "Tokyo", "Kyoto", "Pékin", "La Grande Muraille de Chine", "Séoul", "Bangkok", "Bali", "Sydney", "Rio de Janeiro", "Le Christ Rédempteur", "Machu Picchu", "La Havane", "Jamaïque", "Haïti", "Mexique", "Montréal", "Le pôle Nord", "L'Antarctique", "L'Amazonie", "L'Everest", "Les Maldives", "Une île déserte", "Le métro", "L'aéroport", "La plage", "La piscine", "Station de ski", "Camping", "Le centre commercial", "Le supermarché", "La boulangerie", "Le kebab du coin", "La salle de sport", "La boîte de nuit", "Le cinéma", "L'hôpital", "La mairie", "L'école", "La fac", "Le bureau", "Le hall d'immeuble", "Le balcon", "La cuisine", "La salle de bain", "Le jardin", "Le zoo", "L'aquarium", "Le cirque", "La fête foraine", "Le parc d'attractions", "Le château", "Le phare", "Le désert", "La jungle", "La forêt", "La grotte", "L'espace", "Le bled", "Le marché", "La laverie", "La gare", "L'ascenseur", "Le parking", "L'autoroute", "La station-service", "Le péage"
        ]
    },

    "actions-droles": {
        nom: "Actions & expressions drôles",
        mots: [
            "Faire le moonwalk", "Twerker", "Faire la chenille", "Danser comme un papa en soirée",
            "Danser le zouk", "Danser la macarena", "Danser le coupé-décalé", "Faire un battle de danse",
            "Faire de l'air guitar", "Faire du beatbox", "Rapper en freestyle", "Chanter faux au karaoké",
            "Chanter sous la douche", "Faire un selfie raté", "Prendre un râteau", "Se faire ghoster",
            "Liker la photo de son ex par erreur", "Envoyer un vocal de 5 minutes",
            "Écrire un message puis tout effacer", "Laisser quelqu'un en vu", "Stalker un crush",
            "Rater une marche", "Glisser sur une peau de banane", "Se cogner le petit orteil",
            "Marcher sur un Lego", "Éternuer en plein silence", "Avoir le hoquet", "Ronfler",
            "Bâiller en réunion", "Chercher ses clés partout", "Chercher le Wi-Fi", "Courir après le bus",
            "Dire « J'arrive dans 5 minutes »", "Être en retard", "S'endormir devant un film",
            "Faire semblant de dormir", "Faire semblant d'écouter", "Faire la grasse matinée",
            "Spoiler la fin d'une série", "Se brûler avec un plat chaud", "Croquer dans un piment",
            "Manger avec les doigts", "Se tacher en mangeant", "Avoir la gueule de bois",
            "Se faire recaler à l'entrée de la boîte", "Partager l'addition au centime près",
            "Monter un meuble IKEA", "Faire un plat en piscine", "Prendre une douche froide",
            "Se faire piquer par un moustique", "Avoir peur d'une araignée", "Fuir une guêpe",
            "Le regard de la daronne", "La claquette de la daronne", "Se faire engueuler par sa mère",
            "Se recoiffer dans le miroir", "Mettre trop de parfum", "Mettre son durag",
            "Repasser une chemise", "Faire la vaisselle", "Passer l'aspirateur", "Promener son chien",
            "Changer une couche", "Bercer un bébé", "Soulever des haltères", "Faire des pompes",
            "Faire du yoga", "Faire du gainage", "Avoir des courbatures", "Turbulences en avion",
            "Passer le portique de sécurité", "Faire un créneau", "Se faire flasher", "Faire du stop",
            "Tomber en panne d'essence", "Faire un check", "Faire un câlin trop long",
            "Faire un clin d'œil", "Faire les yeux doux", "Draguer en soirée", "Faire un bisou volé",
            "Se prendre une porte vitrée", "Taper un sprint", "Se perdre avec le GPS",
            "Se battre pour la dernière part de pizza", "Ouvrir un cadeau nul", "Souffler les bougies",
            "Faire un discours de mariage", "Pleurer devant un film", "Rire au mauvais moment",
            "Avoir un fou rire", "Faire une blague nulle", "Lancer un regard noir", "Se faire griller",
            "Faire la tête", "Péter un câble", "Avoir la flemme", "Rouler des mécaniques", "Se la raconter",
            "Avoir le melon", "Faire le malin", "Jeter l'éponge", "Avoir la chair de poule",
            "Raconter des salades", "Donner sa langue au chat", "Les doigts dans le nez",
            "Avoir le cœur sur la main", "Tomber dans les pommes", "Poser un lapin",
            "Avoir un poil dans la main", "Coûter un bras", "Casser les pieds",
            "Prendre ses jambes à son cou", "Mettre les pieds dans le plat", "Marcher sur des œufs",
            "Avoir un chat dans la gorge", "Être dans la lune", "Avoir les yeux plus gros que le ventre",
            "Pleuvoir des cordes", "Tirer les vers du nez", "Faire d'une pierre deux coups",
            "Avoir le beurre et l'argent du beurre", "Couper la poire en deux", "Mettre sa main à couper",
            "Se mettre sur son trente-et-un", "Avoir la tête dans le guidon", "Tourner autour du pot",
            "Mettre le feu à la piste", "Avoir deux mains gauches", "Se faire avoir comme un bleu",
            "Faire un dab", "Faire le moonwalk", "Twerker", "Faire le robot", "Faire la vague", "Danser le coupé-décalé", "Danser la macarena", "Faire un TikTok", "Faire un live", "Prendre la pose", "Faire des grimaces", "Faire un clin d'œil", "Tirer la langue", "Faire un bisou volant", "Faire un câlin", "Faire un check", "Applaudir", "Siffler", "Bâiller", "Éternuer", "Ronfler", "Avoir le hoquet", "Se gratter la tête", "Se ronger les ongles", "Faire les gros yeux", "Lever les yeux au ciel", "Faire la moue", "Bouder", "Pleurer de rire", "Rire jaune", "Chuchoter", "Chanter faux", "Chanter sous la douche", "Jouer de l'air guitar", "Faire du beatbox", "Faire un freestyle", "Faire un discours", "Porter un toast", "Trinquer", "Souffler les bougies", "Ouvrir un cadeau", "Raconter une blague", "Faire semblant de dormir", "Faire le mort", "Marcher comme un pingouin", "Marcher à reculons", "Sauter à la corde", "Faire la roue", "Faire le grand écart", "Faire des pompes", "Faire un squat", "Courir après le bus", "Glisser sur une peau de banane", "Se cogner le petit orteil", "Marcher sur un Lego", "Chercher ses clés", "Chercher son téléphone", "Faire la vaisselle", "Passer l'aspirateur", "Faire son lit", "Plier le linge", "Repasser", "Goûter la sauce", "Se brûler la langue", "Couper des oignons", "Manger avec des baguettes", "Manger épicé", "Faire la queue", "Klaxonner", "Faire un créneau", "Faire du vélo", "Faire du skate", "Plonger", "Faire du surf", "Tomber à ski", "Faire de la luge", "Bataille de boules de neige", "Bataille de polochons", "Jouer à cache-cache", "Jouer à chat", "Rage quit", "Faire un high five", "Promener le chien", "Se maquiller", "Se raser", "Se brosser les dents", "Mettre du parfum", "Se regarder dans le miroir", "Prendre une douche froide", "Se réveiller en retard", "Appuyer sur snooze", "Faire une sieste", "Tomber du lit", "Être somnambule", "Draguer", "Se prendre un râteau", "Envoyer un vocal", "Laisser en vu", "Stalker son ex", "Faire semblant d'être au téléphone", "Faire semblant de ne pas voir quelqu'un", "Arriver en retard", "Faire un tour de magie", "Jongler", "Méditer", "Danser un slow", "Faire la chenille", "Danser le zouk", "Faire un battle de danse", "Faire la Floss", "Faire le Griddy", "Imiter un chat", "Imiter une poule", "Faire le singe", "Faire un bras de fer", "Faire pierre-feuille-ciseaux", "Faire des bulles", "Gonfler un ballon", "Éclater un ballon", "Faire un vœu", "Se cacher derrière un rideau", "Faire coucou", "Montrer ses muscles", "Faire un selfie de groupe", "Recevoir une mauvaise nouvelle", "Gagner au loto", "Rater une marche", "Se faire piquer par une abeille", "Avoir une crampe", "Avoir froid", "Avoir trop chaud", "Faire un régime", "Grignoter la nuit"
        ]
    },

    "bouffe-soiree": {
        nom: "Bouffe & soirée",
        mots: [
            "Pizza", "Burger", "Tacos français", "Kebab", "Sushi", "Ramen", "Poulet frit",
            "Poulet braisé", "Alloco", "Attiéké", "Mafé", "Yassa", "Thiéboudienne", "Couscous", "Tajine",
            "Accras de morue", "Riz jollof", "Banane plantain", "Fufu", "Bokit", "Croissant", "Baguette",
            "Crêpe", "Raclette", "Fondue", "Croque-monsieur", "Pâtes carbonara", "Lasagnes", "Hot-dog",
            "Burrito", "Chicken wings", "Mac and cheese", "Pancakes", "Donut", "Popcorn", "Chips",
            "Nutella", "Glace", "Barbe à papa", "Bonbons", "Chocolat chaud", "Champagne", "Cocktail",
            "Mojito", "Chicha", "Barbecue", "Apéro", "Brunch", "Pique-nique", "Buffet à volonté",
            "Fontaine de chocolat", "Gâteau d'anniversaire", "Bûche de Noël", "Galette des rois",
            "Ketchup", "Mayonnaise", "Sauce samouraï", "Sauce piquante", "Piment", "Avocat", "Ananas",
            "Pastèque", "Mangue", "Noix de coco", "Fraise", "Banane", "Citron", "Oignon qui fait pleurer",
            "Escargots", "Cuisses de grenouille", "Huîtres", "Frites", "Omelette", "Œuf au plat",
            "Céréales", "Café", "Thé à la menthe", "Jus de bissap", "Smoothie", "Plateau-repas",
            "Repas de famille", "Livreur Uber Eats", "Micro-ondes", "Friteuse", "Grille-pain",
            "Poulet DG", "Ndolé", "Pondu", "Saka-saka", "Garba", "Kedjenou", "Foutou", "Placali", "Brochettes", "Suya", "Puff-puff", "Beignets", "Chin chin", "Jus de gingembre", "Colombo", "Rougail saucisse", "Samoussa", "Boudin créole", "Ti-punch", "Planteur", "Griot", "Pikliz", "Bánh mì", "Pad thaï", "Nems", "Dim sum", "Canard laqué", "Poké bowl", "Fajitas", "Nachos", "Guacamole", "Quesadilla", "Paella", "Tapas", "Pizza à l'ananas", "Tiramisu", "Crème brûlée", "Mousse au chocolat", "Fondant au chocolat", "Tarte aux pommes", "Éclair au chocolat", "Macaron", "Mille-feuille", "Chouquette", "Pain au chocolat", "Chocolatine", "Cookie", "Brownie", "Cheesecake", "Muffin", "Gaufre", "Churros", "Crêpe au Nutella", "Milkshake", "Bubble tea", "Limonade", "Sirop de grenadine", "Jus d'orange", "Café glacé", "Grec-frites", "Big Mac", "Happy Meal", "Nuggets", "Bucket KFC", "Panini", "Jambon-beurre", "Quiche lorraine", "Gratin dauphinois", "Bœuf bourguignon", "Pot-au-feu", "Blanquette de veau", "Cassoulet", "Choucroute", "Bouillabaisse", "Ratatouille", "Soupe à l'oignon", "Hachis parmentier", "Purée", "Steak-frites", "Poulet rôti du dimanche", "Riz cantonais", "Riz au lait", "Plateau de fromages", "Saucisson", "Merguez", "Maïs grillé", "Chamallows grillés", "Soirée pyjama", "Soirée raclette", "Soirée jeux", "Soirée film", "Soirée déguisée", "Soirée karaoké", "Soirée foot", "After", "Playlist", "Enceinte Bluetooth", "Boule à facettes", "Piste de danse", "Videur", "Carré VIP", "Bouteille avec un cierge", "Gueule de bois", "Lendemain de soirée", "Taxi de 5 heures du matin", "Ballons de baudruche", "Confettis", "Guirlande", "Cotillons", "Déguisement", "Action ou vérité", "Loup-garou", "Uno", "Monopoly", "Jungle Speed", "Dobble", "Time's Up", "Twister", "Jenga", "Pictionary", "Blind test", "Plat épicé", "Tupperware de maman", "Restes du frigo", "Fast-food de minuit", "Goûter", "Petit-déjeuner au lit", "Brunch du dimanche", "Pain perdu", "Pâtes au beurre", "Nouilles instantanées", "Dernière part de pizza", "Assiette pleine"
        ]
    }
}

// Tous les mots, sans doublons (même écrits avec une majuscule ou un accent différent)
const TOUSLESMOTS = (function () {
    const vus = new Set()
    const liste = []
    Object.keys(CATEGORIES).forEach(function (cle) {
        CATEGORIES[cle].mots.forEach(function (mot) {
            const m = (mot || "").trim()
            const empreinte = m.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
            if (m && !vus.has(empreinte)) {
                vus.add(empreinte)
                liste.push(m)
            }
        })
    })
    return liste
})()
