// =========================================================
// LES Z'AMOURS — les questions
// Deux modes : amour et amitie. Quatre types :
//  - choix    : réponses proposées. « tous » = même question pour les deux ;
//               sinon « moi » (posée à la personne concernée) et « lui » (posée au partenaire, {nom} = la personne)
//  - pancarte : « Qui des deux… ? » — chacun lève la pancarte d'un des deux prénoms
//  - echelle  : de 1 à 10 ; « moi » pour la personne concernée, « lui » pour celle qui devine
//  - libre    : réponse écrite, jugée par les autres joueurs
// =========================================================

const ZAMOURS_QUESTIONS = {
    amour: {
        choix: [
            { moi: "Ton plat préféré ?", lui: "Le plat préféré de {nom} ?", o: ["Pâtes", "Pizza", "Burger", "Sushi", "Un plat de famille"] },
            { tous: "Votre destination de rêve à deux ?", o: ["Bali", "New York", "Dubaï", "Marrakech", "Les Antilles"] },
            { tous: "Votre soirée parfaite ?", o: ["Resto", "Netflix sous la couette", "Soirée entre potes", "Boîte de nuit"] },
            { moi: "Ce que tu remarques en premier chez quelqu'un ?", lui: "Ce que {nom} remarque en premier chez quelqu'un ?", o: ["Le sourire", "Les yeux", "Le style", "L'odeur", "Le corps"] },
            { moi: "Ton plus gros défaut en couple ?", lui: "Le plus gros défaut de {nom} en couple ?", o: ["La jalousie", "Le caractère têtu", "Toujours en retard", "Accro au téléphone", "La rancune"] },
            { moi: "Ton genre de film préféré ?", lui: "Le genre de film préféré de {nom} ?", o: ["Action", "Comédie", "Horreur", "Romance", "Science-fiction"] },
            { moi: "Le cadeau qui te ferait le plus plaisir ?", lui: "Le cadeau qui ferait le plus plaisir à {nom} ?", o: ["Un bijou ou une montre", "Un voyage", "Des sneakers ou des vêtements", "Un parfum", "Une surprise faite maison"] },
            { tous: "Votre premier rendez-vous, c'était plutôt…", o: ["Un resto", "Un ciné", "Une balade", "Une soirée", "Chez l'un de vous"] },
            { tous: "Vous vous êtes rencontrés…", o: ["En soirée", "Sur les réseaux ou une appli", "À l'école ou au travail", "Par des amis", "Dans la rue"] },
            { moi: "Ta saison préférée ?", lui: "La saison préférée de {nom} ?", o: ["Le printemps", "L'été", "L'automne", "L'hiver"] },
            { moi: "Ton dessert préféré ?", lui: "Le dessert préféré de {nom} ?", o: ["Tiramisu", "Fondant au chocolat", "Glace", "Crêpes", "Fruits"] },
            { moi: "Ton style de musique préféré ?", lui: "Le style de musique préféré de {nom} ?", o: ["Rap", "R&B", "Afro", "Pop", "Zouk ou kompa"] },
            { moi: "Le matin, tu es plutôt…", lui: "Le matin, {nom} est plutôt…", o: ["Ronchon", "Pressé", "Câlin", "Zombie avant le café"] },
            { tous: "Avec 100 000 €, vous feriez quoi en premier ?", o: ["Un voyage", "Acheter une maison", "Une belle voiture", "Tout épargner", "Une grosse fête"] },
            { moi: "Après une dispute, tu…", lui: "Après une dispute, {nom}…", o: ["Boude longtemps", "S'excuse vite", "Fait comme si de rien n'était", "Veut en reparler tout de suite"] }
        ],
        pancarte: [
            "Qui est le plus jaloux des deux ?", "Qui dit « je t'aime » le plus souvent ?", "Qui a fait le premier pas ?",
            "Qui est le plus romantique ?", "Qui s'excuse en premier après une dispute ?", "Qui est le plus dépensier ?",
            "Qui met le plus de temps à se préparer ?", "Qui ronfle le plus ?", "Qui choisit le resto d'habitude ?",
            "Qui est le plus drôle ?", "Qui a le plus mauvais caractère ?", "Qui cuisine le mieux ?",
            "Qui prend le plus de place dans le lit ?", "Qui regarde le plus le téléphone de l'autre ?", "Qui pleure devant les films ?",
            "Qui a dit « je t'aime » en premier ?", "Qui fait le plus le ménage ?", "Qui est le plus câlin ?"
        ],
        echelle: [
            { moi: "De 1 à 10, ta jalousie ?", lui: "De 1 à 10, la jalousie de {nom} ?" },
            { moi: "De 1 à 10, ton côté romantique ?", lui: "De 1 à 10, le côté romantique de {nom} ?" },
            { moi: "De 1 à 10, ton côté bordélique ?", lui: "De 1 à 10, le côté bordélique de {nom} ?" },
            { moi: "De 1 à 10, ton côté dépensier ?", lui: "De 1 à 10, le côté dépensier de {nom} ?" },
            { moi: "De 1 à 10, ton côté câlin ?", lui: "De 1 à 10, le côté câlin de {nom} ?" },
            { moi: "De 1 à 10, ta patience ?", lui: "De 1 à 10, la patience de {nom} ?" },
            { moi: "De 1 à 10, ton humour ?", lui: "De 1 à 10, l'humour de {nom} ?" },
            { moi: "De 1 à 10, ton addiction au téléphone ?", lui: "De 1 à 10, l'addiction au téléphone de {nom} ?" },
            { moi: "De 1 à 10, ta gourmandise ?", lui: "De 1 à 10, la gourmandise de {nom} ?" },
            { moi: "De 1 à 10, ta susceptibilité ?", lui: "De 1 à 10, la susceptibilité de {nom} ?" },
            { moi: "De 1 à 10, ton amour pour l'autre ?", lui: "De 1 à 10, l'amour de {nom} pour toi ?" }
        ],
        libre: [
            { tous: "Où était votre premier rendez-vous ?" },
            { tous: "Le premier film que vous avez vu ensemble ?" },
            { tous: "La chanson qui vous représente ?" },
            { tous: "Le dernier resto que vous avez fait ensemble ?" },
            { tous: "Votre dernière dispute, c'était à cause de quoi ?" },
            { tous: "Le prénom de votre futur enfant (ou animal) ?" },
            { moi: "Ton plat signature en cuisine ?", lui: "Le plat signature de {nom} en cuisine ?" },
            { moi: "Ton artiste préféré ?", lui: "L'artiste préféré de {nom} ?" },
            { moi: "Ta plus grande peur ?", lui: "La plus grande peur de {nom} ?" },
            { moi: "Ton péché mignon ?", lui: "Le péché mignon de {nom} ?" },
            { moi: "Ton crush de star ?", lui: "Le crush de star de {nom} ?" }
        ]
    },
    amitie: {
        choix: [
            { moi: "Ton plat préféré ?", lui: "Le plat préféré de {nom} ?", o: ["Pâtes", "Pizza", "Burger", "Sushi", "Un plat de famille"] },
            { tous: "Votre activité préférée ensemble ?", o: ["Manger", "Sortir en soirée", "Les jeux vidéo", "Le shopping", "Parler pendant des heures"] },
            { tous: "Votre destination pour un voyage entre potes ?", o: ["Barcelone", "Miami", "Marrakech", "Amsterdam", "Dubaï"] },
            { moi: "Ton plus gros défaut en amitié ?", lui: "Le plus gros défaut de {nom} en amitié ?", o: ["Toujours en retard", "Ne répond jamais aux messages", "Annule au dernier moment", "Parle trop", "Râle tout le temps"] },
            { tous: "Vous vous êtes rencontrés…", o: ["À l'école", "Dans le quartier", "Au travail", "Par des amis", "Sur les réseaux"] },
            { moi: "Ton genre de film préféré ?", lui: "Le genre de film préféré de {nom} ?", o: ["Action", "Comédie", "Horreur", "Romance", "Science-fiction"] },
            { moi: "Ton style de musique préféré ?", lui: "Le style de musique préféré de {nom} ?", o: ["Rap", "R&B", "Afro", "Pop", "Zouk ou kompa"] },
            { moi: "En soirée, tu es plutôt…", lui: "En soirée, {nom} est plutôt…", o: ["Sur la piste", "Au buffet", "Sur son téléphone", "Le premier à partir"] },
            { moi: "Ton métier de rêve ?", lui: "Le métier de rêve de {nom} ?", o: ["Entrepreneur", "Artiste", "Sportif pro", "Influenceur", "Rentier"] },
            { moi: "Ton dessert préféré ?", lui: "Le dessert préféré de {nom} ?", o: ["Tiramisu", "Fondant au chocolat", "Glace", "Crêpes", "Fruits"] },
            { moi: "Ta saison préférée ?", lui: "La saison préférée de {nom} ?", o: ["Le printemps", "L'été", "L'automne", "L'hiver"] },
            { tous: "Avec 100 000 €, vous feriez quoi en premier ?", o: ["Un voyage", "Acheter une maison", "Une belle voiture", "Tout épargner", "Une grosse fête"] },
            { moi: "Ton appli préférée ?", lui: "L'appli préférée de {nom} ?", o: ["TikTok", "Instagram", "Snapchat", "YouTube", "X (Twitter)"] },
            { moi: "Le matin, tu es plutôt…", lui: "Le matin, {nom} est plutôt…", o: ["Ronchon", "Pressé", "En forme", "Zombie avant le café"] },
            { moi: "Pour te remonter le moral, il faut…", lui: "Pour remonter le moral de {nom}, il faut…", o: ["À manger", "Une soirée", "Une longue discussion", "Le laisser tranquille", "Le faire rire"] }
        ],
        pancarte: [
            "Qui est toujours en retard ?", "Qui paie le plus souvent ?", "Qui raconte le plus de potins ?",
            "Qui a le plus de succès en soirée ?", "Qui est le plus drôle ?", "Qui donne les meilleurs conseils ?",
            "Qui s'énerve le plus vite ?", "Qui est le plus dépensier ?", "Qui répond le moins aux messages ?",
            "Qui organise les sorties ?", "Qui danse le mieux ?", "Qui a le plus de mauvaises idées ?",
            "Qui garde le mieux les secrets ?", "Qui mourrait en premier dans un film d'horreur ?", "Qui est le plus têtu ?",
            "Qui a le plus de crushs ?", "Qui mange le plus ?", "Qui finirait en prison en premier ?"
        ],
        echelle: [
            { moi: "De 1 à 10, ton humour ?", lui: "De 1 à 10, l'humour de {nom} ?" },
            { moi: "De 1 à 10, ton côté bordélique ?", lui: "De 1 à 10, le côté bordélique de {nom} ?" },
            { moi: "De 1 à 10, ton côté fêtard ?", lui: "De 1 à 10, le côté fêtard de {nom} ?" },
            { moi: "De 1 à 10, ta fiabilité ?", lui: "De 1 à 10, la fiabilité de {nom} ?" },
            { moi: "De 1 à 10, ton côté bavard ?", lui: "De 1 à 10, le côté bavard de {nom} ?" },
            { moi: "De 1 à 10, ton côté dépensier ?", lui: "De 1 à 10, le côté dépensier de {nom} ?" },
            { moi: "De 1 à 10, ta susceptibilité ?", lui: "De 1 à 10, la susceptibilité de {nom} ?" },
            { moi: "De 1 à 10, ta ponctualité ?", lui: "De 1 à 10, la ponctualité de {nom} ?" },
            { moi: "De 1 à 10, ton côté sportif ?", lui: "De 1 à 10, le côté sportif de {nom} ?" },
            { moi: "De 1 à 10, ton addiction au téléphone ?", lui: "De 1 à 10, l'addiction au téléphone de {nom} ?" },
            { moi: "De 1 à 10, ton côté dragueur ?", lui: "De 1 à 10, le côté dragueur de {nom} ?" }
        ],
        libre: [
            { tous: "Où vous êtes-vous rencontrés ?" },
            { tous: "Le dernier endroit où vous êtes sortis ensemble ?" },
            { tous: "Votre série préférée à tous les deux ?" },
            { tous: "Votre meilleur souvenir ensemble (en quelques mots) ?" },
            { tous: "Le plat que vous mangez le plus souvent ensemble ?" },
            { moi: "Ton artiste préféré ?", lui: "L'artiste préféré de {nom} ?" },
            { moi: "Ta plus grande peur ?", lui: "La plus grande peur de {nom} ?" },
            { moi: "Ton péché mignon ?", lui: "Le péché mignon de {nom} ?" },
            { moi: "Ton crush de star ?", lui: "Le crush de star de {nom} ?" },
            { moi: "Ton club de foot ?", lui: "Le club de foot de {nom} ?" },
            { moi: "Ton surnom chez tes potes ?", lui: "Le surnom de {nom} chez ses potes ?" }
        ]
    }
}
