# Transport & Livraison

Application de gestion de courses de taxi et de livraisons de colis. Le frontend Angular est servi par Spring Boot ; les règles métier, la persistance et les API REST restent dans le backend Java.

## Prérequis

- JDK 25 ou plus récent (Java 25 est la version LTS actuelle)
- Maven 3.9+
- Node.js 22.22.3 et npm 10+ pour développer Angular directement

Maven installe Node.js 22.22.3 dans `target/` pour compiler Angular lors d’un build ; aucune installation Node locale n’est nécessaire pour produire le JAR.

## Lancer l’application

```bash
mvn spring-boot:run
```

Ouvrir <http://localhost:8081>. Le build Maven compile le frontend Angular et le copie dans l’application Spring Boot.

Pour développer le frontend avec rechargement automatique, démarrer Spring Boot dans un terminal puis Angular dans un autre :

```bash
# Terminal 1, à la racine du dépôt
mvn spring-boot:run

# Terminal 2
cd frontend
npm ci
npm start
```

Angular est alors servi sur <http://localhost:4200> et transmet `/api` à Spring Boot sur le port 8081. Pour tester uniquement Angular : `cd frontend && npm run build`.

## Base de données

H2 en mémoire est utilisé par défaut ; les données de démonstration sont recréées au démarrage. Pour MySQL, configurer `src/main/resources/application-mysql.properties`, puis lancer :

```bash
mvn spring-boot:run -Dspring-boot.run.profiles=mysql
```

## Comptes de démonstration

| Compte | Mot de passe | Rôle | Droits |
| --- | --- | --- | --- |
| admin | admin123 | ADMIN | toutes les fonctions, y compris les paramètres |
| manager | manager123 | MANAGER | gestion métier et statistiques |
| operator | operator123 | OPERATOR | missions, clients, incidents et changements de statut |
| client | client123 | USER | consultation |

L’inscription depuis Angular crée un compte `USER`. Les API utilisent HTTP Basic ; l’interface conserve les identifiants dans la session du navigateur.

## Architecture

`frontend/` contient l’application Angular autonome. Spring Boot sert ses fichiers compilés et expose les API `/api/**`. Le backend suit `controller/rest -> service -> repository -> entity`, avec DTO, mappers, gestion centralisée des erreurs, sécurité et configuration.

## Fonctionnalités

- Tableau de bord avec activité, missions en attente et ressources disponibles.
- Gestion paginée, recherche, filtres, création, modification et suppression des clients, chauffeurs, véhicules et missions, selon le rôle.
- Attribution automatique ou manuelle d’une mission, suivi de statut, déclaration et résolution d’incidents, preuve de livraison.
- Statistiques d’activité et de revenus ; paramètres de tarification et d’attribution.

Workflow des missions : `CREEE -> ASSIGNEE -> PRISE_EN_CHARGE -> EN_COURS -> TERMINEE`, avec les états alternatifs `ANNULEE`, `ECHEC` et `RETOURNEE`.

## API REST

Les API sont accessibles avec HTTP Basic, par exemple `curl -u manager:manager123 http://localhost:8081/api/missions`.

| Méthode | URL | Rôle |
| --- | --- | --- |
| GET/POST | `/api/auth/me`, `/api/auth/register` | identité de l’utilisateur / inscription publique |
| GET/POST | `/api/chauffeurs`, `/api/vehicules`, `/api/clients` | lecture authentifiée / création selon rôle |
| GET/PUT/DELETE | `/api/{ressource}/{id}` | détail / modification / suppression |
| PATCH | `/api/chauffeurs/{id}/status`, `/api/vehicules/{id}/status` | ADMIN, MANAGER, OPERATOR |
| GET/POST | `/api/missions` | liste filtrée / création |
| GET | `/api/missions/pending`, `/{id}/candidates`, `/{id}/tracking`, `/{id}/incidents` | |
| POST | `/api/missions/{id}/assign`, `/{id}/pickup`, `/{id}/start`, `/{id}/complete`, `/{id}/cancel`, `/{id}/fail`, `/{id}/return`, `/{id}/incidents` | workflow |
| GET/PUT | `/api/incidents`, `/api/incidents/{id}/resolve` | gestion des incidents |
| GET | `/api/statistics/dashboard`, `/revenue`, `/activity` | tableau de bord / statistiques |
| GET/PUT | `/api/parametres`, `/api/parametres/{cle}` | ADMIN pour modification |

Les listes acceptent la pagination Spring (`page`, `size`, `sort`) ainsi que leurs filtres métier. Les erreurs API renvoient un corps JSON et les codes HTTP correspondants (400, 401, 403, 404, 409 ou 422).
