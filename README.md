# GOLD NEWS CALENDAR — guide simple

## À quoi sert ce site ?
C'est un tableau de bord d'information. Il rassemble :
1. Un agenda économique (annonces, pays, heure, importance, prévisions/résultats quand le fournisseur les donne).
2. Des articles du monde sur l'or, les banques centrales, l'inflation, le dollar et la géopolitique.
3. En option, les publications de comptes X vérifiés ET inscrits dans ta liste approuvée.

Il explique pourquoi un événement peut influencer l'or. Il ne dit pas « achète » ou « vends », ne prédit pas avec certitude et ne passe aucun ordre.

## Installation facile (Windows, macOS ou Linux)
1. Installe Node.js version 18 ou plus récente depuis https://nodejs.org/
2. Décompresse `Gold-News-Calendar.zip`.
3. Ouvre le dossier décompressé.
4. Dans ce dossier, ouvre un terminal.
5. Tape `node server.js` puis Entrée.
6. Dans ton navigateur, ouvre `http://localhost:8080`.

Pas besoin d'installer de paquet supplémentaire.

## Ce qui marche sans clé
- Le tableau de bord s'ouvre.
- Les exemples d'événements s'affichent en mode démonstration (ils sont fictifs).
- Le serveur interroge GDELT pour chercher des articles d'actualité mondiale. GDELT est un outil de veille d'articles, pas un calendrier d'annonces économiques.
- Les liens officiels permettent de vérifier manuellement les annonces.

## Pour obtenir un vrai calendrier économique intégré
Le projet utilise l'API Trading Economics si tu ajoutes une clé valide. L'accès API nécessite un compte/forfait selon les conditions du fournisseur.
1. Obtenir une clé auprès du fournisseur (avec l'accord d'un parent/tuteur si nécessaire).
2. Copier `.env.example` en `.env`.
3. Ajouter la clé après `TE_API_KEY=`.
4. Redémarrer `node server.js`.

Sans cette clé, le site affiche clairement des exemples fictifs, pas de fausses données en direct.

## Pour activer X (facultatif)
Il faut un accès API X autorisé.
1. Obtenir un Bearer Token via le portail développeur officiel X.
2. Ajouter le token dans `.env` après `X_BEARER_TOKEN=`.
3. Ajouter les noms de comptes autorisés, séparés par des virgules, après `X_APPROVED_HANDLES=`.
4. Le serveur ne garde que les posts des comptes de la liste et pour lesquels l'API renvoie `verified=true`.

Ne mets jamais de token dans le fichier HTML, dans un dépôt public, ni dans une conversation. Ne partage pas tes identifiants. Le badge seul ne garantit pas la fiabilité du contenu.

## Sources
- GDELT DOC 2.0 : recherche d'articles récents de médias suivis dans le monde. Documentation : https://www.gdeltproject.org/
- Trading Economics : API de calendrier économique. Documentation : https://docs.tradingeconomics.com/get_started/
- X API : recherche de posts récents. Documentation : https://docs.x.com/x-api/posts/search/introduction
- FRED : données et dates de publications économiques américaines, API avec clé : https://fred.stlouisfed.org/docs/api/fred/
- Forex Factory : calendrier consultable manuellement : https://www.forexfactory.com/calendar
- Banque centrale américaine : https://www.federalreserve.gov/newsevents.htm
- Banque centrale européenne : https://www.ecb.europa.eu/press/html/index.en.html
- TradingView : graphique XAUUSD à consulter manuellement : https://www.tradingview.com/symbols/XAUUSD/

## Important
- Un calendrier mondial gratuit, complet, avec prévisions, valeurs réelles et droits d'intégration n'est pas garanti.
- Les sites web ne sont pas automatiquement des API. N'utilise pas de scraping non autorisé.
- Les nouvelles peuvent être fausses, partielles ou mises à jour après publication. Vérifie auprès des sources originales.
- Les clés API restent privées. Avant de publier le site sur Internet, il faut ajouter HTTPS, authentification, limites de requêtes et protections supplémentaires.
- L'heure affichée pour les articles dépend de ton navigateur ; les horaires d'événements sont ceux transmis par le fournisseur et doivent être vérifiés.
- Projet éducatif et informatif, pas un conseil financier.


## Module probabiliste (nouvelle version)
Le tableau contient maintenant un sélecteur d'horizon (15 min, 1 h, 4 h, 1 jour) et un panneau de scénarios haussier/neutre/baissier. **Il n'affiche volontairement aucun pourcentage pour l'instant** : le projet ne possède pas encore de données historiques XAUUSD horodatées ni de modèle entraîné et calibré. Afficher des nombres inventés donnerait une fausse impression de précision.

L'API locale `GET /api/probabilities?horizon=1h` expose l'état du module et les conditions de validation. Les pourcentages ne devront être activés qu'après :
- collecte de données historiques XAUUSD et d'événements macroéconomiques horodatés ;
- définition explicite de ce qui compte comme mouvement haussier, neutre ou baissier pour chaque horizon ;
- séparation chronologique entraînement/test (pas de mélange aléatoire du passé et du futur) ;
- validation hors échantillon, mesure de calibration (Brier score et log-loss), taille d'échantillon et incertitude ;
- suivi des résultats dans le temps et recalibration si les performances se dégradent.

Le module est informatif et pédagogique. Il ne génère ni ordre ni signal d'achat/vente. Les données de démonstration du calendrier restent fictives tant que l'API économique n'est pas configurée.
