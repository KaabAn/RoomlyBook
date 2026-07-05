export default {
  translation: {
    appName: 'Roomly Book',

    // ─── Navigation ──────────────────────────────────────────────────────────
    nav: {
      home:      'Accueil',
      rooms:     'Salles',
      bookings:  'Réservations',
      admin:     'Admin',
      display:   'Affichage',
      dashboard: 'Dashboard',
      plan:      'Plan',
      profile:   'Profil',
    },

    // ─── Authentification ─────────────────────────────────────────────────────
    auth: {
      loginTitle:      'Se connecter',
      loginSub:        'Accédez à votre espace',
      email:           'Adresse e-mail',
      emailPh:         'votre@email.com',
      password:        'Mot de passe',
      passwordPh:      '••••••••',
      loginBtn:        'Se connecter',
      noAccount:       'Pas encore de compte ?',
      createAccount:   'Créer un compte',
      registerTitle:   'Créer un compte',
      registerSub:     'Rejoignez la plateforme',
      fullName:        'Nom complet',
      fullNamePh:      'Ex: Mohammed Dupont',
      confirmPassword: 'Confirmer le mot de passe',
      registerBtn:     "S'inscrire",
      alreadyAccount:  'Déjà un compte ?',
      loginLink:       'Se connecter',
      passwordMismatch:'Les mots de passe ne correspondent pas.',
      weakPassword:    'Mot de passe trop court (6 caractères minimum).',
      invalidEmail:    'Adresse e-mail invalide.',
      loginError:      'Email ou mot de passe incorrect.',
      registerSuccess: 'Compte créé ! Vérifiez votre e-mail pour confirmer.',
      orContinueWith:  'Ou continuer avec',
      continueGoogle:  'Continuer avec Google',
      continueApple:   'Continuer avec Apple',
    },

    // ─── Landing (choix après connexion) ─────────────────────────────────────
    landing: {
      title:       'Réservation de salles',
      sub:         'Bienvenue — choisissez votre espace',
      admin:       'Espace Mosquée / Admin',
      adminSub:    'Gérez vos salles, réservations et statistiques',
      user:        'Espace Utilisateur',
      userSub:     'Réservez une salle dans votre mosquée',
      newOrg:      'Créer un nouvel organisme',
      joinOrg:     'Rejoindre un organisme',
      joinSub:     'Entrez le code d\'invitation fourni par votre mosquée',
      noMembership:'Vous n\'êtes membre d\'aucun organisme.',
    },

    // ─── Code d'invitation ────────────────────────────────────────────────────
    join: {
      title:          'Rejoindre un organisme',
      sub:            'Entrez le code d\'invitation fourni par les responsables',
      codePlaceholder:'Ex: AB3X9Z7K',
      joinBtn:        'Rejoindre',
      success:        'Vous avez rejoint {{name}} !',
      alreadyMember:  'Vous êtes déjà membre de cet organisme.',
      invalidCode:    'Code invalide ou organisme inactif.',
      codeRequired:   'Veuillez entrer un code d\'invitation.',
    },

    // ─── Code d'invitation (admin) ────────────────────────────────────────────
    inviteCode: {
      title:       'Code d\'invitation',
      sub:         'Partagez ce code pour permettre à vos membres de rejoindre l\'organisme',
      share:       'Partager',
      generating:  'Génération...',
      copied:      'Partagé !',
      singleUse:   'Usage unique · un nouveau code est généré à chaque partage',
    },

    // ─── Onboarding ───────────────────────────────────────────────────────────
    onboarding: {
      title:          'Nouvel organisme',
      step1:          'Informations générales',
      step2:          'Ajout des salles',
      orgType:        "Type d'organisme",
      typeMosque:     'Mosquée',
      typeAssoc:      'Association',
      typeSchool:     'École',
      typeCenter:     'Centre islamique',
      typeOther:      'Autre',
      orgName:        "Nom de l'organisme",
      orgNamePh:      'Ex: Mosquée Al-Rahman',
      address:        'Adresse',
      addressPh:      'Rechercher une adresse...',
      searching:      'Recherche en cours...',
      noResults:      'Aucun résultat',
      dupAddress:     'Cette adresse est déjà enregistrée par un autre organisme.',
      next:           'Suivant →',
      addRoomsTitle:  'Ajoutez vos salles',
      addRoomsSub:    'Au moins une salle est requise pour continuer.',
      addRoom:        'Ajouter une salle',
      finish:         'Soumettre la demande',
      minRoom:        'Ajoutez au moins une salle pour continuer.',
      roomAdded:      'Salle ajoutée',
      pendingTitle:   'Demande soumise !',
      pendingSub:     'Votre organisme est en attente de validation par un administrateur. Vous recevrez une notification dès l\'approbation.',
      backHome:       'Retour à l\'accueil',
      loginRequired:  'Vous devez être connecté pour créer un organisme.',
    },

    // ─── Superadmin ───────────────────────────────────────────────────────────
    superadmin: {
      title:         'Administration générale',
      pending:       'Organismes en attente',
      noPending:     'Aucun organisme en attente de validation.',
      approve:       'Approuver',
      reject:        'Rejeter',
      approveConfirm:'Approuver cet organisme ? Le créateur deviendra administrateur.',
      rejectConfirm: 'Rejeter cet organisme ? Son statut passera à "suspendu".',
      approved:      'Organisme approuvé.',
      rejected:      'Organisme rejeté.',
      type:          'Type',
      address:       'Adresse',
      createdAt:     'Soumis le',
    },

    // ─── Accueil utilisateur (mes organismes) ─────────────────────────────────
    userHome: {
      title:      'Mes organismes',
      sub:        'Choisissez où vous souhaitez réserver',
      search:     'Rechercher un organisme...',
      rooms:      'salles disponibles',
      choose:     'Réserver',
      noOrgs:     'Aucun organisme rejoint',
      noOrgsSub:  'Rejoignez un organisme avec un code d\'invitation',
      joinBtn:    'Rejoindre avec un code',
      typeAll:    'Tous',
      typeMosque: 'Mosquées',
      typeAssoc:  'Associations',
      typeSchool: 'Écoles',
    },

    // ─── Accueil admin ────────────────────────────────────────────────────────
    home: {
      welcome:         'Bienvenue',
      subtitle:        'Réservez une salle en quelques étapes',
      newBooking:      'Nouvelle réservation',
      upcomingBookings:'Prochaines réservations',
      seeAll:          'Voir tout',
      noUpcoming:      'Aucune réservation à venir',
    },

    // ─── Dashboard admin ──────────────────────────────────────────────────────
    dashboard: {
      title:         'Tableau de bord',
      period:        'Période',
      periodToday:   "Aujourd'hui",
      periodWeek:    'Semaine',
      periodMonth:   'Mois',
      periodYear:    'Année',
      total:         'Total',
      pending:       'En attente',
      validated:     'Validées',
      refused:       'Refusées',
      occupancy:     "Taux d'occupation",
      openRooms:     'Salles ouvertes',
      recentActivity:'Activité récente',
      noActivity:    'Aucune activité sur cette période',
    },

    // ─── Profil ───────────────────────────────────────────────────────────────
    profile: {
      title:                  'Profil',
      name:                   'Nom',
      email:                  'Email',
      switchAdmin:            'Passer en mode Admin',
      switchUser:             'Passer en mode Utilisateur',
      createOrg:              'Créer un organisme',
      logout:                 'Se déconnecter',
      version:                'Version 1.0.0',
      orgManaged:             'Organisme géré',
      orgSelected:            'Organisme sélectionné',
      inviteCode:             'Code d\'invitation',
      noName:                 'Utilisateur',
      deleteAccount:          'Supprimer mon compte',
      deleteAccountTitle:     'Supprimer le compte',
      deleteAccountMsg:       'Cette action est irréversible. Votre compte et toutes vos données seront définitivement supprimés.',
      deleteAccountAdminMsg:  'Vous êtes le seul administrateur de cet organisme. En supprimant votre compte, l\'organisme et toutes ses réservations seront également supprimés.',
    },

    // ─── Éditeur de plan ─────────────────────────────────────────────────────
    planEditor: {
      title:        'Plan des salles',
      floorAll:     'Tous',
      instructions: 'Glissez les salles pour les repositionner',
      noRooms:      "Aucune salle. Ajoutez-en depuis l'onglet Salles.",
      selected:     'Sélectionnée',
      deleteRoom:   'Supprimer',
      tapToBook:    'Appuyez sur une salle pour réserver',
    },

    // ─── Statuts ──────────────────────────────────────────────────────────────
    status: {
      pending:    'En attente',
      inProgress: 'En cours de validation',
      validated:  'Validée',
      refused:    'Refusée',
    },

    // ─── Stats ────────────────────────────────────────────────────────────────
    stats: {
      total:     'Total réservations',
      pending:   'En attente',
      available: 'Salles disponibles',
      occupancy: "Taux d'occupation",
    },

    // ─── Salles ───────────────────────────────────────────────────────────────
    rooms: {
      title:       'Salles disponibles',
      all:         'Tous',
      floor:       'Étage',
      capacity:    'Capacité',
      persons:     'personnes',
      equipment:   'Équipements',
      available:   'Disponible',
      unavailable: 'Indisponible',
      occupied:    'Occupée',
      bookThis:    'Réserver cette salle',
      upcoming:    'Réservations à venir',
    },

    // ─── Formulaire de réservation ────────────────────────────────────────────
    booking: {
      formTitle:          'Demande de réservation',
      date:               'Date',
      startTime:          'Heure de début',
      endTime:            'Heure de fin',
      purpose:            'Objet / Motif',
      purposePlaceholder: 'Ex: Cours de Coran, Conférence, Réunion...',
      association:        'Association / Organisme',
      assocPlaceholder:   'Nom de votre association',
      contactName:        'Nom du responsable',
      contactPhone:       'Téléphone',
      contactEmail:       'Email',
      notes:              'Notes complémentaires',
      notesPlaceholder:   'Besoins particuliers, nombre de participants...',
      submit:             'Soumettre la demande',
      submitting:         'Envoi en cours...',
      success:            'Demande envoyée !',
      successSub:         'Les responsables ont été notifiés. Vous recevrez une réponse par notification.',
      goToMyBookings:     'Voir mes réservations',
      conflictError:        'Ce créneau est déjà réservé.',
      timeError:            "L'heure de fin doit être après l'heure de début.",
      slotConflictTitle:    'Créneau déjà occupé',
      slotConflictSub:      'Une réservation validée couvre tout ou partie de ce créneau. Votre demande peut toujours être soumise.',
      autoConflictReason:   'Annulé automatiquement — un autre créneau concurrent a été validé.',
    },

    // ─── Mes réservations (utilisateur) ──────────────────────────────────────
    myBookings: {
      title: 'Mes réservations',
      empty: 'Aucune réservation',
      filter: {
        all:        'Tout',
        pending:    'En attente',
        inProgress: 'En cours',
        validated:  'Validées',
        refused:    'Refusées',
      },
    },

    // ─── Détail réservation ───────────────────────────────────────────────────
    detail: {
      title:        'Détail',
      room:         'Salle',
      date:         'Date',
      time:         'Horaire',
      purpose:      'Motif',
      association:  'Association',
      contact:      'Contact',
      phone:        'Téléphone',
      email:        'Email',
      notes:        'Notes',
      refuseReason: 'Motif du refus',
      validatedBy:  'Validée par',
      refusedBy:    'Refusée par',
      submittedAt:  'Demande soumise le',
    },

    // ─── Membres ─────────────────────────────────────────────────────────────
    members: {
      title:         'Membres',
      roleAdmin:     'Administrateur',
      roleMember:    'Membre',
      promote:       'Promouvoir admin',
      demote:        'Rétrograder membre',
      remove:        'Retirer',
      removeTitle:   'Retirer le membre',
      removeConfirm: '{{name}} sera retiré de l\'organisme et ne pourra plus réserver jusqu\'à ce que vous lui communiquiez un nouveau code d\'invitation.',
    },

    // ─── Administration ───────────────────────────────────────────────────────
    admin: {
      dashboard:   'Tableau de bord',
      pending:     'Demandes en attente',
      allBookings: 'Toutes les réservations',
      manageRooms: 'Gérer les salles',
      noPending:   'Aucune demande en attente',
      validate:    'Valider',
      refuse:      'Refuser',
      refuseModal: 'Motif du refus',
      openRoom:    'Ouvrir',
      closeRoom:   'Fermer',
      addRoom:     'Ajouter une salle',
      validatedMsg:'Réservation validée. Notification envoyée.',
      refusedMsg:  'Réservation refusée. Le demandeur a été notifié.',
    },

    // ─── Formulaire de salle ──────────────────────────────────────────────────
    roomForm: {
      name:            'Nom de la salle',
      namePlaceholder: 'Ex: Salle polyvalente',
      capacity:        'Capacité (personnes)',
      floor:           'Étage',
      equipment:       'Équipements (séparés par virgule)',
      equipPlaceholder:'Sono, Wifi, Climatisation...',
      openBooking:     'Ouverte à la réservation',
      add:             'Ajouter',
      edit:            'Modifier',
      addSuccess:      'Salle ajoutée avec succès.',
    },

    // ─── Affichage public ─────────────────────────────────────────────────────
    display: {
      title:   'Planning',
      week:    'Semaine',
      month:   'Mois',
      year:    'Année',
      roomMap: 'Plan des salles',
      today:   "Aujourd'hui",
      legend: {
        available:   'Disponible',
        occupied:    'Occupée',
        unavailable: 'Indisponible',
      },
    },

    // ─── Commun ───────────────────────────────────────────────────────────────
    common: {
      cancel:  'Annuler',
      save:    'Enregistrer',
      delete:  'Supprimer',
      back:    'Retour',
      loading: 'Chargement...',
      error:   'Une erreur est survenue',
      retry:   'Réessayer',
      by:      'par',
      on:      'le',
      from:    'de',
      to:      'à',
      confirm: 'Confirmer',
      yes:     'Oui',
      no:      'Non',
    },
  },
}
