# RoomlyBook — Redesign Style A

Implémentation appliquée sur le projet :

- Nouvelle palette premium vert / blanc cassé dans `constants/index.ts`
- Ombres, radius et contrastes revus globalement
- `RoomCard` complètement redesignée : visuel, badge disponibilité, badge disponibilité, équipements, action de réservation
- `BookingCard` complètement redesignée : thumbnail, statut premium, informations mieux hiérarchisées
- `StatusBadge` modernisé avec icône + badge arrondi
- Écran utilisateur de choix/réservation des salles redesigné : hero, recherche, filtres, cartes modernes
- Écran liste des salles redesigné : header premium, recherche, filtres, cartes
- Écran détail salle redesigné : grand visuel, features, description, équipements, CTA
- Navigation tabs modernisée avec barre flottante arrondie
- Début d'harmonisation du formulaire de réservation : champs, CTA, cartes

Note TypeScript : le check `npx tsc --noEmit` remonte encore des erreurs déjà présentes dans le projet sur `onboarding/new-org.tsx`, `tabs/admin.tsx`, `tabs/index.tsx`, `hooks/useRooms.ts`. Elles ne sont pas liées au redesign UI.


## Correctif demandé
- Suppression provisoire des étoiles et des prix dans les cartes et le détail des salles.
- Refonte du formulaire de réservation avec header, progression, salle sélectionnée, créneaux sous forme de chips, sections séparées, résumé et bouton principal cohérent.
