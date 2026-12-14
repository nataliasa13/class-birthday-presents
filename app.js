(() => {
  'use strict';

  const STORAGE_PIN_KEY = 'class_birthday_pin_v1';
  const STORAGE_PROFILE_KEY = 'class_birthday_profile_v1';
  const STORAGE_LANG_KEY = 'class_birthday_lang_v1';
  const POLL_INTERVAL_MS = 30000;
  const CLASS_CODE_MIN_LENGTH = 6;
  const CLASS_CODE_MAX_LENGTH = 60;

  const I18N = {
    es: {
      pageTitle: 'Bote de Cumples · Clase',
      configTitle: 'Falta configurar Supabase',
      configDesc: 'Abre el archivo config.js y rellena tu SUPABASE_URL y SUPABASE_ANON_KEY siguiendo las instrucciones del README.md.',
      lockTitle: 'Cumples de la Clase',
      lockIntroCode: 'Espacio privado para familias. Introduce el código secreto de la clase para continuar.',
      lockIntroLink: 'Introduce el nombre de tu peque y tu nombre para entrar.',
      classCodeLabel: 'Código de la clase',
      classCodePlaceholder: 'Ej. mi-clase-2026',
      profileChildLabel: 'Nombre de tu peque (e inicial)',
      profileChildHint: 'Te mostraremos sus cumpleaños y lo que le falta por pagar.',
      profileParentLabel: 'Tu nombre',
      profileParentHint: 'Quedará registrado cuando marques un Bizum como pagado.',
      childPlaceholder: 'Ej. Sofía R.',
      parentPlaceholder: 'Ej. Laura',
      enterBtn: 'Entrar',
      checkingBtn: 'Comprobando…',
      privacyNote: '🔒 Por privacidad de los peques, usa siempre solo el nombre e inicial del apellido.',
      brandTitle: 'Cumples de Clase',
      brandSubtitle: 'Botes y asistencia',
      newBirthdayBtn: '+ Nuevo cumple',
      chooseBirthday: 'Elige el cumpleaños',
      refreshBtn: 'Actualizar',
      noBirthdaysOpt: 'Sin cumpleaños todavía',
      emptyBirthdaysTitle: 'Todavía no hay cumples creados',
      emptyBirthdaysDesc: 'Cualquier familia puede añadir el primer cumpleaños pulsando en + Nuevo cumple.',
      statusActive: 'Activo',
      statusPast: 'Pasado',
      birthdayOf: 'Cumple de {name}',
      potLabel: 'Por peque',
      organizerLabel: 'Encargado del bote',
      organizerShort: 'Encargado',
      copyPhone: 'Copiar teléfono',
      copiedBtn: '¡Copiado!',
      potProgress: 'Progreso del bote',
      progressText: '{paid} de {total} Bizums ({pct}%)',
      statTotal: 'Apuntados',
      statParty: 'A la fiesta',
      statGift: 'En regalo',
      statCollected: 'Recaudado',
      jointOrganizerStats: '{paid}/{total} Bizums · {amount} recaudados',
      formTitle: 'Apuntar o cambiar a mi peque',
      formDesc: 'Si ya está en la lista, escribe el mismo nombre para actualizar su asistencia o marcar el Bizum.',
      childNameLabel: 'Nombre e inicial del apellido',
      childNameHint: 'Solo nombre e inicial por privacidad (sin apellidos completos).',
      attendsPartyQ: '¿Va a la fiesta?',
      attendsPartyHint: 'Confirma si asistirá a la celebración',
      joinsGiftQ: '¿Participa en el regalo ({amount})?',
      joinsGiftHint: 'Se suma al bote conjunto de la clase',
      bizumDoneQ: 'Ya he hecho el Bizum',
      bizumDoneHint: 'Márcalo solo cuando ya hayas enviado el importe',
      saveResponseBtn: 'Guardar respuesta',
      savingBtn: 'Guardando…',
      classListTitle: 'Lista de la clase',
      loadingList: 'Cargando lista…',
      emptyParticipants: 'Aún no se ha apuntado ningún peque. ¡Sé el primero arriba!',
      kidSingular: '1 peque apuntado',
      kidPlural: '{n} peques apuntados',
      badgePartyGift: 'Va a la fiesta',
      badgePartyOnly: 'Solo fiesta',
      badgeGiftOnly: 'Solo regalo',
      badgeNotGoing: 'No asiste',
      badgeBizumOk: 'Bizum OK',
      badgeBizumPending: 'Pendiente Bizum',
      markedBy: 'Marcado por {name}',
      btnPaid: '✓ Pagado',
      btnMarkBizum: 'Marcar Bizum',
      myChildKicker: 'Mi peque',
      pendingLabel: 'pendientes',
      myChildEmpty: 'Todavía no está apuntado a ningún cumple.',
      myChildNone: 'Aún no está apuntado a ningún cumple.',
      myChildAllGoodOne: '¡Todo al día! Está apuntado a 1 cumple.',
      myChildAllGoodMany: '¡Todo al día! Está apuntado a {n} cumples.',
      myChildFilterUpcoming: 'Próximos',
      myChildFilterPending: 'Pendientes',
      myChildFilterPast: 'Pasados',
      myChildEmptyUpcoming: 'No tiene próximos cumples apuntados.',
      myChildEmptyPending: '¡Sin Bizums pendientes!',
      myChildEmptyPast: 'Todavía no tiene cumples pasados.',
      myChildPendingOne: 'Le falta 1 Bizum por un total de {total}.',
      myChildPendingMany: 'Le faltan {n} Bizums por un total de {total}.',
      myChildLoadError: 'No se pudo cargar el resumen.',
      navBirthdays: 'Cumples',
      navMyChild: 'Mi peque',
      modalTitle: 'Nuevo cumpleaños',
      modalSubtitle: 'Cualquier familia de la clase puede darlo de alta',
      newChildLabel: 'Cumpleañero (nombre e inicial)',
      newChildPlaceholder: 'Ej. Mateo G.',
      newDateLabel: 'Fecha',
      newAmountLabel: 'Importe (€)',
      newOrganizerLabel: 'Padre/madre encargado',
      newOrganizerPlaceholder: 'Ej. Laura (mamá de Sofía)',
      newPhoneLabel: 'Teléfono de Bizum',
      newPhonePlaceholder: 'Ej. 612 345 678',
      newNotesLabel: 'Lugar / notas breves (opcional)',
      newNotesPlaceholder: 'Ej. Parque Central, 17:30h. Avisad alergias.',
      cancelBtn: 'Cancelar',
      createBirthdayBtn: 'Crear cumple',
      creatingBtn: 'Creando…',
      errEnterCode: 'Introduce el código de la clase.',
      errWrongCode: 'Código incorrecto. Revisa el PIN de la clase.',
      errConnect: 'No se pudo conectar con Supabase. Revisa tu conexión.',
      errClassNotFound: 'Esta clase no existe. Revisa el código.',
      errCodeLength: 'El código de la clase debe tener entre 6 y 60 caracteres.',
      confirmCreateClass: 'La clase "{code}" no existe todavía. ¿Quieres crearla? Empezará vacía y cualquiera que tenga este código podrá entrar.',
      createClassTitle: 'Crear clase nueva',
      createClassOk: 'Crear clase',
      removeChildTitle: 'Quitar peque',
      deleteBirthdayTitle: 'Borrar cumpleaños',
      errCodeChanged: 'El código de la clase ha cambiado. Introdúcelo de nuevo.',
      errChildRequired: 'Escribe el nombre de tu peque (ej. Sofía R.).',
      errParentRequired: 'Escribe tu nombre (ej. Laura). Así sabremos quién marca los pagos.',
      errRequiredFields: 'Rellena todos los campos obligatorios.',
      errSaveResponse: 'No se pudo guardar la respuesta.',
      errCreateBirthday: 'No se pudo crear el cumpleaños.',
      toastLoadBirthdaysErr: 'Error al cargar los cumpleaños',
      toastLoadListErr: 'No se pudo actualizar la lista',
      toastUpdated: 'Datos actualizados',
      toastPhoneCopied: 'Teléfono {phone} copiado',
      shareBtn: 'Compartir',
      shareText: 'Entra en los cumples de la clase',
      toastShareCopied: 'Enlace copiado',
      toastShareError: 'No se pudo copiar el enlace',
      toastCopyFail: 'No se pudo copiar automáticamente',
      toastEditing: 'Editando a {name}',
      toastBizumPaid: 'Bizum de {name} marcado como pagado',
      toastBizumPending: 'Bizum de {name} marcado como pendiente',
      toastBizumErr: 'No se pudo cambiar el estado del Bizum',
      toastParticipantUpdated: '¡Datos de {name} actualizados!',
      toastParticipantAdded: '¡{name} apuntado correctamente!',
      toastBirthdayCreated: '¡Cumple de {name} creado!',
      toastBirthdayUnavailable: 'Este cumple ya no está disponible',
      sharedWith: 'Fiesta conjunta con {names}',
      potGiftQ: '¿Participa en el regalo de {child} ({amount})?',
      potPaidQ: 'Ya he hecho el Bizum de {child}',
      newJoinLabel: '¿Es parte de una fiesta conjunta?',
      newJoinHint: 'Si varios niños celebran juntos, elige esa fiesta para compartir la misma fecha y apuntarse una vez.',
      joinNo: 'No, fiesta propia',
      joinYes: 'Fiesta conjunta de {name} ({date})',
      pendingModalTitleOne: '¡Tienes 1 Bizum pendiente!',
      pendingModalTitleMany: '¡Tienes {n} Bizums pendientes!',
      pendingModalTitle: '¡Tienes Bizums pendientes!',
      pendingModalTextOne: 'Te falta hacer 1 Bizum por un total de {total}.',
      pendingModalTextMany: 'Te faltan {n} Bizums por un total de {total}.',
      pendingModalGoBtn: 'Ver en Mi peque',
      pendingModalCloseBtn: 'Ahora no',
      addAnotherChildBtn: '+ Añadir otro cumpleañero',
      potNoGift: 'Sin regalo',
      editBirthdayBtn: 'Editar',
      editModalTitle: 'Editar cumpleaños',
      saveEditBtn: 'Guardar cambios',
      deleteBirthdayBtn: 'Borrar cumpleaños',
      confirmDeleteEvent: '¿Borrar este cumpleaños? Se borrarán también los Bizums y asistencias apuntados. No se puede deshacer.',
      toastBirthdayUpdated: 'Cumpleaños actualizado',
      toastBirthdayDeleted: 'Cumpleaños borrado',
      errDeleteBirthday: 'No se pudo borrar el cumpleaños.',
      errUpdateBirthday: 'No se pudieron guardar los cambios.',
      filterAll: 'Todos',
      filterPending: 'Bizum pendiente',
      bdayFilterActive: 'Próximos',
      bdayFilterPast: 'Pasados',
      bdayFilterAll: 'Todos',
      pickerTitle: 'Elige un cumpleaños',
      pickerSearchPlaceholder: 'Buscar por nombre o fecha',
      pickerEmpty: 'No hay cumpleaños con ese texto.',
      noBirthdaysInFilter: 'No hay cumples en este filtro',
      filterNoneLeft: 'Nadie tiene el Bizum pendiente. ¡Todo al día! 🎉',
      removeParticipantBtn: 'Quitar',
      confirmRemoveParticipant: '¿Quitar a {name} de la lista? Si es fiesta conjunta, se quitará de todos sus cumpleaños.',
      toastParticipantRemoved: '{name} quitado de la lista',
      toastRemoveErr: 'No se pudo quitar de la lista.',
      birthdayChildHeader: 'Cumpleañero {n}',
      removeChildBtn: 'Quitar',
      toastJointBirthdayCreated: 'Fiesta conjunta de {names} creada',
      copyStatus: 'Copiar estado',
      copyList: 'Copiar lista',
      copyMyChildSummary: 'Copiar resumen',
      toastStatusCopied: 'Estado copiado',
      toastMyChildCopied: 'Resumen copiado',
      toastNothingToCopy: 'No hay nada que copiar todavía',
      toastPendingBizumsOne: 'Tienes 1 Bizum pendiente ({total}). Mira «Mi peque».',
      toastPendingBizumsMany: 'Tienes {n} Bizums pendientes ({total}). Mira «Mi peque».',
      statusTextHeader: 'Cumple de {name} · {date}',
      statusTextState: 'Estado: {status}',
      statusTextPot: 'Bote: {amount} · Encargado: {organizer} · Tel: {phone}',
      statusTextPotsTitle: 'Botes:',
      statusTextPotLine: '· {child}: {amount} · Encargado: {organizer} · Tel: {phone}',
      statusTextNotes: 'Notas: {notes}',
      statusTextBizums: 'Bizums: {paid} de {total} pagados ({collected} / {target})',
      statusTextCounts: 'Apuntados: {signed} · A la fiesta: {party} · En regalo: {gift}',
      statusTextPendingTitle: 'Pendientes de Bizum:',
      statusTextPendingNone: 'Pendientes de Bizum: ninguno',
      statusTextPendingLine: '· {child}',
      statusTextPendingLineJoint: '· {child} → bote de {birthdayChild} ({amount})',
      statusTextPaidTitle: 'Pagados:',
      statusTextPaidLine: '· {child}{marked}',
      statusTextPaidLineJoint: '· {child} → bote de {birthdayChild} ({amount}){marked}',
      statusTextMarkedBy: ' (marcado por {name})',
      statusTextUpdated: 'Actualizado: {when}',
      myChildStatusHeader: 'Resumen de {name}',
      myChildStatusNone: 'Aún no está apuntado a ningún cumple.',
      myChildStatusAllGood: 'Todo al día. Apuntado a {n} cumple(s).',
      myChildStatusPending: 'Le faltan {n} Bizum(s) ({total}).',
      myChildStatusNoGift: 'Sin regalo',
      myChildStatusBizumOk: 'Bizum OK ({amount})',
      myChildStatusBizumPending: 'Pendiente Bizum ({amount}) · Tel: {phone}',
      myChildStatusPartyYes: 'Va a la fiesta',
      myChildStatusPartyNo: 'No va a la fiesta',
      myChildStatusLine: '· Cumple de {name} ({date}, {status})',
      myChildStatusOrganizer: '  Encargado: {organizer}'
    },
    en: {
      pageTitle: 'Class Birthdays · Gift Pot',
      configTitle: 'Supabase setup missing',
      configDesc: 'Open config.js and fill in your SUPABASE_URL and SUPABASE_ANON_KEY following README.md.',
      lockTitle: 'Class Birthdays',
      lockIntroCode: 'Private space for class families. Enter the class code to continue.',
      lockIntroLink: 'Enter your child’s name and your name to continue.',
      classCodeLabel: 'Class code',
      classCodePlaceholder: 'e.g. my-class-2026',
      profileChildLabel: 'Your child’s name (& initial)',
      profileChildHint: 'We will show their birthdays and any pending Bizum payments.',
      profileParentLabel: 'Your name',
      profileParentHint: 'Recorded when you mark a Bizum as paid.',
      childPlaceholder: 'e.g. Sofía R.',
      parentPlaceholder: 'e.g. Laura',
      enterBtn: 'Enter',
      checkingBtn: 'Checking…',
      privacyNote: '🔒 For children’s privacy, please only use first name and last initial.',
      brandTitle: 'Class Birthdays',
      brandSubtitle: 'Gifts & RSVP',
      newBirthdayBtn: '+ New birthday',
      chooseBirthday: 'Select birthday',
      refreshBtn: 'Refresh',
      noBirthdaysOpt: 'No birthdays yet',
      emptyBirthdaysTitle: 'No birthdays created yet',
      emptyBirthdaysDesc: 'Any family can add the first birthday by tapping + New birthday.',
      statusActive: 'Active',
      statusPast: 'Past',
      birthdayOf: '{name}’s Birthday',
      potLabel: 'Per child',
      organizerLabel: 'Gift organizer',
      organizerShort: 'Organizer',
      copyPhone: 'Copy phone',
      copiedBtn: 'Copied!',
      potProgress: 'Gift pot progress',
      progressText: '{paid} of {total} Bizums ({pct}%)',
      statTotal: 'Signed up',
      statParty: 'Attending',
      statGift: 'In gift',
      statCollected: 'Collected',
      jointOrganizerStats: '{paid}/{total} Bizums · {amount} collected',
      formTitle: 'Sign up or update my child',
      formDesc: 'If already on the list, enter the same name to update attendance or mark Bizum.',
      childNameLabel: 'First name & last initial',
      childNameHint: 'First name and initial only for privacy (no full surnames).',
      attendsPartyQ: 'Attending the party?',
      attendsPartyHint: 'Confirm if they will come to the celebration',
      joinsGiftQ: 'Joining the group gift ({amount})?',
      joinsGiftHint: 'Joins the shared class gift pot',
      bizumDoneQ: 'I already sent the Bizum',
      bizumDoneHint: 'Only check this once you have sent the payment',
      saveResponseBtn: 'Save response',
      savingBtn: 'Saving…',
      classListTitle: 'Class list',
      loadingList: 'Loading list…',
      emptyParticipants: 'No children signed up yet. Be the first above!',
      kidSingular: '1 child signed up',
      kidPlural: '{n} children signed up',
      badgePartyGift: 'Attending',
      badgePartyOnly: 'Party only',
      badgeGiftOnly: 'Gift only',
      badgeNotGoing: 'Not attending',
      badgeBizumOk: 'Bizum OK',
      badgeBizumPending: 'Bizum pending',
      markedBy: 'Marked by {name}',
      btnPaid: '✓ Paid',
      btnMarkBizum: 'Mark Bizum',
      myChildKicker: 'My child',
      pendingLabel: 'pending',
      myChildEmpty: 'Not signed up for any birthday yet.',
      myChildNone: 'Not signed up for any birthday yet.',
      myChildAllGoodOne: 'All caught up! Signed up for 1 birthday.',
      myChildAllGoodMany: 'All caught up! Signed up for {n} birthdays.',
      myChildFilterUpcoming: 'Upcoming',
      myChildFilterPending: 'Pending',
      myChildFilterPast: 'Past',
      myChildEmptyUpcoming: 'No upcoming birthdays signed up.',
      myChildEmptyPending: 'No pending Bizums!',
      myChildEmptyPast: 'No past birthdays yet.',
      myChildPendingOne: '1 Bizum pending for a total of {total}.',
      myChildPendingMany: '{n} Bizums pending for a total of {total}.',
      myChildLoadError: 'Could not load summary.',
      navBirthdays: 'Birthdays',
      navMyChild: 'My child',
      modalTitle: 'New birthday',
      modalSubtitle: 'Any class family can add a birthday',
      newChildLabel: 'Birthday child (name & initial)',
      newChildPlaceholder: 'e.g. Mateo G.',
      newDateLabel: 'Date',
      newAmountLabel: 'Amount (€)',
      newOrganizerLabel: 'Organizer parent',
      newOrganizerPlaceholder: 'e.g. Laura (Sofía’s mum)',
      newPhoneLabel: 'Bizum phone',
      newPhonePlaceholder: 'e.g. 612 345 678',
      newNotesLabel: 'Place / short notes (optional)',
      newNotesPlaceholder: 'e.g. Central Park, 5:30pm. Let us know about allergies.',
      cancelBtn: 'Cancel',
      createBirthdayBtn: 'Create birthday',
      creatingBtn: 'Creating…',
      errEnterCode: 'Enter the class code.',
      errWrongCode: 'Incorrect code. Check the class PIN.',
      errConnect: 'Could not connect to Supabase. Check your connection.',
      errClassNotFound: 'This class does not exist. Check the code.',
      errCodeLength: 'The class code must be between 6 and 60 characters.',
      confirmCreateClass: 'The class "{code}" does not exist yet. Do you want to create it? It will start empty, and anyone with this code will be able to enter.',
      createClassTitle: 'Create new class',
      createClassOk: 'Create class',
      removeChildTitle: 'Remove child',
      deleteBirthdayTitle: 'Delete birthday',
      errCodeChanged: 'The class code has changed. Please enter it again.',
      errChildRequired: 'Enter your child’s name (e.g. Sofía R.).',
      errParentRequired: 'Enter your name (e.g. Laura) so everyone knows who marked payments.',
      errRequiredFields: 'Please fill in all required fields.',
      errSaveResponse: 'Could not save response.',
      errCreateBirthday: 'Could not create birthday.',
      toastLoadBirthdaysErr: 'Error loading birthdays',
      toastLoadListErr: 'Could not refresh the list',
      toastUpdated: 'Data refreshed',
      toastPhoneCopied: 'Phone {phone} copied',
      shareBtn: 'Share',
      shareText: 'Join the class birthdays',
      toastShareCopied: 'Link copied',
      toastShareError: 'Could not copy the link',
      toastCopyFail: 'Could not copy automatically',
      toastEditing: 'Editing {name}',
      toastBizumPaid: '{name}’s Bizum marked as paid',
      toastBizumPending: '{name}’s Bizum marked as pending',
      toastBizumErr: 'Could not update Bizum status',
      toastParticipantUpdated: '{name}’s details updated!',
      toastParticipantAdded: '{name} signed up!',
      toastBirthdayCreated: '{name}’s birthday created!',
      toastBirthdayUnavailable: 'This birthday is no longer available',
      sharedWith: 'Joint party with {names}',
      potGiftQ: 'Joining the gift for {child} ({amount})?',
      potPaidQ: 'I already sent the Bizum for {child}',
      newJoinLabel: 'Is it part of a joint party?',
      newJoinHint: 'If several children celebrate together, pick that party to share the same date and sign up once.',
      joinNo: 'No, separate party',
      joinYes: 'Joint party of {name} ({date})',
      pendingModalTitleOne: 'You have 1 pending Bizum!',
      pendingModalTitleMany: 'You have {n} pending Bizums!',
      pendingModalTitle: 'Pending Bizums!',
      pendingModalTextOne: 'You have 1 pending Bizum for a total of {total}.',
      pendingModalTextMany: 'You have {n} pending Bizums for a total of {total}.',
      pendingModalGoBtn: 'View in My child',
      pendingModalCloseBtn: 'Not now',
      addAnotherChildBtn: '+ Add another birthday child',
      potNoGift: 'No gift',
      editBirthdayBtn: 'Edit',
      editModalTitle: 'Edit birthday',
      saveEditBtn: 'Save changes',
      deleteBirthdayBtn: 'Delete birthday',
      confirmDeleteEvent: 'Delete this birthday? Its Bizums and attendance will also be deleted. This cannot be undone.',
      toastBirthdayUpdated: 'Birthday updated',
      toastBirthdayDeleted: 'Birthday deleted',
      errDeleteBirthday: 'The birthday could not be deleted.',
      errUpdateBirthday: 'The changes could not be saved.',
      filterAll: 'All',
      filterPending: 'Bizum pending',
      bdayFilterActive: 'Upcoming',
      bdayFilterPast: 'Past',
      bdayFilterAll: 'All',
      pickerTitle: 'Choose a birthday',
      pickerSearchPlaceholder: 'Search by name or date',
      pickerEmpty: 'No birthdays match.',
      noBirthdaysInFilter: 'No birthdays in this filter',
      filterNoneLeft: 'No one has a pending Bizum. All done! 🎉',
      removeParticipantBtn: 'Remove',
      confirmRemoveParticipant: 'Remove {name} from the list? In a joint party, they will be removed from all its birthdays.',
      toastParticipantRemoved: '{name} removed from the list',
      toastRemoveErr: 'The child could not be removed from the list.',
      birthdayChildHeader: 'Birthday child {n}',
      removeChildBtn: 'Remove',
      toastJointBirthdayCreated: 'Joint party for {names} created',
      copyStatus: 'Copy status',
      copyList: 'Copy list',
      copyMyChildSummary: 'Copy summary',
      toastStatusCopied: 'Status copied',
      toastMyChildCopied: 'Summary copied',
      toastNothingToCopy: 'Nothing to copy yet',
      toastPendingBizumsOne: 'You have 1 pending Bizum ({total}). Check “My child”.',
      toastPendingBizumsMany: 'You have {n} pending Bizums ({total}). Check “My child”.',
      statusTextHeader: '{name}’s birthday · {date}',
      statusTextState: 'Status: {status}',
      statusTextPot: 'Pot: {amount} · Organizer: {organizer} · Tel: {phone}',
      statusTextPotsTitle: 'Pots:',
      statusTextPotLine: '· {child}: {amount} · Organizer: {organizer} · Tel: {phone}',
      statusTextNotes: 'Notes: {notes}',
      statusTextBizums: 'Bizums: {paid} of {total} paid ({collected} / {target})',
      statusTextCounts: 'Signed up: {signed} · Party: {party} · Gift: {gift}',
      statusTextPendingTitle: 'Pending Bizums:',
      statusTextPendingNone: 'Pending Bizums: none',
      statusTextPendingLine: '· {child}',
      statusTextPendingLineJoint: '· {child} → {birthdayChild}’s pot ({amount})',
      statusTextPaidTitle: 'Paid:',
      statusTextPaidLine: '· {child}{marked}',
      statusTextPaidLineJoint: '· {child} → {birthdayChild}’s pot ({amount}){marked}',
      statusTextMarkedBy: ' (marked by {name})',
      statusTextUpdated: 'Updated: {when}',
      myChildStatusHeader: 'Summary for {name}',
      myChildStatusNone: 'Not signed up for any birthday yet.',
      myChildStatusAllGood: 'All caught up. Signed up for {n} birthday(s).',
      myChildStatusPending: '{n} Bizum(s) pending ({total}).',
      myChildStatusNoGift: 'No gift',
      myChildStatusBizumOk: 'Bizum OK ({amount})',
      myChildStatusBizumPending: 'Bizum pending ({amount}) · Tel: {phone}',
      myChildStatusPartyYes: 'Attending party',
      myChildStatusPartyNo: 'Not attending party',
      myChildStatusLine: '· {name}’s birthday ({date}, {status})',
      myChildStatusOrganizer: '  Organizer: {organizer}'
    }
  };

  // Estado de la aplicación
  const state = {
    supabase: null,
    lang: localStorage.getItem(STORAGE_LANG_KEY) === 'en' ? 'en' : 'es',
    pin: '',
    urlPin: null,
    birthdays: [],
    selectedBirthdayId: null,
    participants: [],
    eventParticipants: [],
    childSummary: [],
    myChildFilter: 'upcoming',
    activeTab: 'birthdays',
    pollTimer: null,
    toastTimer: null,
    announcePendingOnEnter: false,
    listFilter: 'all',
    pickerTab: 'active',
    editingEventId: null,
    removedBirthdayIds: []
  };

  // Referencias al DOM
  const els = {
    configWarning: document.getElementById('config-warning'),
    lockScreen: document.getElementById('lock-screen'),
    appShell: document.getElementById('app-shell'),

    pinForm: document.getElementById('pin-form'),
    pinField: document.getElementById('pin-field'),
    lockIntro: document.getElementById('lock-intro'),
    pinInput: document.getElementById('pin-input'),
    profileChildInput: document.getElementById('profile-child-input'),
    profileParentInput: document.getElementById('profile-parent-input'),
    pinError: document.getElementById('pin-error'),
    pinSubmit: document.getElementById('pin-submit'),

    btnNewBirthday: document.getElementById('btn-new-birthday'),
    btnLang: document.getElementById('btn-lang'),
    btnLangLock: document.getElementById('btn-lang-lock'),
    btnShare: document.getElementById('btn-share'),
    viewBirthdays: document.getElementById('view-birthdays'),
    viewMyChild: document.getElementById('view-my-child'),
    tabBirthdays: document.getElementById('tab-birthdays'),
    tabMyChild: document.getElementById('tab-my-child'),
    navPendingBadge: document.getElementById('nav-pending-badge'),

    myChildCard: document.getElementById('my-child-card'),
    myChildName: document.getElementById('my-child-name'),
    myChildSummaryText: document.getElementById('my-child-summary-text'),
    myChildPendingBox: document.getElementById('my-child-pending-box'),
    myChildPendingCount: document.getElementById('my-child-pending-count'),
    myChildList: document.getElementById('my-child-list'),
    myChildEmpty: document.getElementById('my-child-empty'),

    birthdaySelect: document.getElementById('birthday-select'),
    btnOpenPicker: document.getElementById('btn-open-picker'),
    pickerText: document.getElementById('picker-trigger-text'),
    pickerModal: document.getElementById('picker-modal'),
    pickerSearch: document.getElementById('picker-search'),
    btnPickerTabActive: document.getElementById('btn-picker-tab-active'),
    btnPickerTabPast: document.getElementById('btn-picker-tab-past'),
    pickerList: document.getElementById('picker-list'),
    pickerEmpty: document.getElementById('picker-empty'),
    btnClosePicker: document.getElementById('btn-close-picker'),
    emptyBirthdays: document.getElementById('empty-birthdays'),
    birthdayContent: document.getElementById('birthday-content'),

    summaryStatus: document.getElementById('summary-status'),
    summaryChild: document.getElementById('summary-child'),
    summaryDate: document.getElementById('summary-date'),
    summaryAmount: document.getElementById('summary-amount'),
    summaryNotes: document.getElementById('summary-notes'),
    summaryOrganizer: document.getElementById('summary-organizer'),
    summaryPhone: document.getElementById('summary-phone'),
    singleOrganizerBox: document.getElementById('single-organizer-box'),
    jointOrganizersBox: document.getElementById('joint-organizers-box'),
    btnCopyPhone: document.getElementById('btn-copy-phone'),
    btnCopyStatus: document.getElementById('btn-copy-status'),
    btnMyChildFilterUpcoming: document.getElementById('btn-my-child-filter-upcoming'),
    btnMyChildFilterPending: document.getElementById('btn-my-child-filter-pending'),
    btnMyChildFilterPast: document.getElementById('btn-my-child-filter-past'),

    progressLabel: document.getElementById('progress-label'),
    progressBarContainer: document.getElementById('progress-bar-container'),
    progressFill: document.getElementById('progress-fill'),

    statTotal: document.getElementById('stat-total'),
    statParty: document.getElementById('stat-party'),
    statGift: document.getElementById('stat-gift'),
    statCollected: document.getElementById('stat-collected'),

    participantForm: document.getElementById('participant-form'),
    btnOpenForm: document.getElementById('btn-open-form'),
    participantModal: document.getElementById('participant-modal'),
    btnCloseParticipant: document.getElementById('btn-close-participant'),
    childNameInput: document.getElementById('child-name-input'),
    toggleParty: document.getElementById('toggle-party'),
    potsContainer: document.getElementById('pots-container'),
    summaryShared: document.getElementById('summary-shared'),
    participantError: document.getElementById('participant-error'),
    participantSubmit: document.getElementById('participant-submit'),

    listSubtitle: document.getElementById('list-subtitle'),
    participantsLoading: document.getElementById('participants-loading'),
    participantsEmpty: document.getElementById('participants-empty'),
    participantsList: document.getElementById('participants-list'),

    adminModal: document.getElementById('admin-modal'),
    adminForm: document.getElementById('admin-form'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    btnCancelModal: document.getElementById('btn-cancel-modal'),
    newEventDate: document.getElementById('new-event-date'),
    newChildrenList: document.getElementById('new-children-list'),
    btnAddBirthdayChild: document.getElementById('btn-add-birthday-child'),
    newNotes: document.getElementById('new-notes'),
    adminError: document.getElementById('admin-error'),
    adminSubmit: document.getElementById('admin-submit'),
    adminModalTitle: document.getElementById('admin-modal-title'),
    btnDeleteEvent: document.getElementById('btn-delete-event'),
    btnEditBirthday: document.getElementById('btn-edit-birthday'),
    btnFilterAll: document.getElementById('btn-filter-all'),
    btnFilterPending: document.getElementById('btn-filter-pending'),
    pendingModal: document.getElementById('pending-bizum-modal'),
    pendingModalTitle: document.getElementById('pending-modal-title'),
    pendingModalText: document.getElementById('pending-modal-text'),
    pendingModalList: document.getElementById('pending-modal-list'),
    confirmModal: document.getElementById('confirm-modal'),
    confirmIcon: document.getElementById('confirm-modal-icon'),
    confirmTitle: document.getElementById('confirm-modal-title'),
    confirmText: document.getElementById('confirm-modal-text'),
    btnConfirmOk: document.getElementById('btn-confirm-ok'),
    btnConfirmCancel: document.getElementById('btn-confirm-cancel'),
    btnPendingGo: document.getElementById('btn-pending-go'),
    btnPendingClose: document.getElementById('btn-pending-close'),

    toast: document.getElementById('toast')
  };

  // ---------- Idioma (ES / EN) ----------

  function t(key, vars = {}) {
    const dict = I18N[state.lang] || I18N.es;
    let text = dict[key] ?? I18N.es[key] ?? key;
    Object.keys(vars).forEach((k) => {
      text = text.replaceAll(`{${k}}`, String(vars[k]));
    });
    return text;
  }

  function getLocale() {
    return state.lang === 'en' ? 'en-GB' : 'es-ES';
  }

  const FLAG_SVG = {
    en: '<svg class="flag-icon" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#012169"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" stroke-width="8"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" stroke-width="5"/><path d="M30 0 V40 M0 20 H60" stroke="#fff" stroke-width="12"/><path d="M30 0 V40 M0 20 H60" stroke="#C8102E" stroke-width="7"/></svg>',
    es: '<svg class="flag-icon" viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#AA151B"/><rect y="10" width="60" height="20" fill="#F1BF00"/></svg>',
  };

  function langToggleHtml(targetLang) {
    const label = targetLang === 'en' ? 'EN' : 'ES';
    return `${FLAG_SVG[targetLang]}<span>${label}</span>`;
  }

  function applyLanguage(lang) {
    state.lang = lang === 'en' ? 'en' : 'es';
    localStorage.setItem(STORAGE_LANG_KEY, state.lang);
    document.documentElement.lang = state.lang;
    document.title = t('pageTitle');

    const toggleHtml = state.lang === 'es' ? langToggleHtml('en') : langToggleHtml('es');
    if (els.btnLang) els.btnLang.innerHTML = toggleHtml;
    if (els.btnLangLock) els.btnLangLock.innerHTML = toggleHtml;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });

    els.lockIntro.textContent = state.urlPin ? t('lockIntroLink') : t('lockIntroCode');

    if (state.pin) {
      renderBirthdaySelector(state.selectedBirthdayId);
      renderSummaryCard();
      renderPotToggles(collectGifts());
      renderStatsAndProgress();
      renderParticipantsList();
      renderChildSummary();
    }
  }

  function toggleLanguage() {
    applyLanguage(state.lang === 'es' ? 'en' : 'es');
  }

  // ---------- Utilidades ----------

  function isConfigured() {
    const cfg = window.APP_CONFIG;
    return Boolean(
      cfg &&
      cfg.SUPABASE_URL &&
      cfg.SUPABASE_ANON_KEY &&
      !cfg.SUPABASE_URL.includes('TU-PROYECTO') &&
      !cfg.SUPABASE_ANON_KEY.includes('TU_SUPABASE_ANON_KEY')
    );
  }

  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    const formatted = Number.isInteger(num)
      ? num.toString()
      : num.toLocaleString(getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${formatted} €`;
  }

  function formatDateLong(isoDate) {
    if (!isoDate) return '—';
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString(getLocale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  function formatDateShort(isoDate) {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString(getLocale(), {
      day: '2-digit',
      month: 'short'
    });
  }

  function todayIsoLocal() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split('T')[0];
  }

  function formatUpdatedAt(date = new Date()) {
    return date.toLocaleString(getLocale(), {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function buildBirthdayStatusText() {
    const b = getSelectedBirthday();
    if (!b) return '';

    const siblings = getSiblings(b);
    const isJoint = siblings.length > 1;
    const rows = isJoint ? state.eventParticipants || [] : state.participants || [];
    const byId = new Map(siblings.map((s) => [s.id, s]));

    const uniqueKids = new Map();
    rows.forEach((r) => {
      const key = (r.child_name || '').trim().toLowerCase();
      if (!key) return;
      if (!uniqueKids.has(key)) {
        uniqueKids.set(key, { child_name: r.child_name, attends_party: r.attends_party });
      } else if (r.attends_party) {
        uniqueKids.get(key).attends_party = true;
      }
    });

    const giftRows = rows.filter((r) => r.joins_gift);
    const paid = giftRows.filter((r) => r.bizum_paid);
    const pending = giftRows.filter((r) => !r.bizum_paid);
    const paidCount = paid.length;
    const giftCount = giftRows.length;

    let collected = 0;
    let target = 0;
    giftRows.forEach((r) => {
      const sib = byId.get(r.birthday_id) || b;
      const amount = Number(sib.amount_per_child || 0);
      target += amount;
      if (r.bizum_paid) collected += amount;
    });

    const signed = uniqueKids.size;
    const partyCount = Array.from(uniqueKids.values()).filter((k) => k.attends_party).length;
    const names = formatNamesList(siblings.map((s) => s.child_name));
    const statusLabel = b.is_active ? t('statusActive') : t('statusPast');

    const lines = [
      t('statusTextHeader', { name: names, date: formatDateLong(b.event_date) }),
      t('statusTextState', { status: statusLabel })
    ];

    if (isJoint) {
      lines.push(t('statusTextPotsTitle'));
      siblings.forEach((sib) => {
        lines.push(
          t('statusTextPotLine', {
            child: sib.child_name,
            amount: formatCurrency(sib.amount_per_child),
            organizer: sib.organizer_name,
            phone: sib.bizum_phone
          })
        );
      });
    } else {
      lines.push(
        t('statusTextPot', {
          amount: formatCurrency(b.amount_per_child),
          organizer: b.organizer_name,
          phone: b.bizum_phone
        })
      );
    }

    if (b.notes && b.notes.trim()) {
      lines.push(t('statusTextNotes', { notes: b.notes.trim() }));
    }

    lines.push(
      '',
      t('statusTextBizums', {
        paid: paidCount,
        total: giftCount,
        collected: formatCurrency(collected),
        target: formatCurrency(target)
      }),
      t('statusTextCounts', { signed, party: partyCount, gift: giftCount }),
      ''
    );

    if (pending.length > 0) {
      lines.push(t('statusTextPendingTitle'));
      pending.forEach((r) => {
        const sib = byId.get(r.birthday_id) || b;
        if (isJoint) {
          lines.push(
            t('statusTextPendingLineJoint', {
              child: r.child_name,
              birthdayChild: sib.child_name,
              amount: formatCurrency(sib.amount_per_child)
            })
          );
        } else {
          lines.push(t('statusTextPendingLine', { child: r.child_name }));
        }
      });
      lines.push('');
    } else if (giftCount > 0) {
      lines.push(t('statusTextPendingNone'));
      lines.push('');
    }

    if (paid.length > 0) {
      lines.push(t('statusTextPaidTitle'));
      paid.forEach((r) => {
        const sib = byId.get(r.birthday_id) || b;
        const marked = r.bizum_marked_by ? t('statusTextMarkedBy', { name: r.bizum_marked_by }) : '';
        if (isJoint) {
          lines.push(
            t('statusTextPaidLineJoint', {
              child: r.child_name,
              birthdayChild: sib.child_name,
              amount: formatCurrency(sib.amount_per_child),
              marked
            })
          );
        } else {
          lines.push(t('statusTextPaidLine', { child: r.child_name, marked }));
        }
      });
      lines.push('');
    }

    lines.push(t('statusTextUpdated', { when: formatUpdatedAt() }));
    return lines.join('\n');
  }

  function buildMyChildStatusText() {
    const child = getProfileChild();
    if (!child) return '';

    const rows = state.childSummary || [];
    const pendingRows = rows.filter((r) => r.joins_gift && !r.bizum_paid);
    const totalPending = pendingRows.reduce((sum, r) => sum + Number(r.amount_per_child || 0), 0);

    const lines = [t('myChildStatusHeader', { name: child })];

    if (rows.length === 0) {
      lines.push(t('myChildStatusNone'));
    } else if (pendingRows.length === 0) {
      lines.push(t('myChildStatusAllGood', { n: rows.length }));
    } else {
      lines.push(t('myChildStatusPending', { n: pendingRows.length, total: formatCurrency(totalPending) }));
    }

    lines.push('');

    rows.forEach((row) => {
      const datePart = formatDateShort(row.event_date);
      const statusPart = row.is_active ? t('statusActive') : t('statusPast');
      let giftPart = t('myChildStatusNoGift');

      if (row.joins_gift) {
        giftPart = row.bizum_paid
          ? t('myChildStatusBizumOk', { amount: formatCurrency(row.amount_per_child) })
          : t('myChildStatusBizumPending', {
              amount: formatCurrency(row.amount_per_child),
              phone: row.bizum_phone
            });
      }

      const partyPart = row.attends_party ? t('myChildStatusPartyYes') : t('myChildStatusPartyNo');
      lines.push(
        t('myChildStatusLine', {
          name: row.birthday_child_name,
          date: datePart,
          status: statusPart
        })
      );
      lines.push(`  ${partyPart} · ${giftPart}`);
      lines.push(t('myChildStatusOrganizer', { organizer: row.organizer_name }));
    });

    if (rows.length > 0) lines.push('');
    lines.push(t('statusTextUpdated', { when: formatUpdatedAt() }));
    return lines.join('\n');
  }

  // Enlace directo a la clase: el mismo formato que el que usan las familias (#codigo=...).
  // En móvil abre el menú de compartir (WhatsApp, etc.); si no existe, copia el enlace.
  async function handleShare() {
    if (!state.pin) return;
    const url = `${window.location.origin}${window.location.pathname}#codigo=${encodeURIComponent(state.pin)}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: t('brandTitle'), text: t('shareText'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    try {
      await copyToClipboard(url);
      showToast(t('toastShareCopied'));
    } catch (err) {
      showToast(t('toastShareError'));
    }
  }

  async function copyTextWithFeedback(text, buttonEl, { successToast, labelKey }) {
    if (!text) {
      showToast(t('toastNothingToCopy'));
      return;
    }

    // Si el botón tiene icono, solo cambiamos el texto (.btn-label)
    const labelEl = buttonEl.querySelector('.btn-label') || buttonEl;
    try {
      await copyToClipboard(text);
      labelEl.textContent = t('copiedBtn');
      buttonEl.classList.add('copied');
      showToast(successToast);
      setTimeout(() => {
        labelEl.textContent = t(labelKey);
        buttonEl.classList.remove('copied');
      }, 2000);
    } catch {
      showToast(t('toastCopyFail'));
    }
  }

  function openPendingModal(pendingRows) {
    if (!els.pendingModal || !pendingRows || pendingRows.length === 0) return;

    const totalPending = pendingRows.reduce((sum, r) => sum + Number(r.amount_per_child || 0), 0);
    const totalStr = formatCurrency(totalPending);

    els.pendingModalTitle.textContent =
      pendingRows.length === 1
        ? t('pendingModalTitleOne')
        : t('pendingModalTitleMany', { n: pendingRows.length });

    els.pendingModalText.textContent =
      pendingRows.length === 1
        ? t('pendingModalTextOne', { total: totalStr })
        : t('pendingModalTextMany', { n: pendingRows.length, total: totalStr });

    els.pendingModalList.innerHTML = '';
    pendingRows.forEach((row) => {
      const li = document.createElement('li');
      li.className = 'pending-modal-item';

      const nameEl = document.createElement('strong');
      nameEl.textContent = `${row.birthday_child_name} · ${formatDateShort(row.event_date)}`;

      const amountEl = document.createElement('span');
      amountEl.className = 'pending-modal-amount';
      amountEl.textContent = formatCurrency(row.amount_per_child);

      li.appendChild(nameEl);
      li.appendChild(amountEl);
      els.pendingModalList.appendChild(li);
    });

    els.pendingModal.classList.remove('hidden');
  }

  function closePendingModal() {
    if (els.pendingModal) {
      els.pendingModal.classList.add('hidden');
    }
  }

  // Ventana propia de confirmación (sustituye a window.confirm).
  // Devuelve una promesa que se resuelve con true (confirmar) o false (cancelar).
  // opts: { icon, title, text, okText, danger }
  let confirmResolve = null;

  function askConfirm({ icon = '❔', title, text, okText, danger = false }) {
    return new Promise((resolve) => {
      if (confirmResolve) confirmResolve(false);
      confirmResolve = resolve;
      els.confirmIcon.textContent = icon;
      els.confirmTitle.textContent = title;
      els.confirmText.textContent = text;
      els.btnConfirmOk.textContent = okText;
      els.btnConfirmOk.className = `btn btn-full ${danger ? 'btn-danger' : 'btn-primary'}`;
      els.confirmModal.classList.remove('hidden');
      els.btnConfirmOk.focus();
    });
  }

  function closeConfirm(result) {
    els.confirmModal.classList.add('hidden');
    const resolve = confirmResolve;
    confirmResolve = null;
    if (resolve) resolve(result);
  }

  function announcePendingBizumsIfNeeded() {
    if (!state.announcePendingOnEnter) return;
    state.announcePendingOnEnter = false;

    const pendingRows = (state.childSummary || []).filter((r) => r.joins_gift && !r.bizum_paid);
    if (pendingRows.length === 0) return;

    openPendingModal(pendingRows);
  }

  function showToast(message, durationMs = 2800) {
    els.toast.textContent = message;
    els.toast.classList.remove('hidden');
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => {
      els.toast.classList.add('hidden');
    }, durationMs);
  }

  function showError(element, message) {
    if (!message) {
      element.textContent = '';
      element.classList.add('hidden');
      return;
    }
    element.textContent = message;
    element.classList.remove('hidden');
  }

  function isPinError(error) {
    return Boolean(error && typeof error.message === 'string' && error.message.toLowerCase().includes('pin incorrecto'));
  }

  function isClassMissingError(error) {
    return Boolean(error && typeof error.message === 'string' && error.message.toUpperCase().includes('CLASE_NO_EXISTE'));
  }

  function getSelectedBirthday() {
    return state.birthdays.find((b) => b.id === state.selectedBirthdayId) || null;
  }

  // ---------- Perfil guardado en el móvil ----------

  function getProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setProfile(profile) {
    localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
  }

  function clearProfile() {
    localStorage.removeItem(STORAGE_PROFILE_KEY);
  }

  function getProfileChild() {
    const profile = getProfile();
    return profile && profile.child ? profile.child : '';
  }

  function prefillChildInput({ force = false } = {}) {
    const child = getProfileChild();
    if (!child) return;
    if (force || !els.childNameInput.value.trim()) {
      els.childNameInput.value = child;
    }
  }

  function getMarkerName() {
    const profile = getProfile();
    if (!profile) return '';
    if (profile.parent) return profile.parent;
    return profile.child || '';
  }

  function readProfileFromLockForm() {
    const child = els.profileChildInput.value.trim().replace(/\s+/g, ' ');
    const parent = els.profileParentInput.value.trim().replace(/\s+/g, ' ');

    if (child.length < 2) {
      showError(els.pinError, t('errChildRequired'));
      els.profileChildInput.focus();
      return null;
    }

    if (parent.length < 2) {
      showError(els.pinError, t('errParentRequired'));
      els.profileParentInput.focus();
      return null;
    }

    return { child, parent };
  }

  // ---------- Utilidades de interfaz ----------

  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  const ICON_COPY_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const ICON_CHECK_SVG =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  // Icono de copiar con texto oculto (lector de pantalla). El texto visible lo da el icono.
  function setCopyPhoneButtonState(buttonEl, copied) {
    buttonEl.classList.toggle('copied', copied);
    if (copied) {
      buttonEl.innerHTML = `${ICON_CHECK_SVG}<span class="visually-hidden">${t('copiedBtn')}</span>`;
    } else {
      buttonEl.innerHTML = `${ICON_COPY_SVG}<span class="visually-hidden" data-i18n="copyPhone">${t('copyPhone')}</span>`;
    }
  }

  function createCopyPhoneButton(phone) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary btn-sm btn-copy-icon';
    setCopyPhoneButtonState(btn, false);
    btn.addEventListener('click', () => copyPhoneWithFeedback(phone, btn));
    return btn;
  }

  async function copyPhoneWithFeedback(phone, buttonEl) {
    const cleanPhone = (phone || '').replace(/\s+/g, '');
    if (!cleanPhone) return;

    try {
      await copyToClipboard(cleanPhone);
      setCopyPhoneButtonState(buttonEl, true);
      showToast(t('toastPhoneCopied', { phone }));
      setTimeout(() => {
        setCopyPhoneButtonState(buttonEl, false);
      }, 2000);
    } catch {
      showToast(t('toastCopyFail'));
    }
  }

  // ---------- Navegación de vistas y sesión ----------

  function applyPinFieldMode() {
    if (state.urlPin) {
      els.pinInput.value = state.urlPin;
      els.pinField.classList.add('hidden');
      els.lockIntro.textContent = t('lockIntroLink');
    } else {
      els.pinInput.value = '';
      els.pinField.classList.remove('hidden');
      els.lockIntro.textContent = t('lockIntroCode');
    }
  }

  function readPinFromUrlHash() {
    const hash = window.location.hash || '';
    if (!hash.startsWith('#')) return null;

    const params = new URLSearchParams(hash.slice(1));
    if (!params.has('codigo')) return null;

    const code = (params.get('codigo') || '').trim();
    history.replaceState(null, '', window.location.pathname + window.location.search);
    return code || null;
  }

  function showLockScreen(errorMessage = '') {
    stopPolling();
    els.appShell.classList.add('hidden');
    els.lockScreen.classList.remove('hidden');
    showError(els.pinError, errorMessage);
    applyPinFieldMode();

    const profile = getProfile();
    if (profile) {
      if (!els.profileChildInput.value.trim()) els.profileChildInput.value = profile.child || '';
      if (!els.profileParentInput.value.trim()) els.profileParentInput.value = profile.parent || '';
    }

    setTimeout(() => (state.urlPin ? els.profileChildInput : els.pinInput).focus(), 50);
  }

  function showAppShell() {
    els.lockScreen.classList.add('hidden');
    els.appShell.classList.remove('hidden');
    setActiveTab(state.activeTab || 'birthdays');
    startPolling();
  }

  function setActiveTab(tabName) {
    const isMyChild = tabName === 'my-child';
    state.activeTab = isMyChild ? 'my-child' : 'birthdays';

    els.viewBirthdays.classList.toggle('hidden', isMyChild);
    els.viewMyChild.classList.toggle('hidden', !isMyChild);

    els.tabBirthdays.classList.toggle('is-active', !isMyChild);
    els.tabMyChild.classList.toggle('is-active', isMyChild);

    if (isMyChild) {
      els.tabMyChild.setAttribute('aria-current', 'page');
      els.tabBirthdays.removeAttribute('aria-current');
    } else {
      els.tabBirthdays.setAttribute('aria-current', 'page');
      els.tabMyChild.removeAttribute('aria-current');
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function logout(reason = '') {
    localStorage.removeItem(STORAGE_PIN_KEY);
    clearProfile();
    state.pin = '';
    state.urlPin = null;
    state.birthdays = [];
    state.participants = [];
    state.childSummary = [];
    state.myChildFilter = 'upcoming';
    state.selectedBirthdayId = null;
    state.announcePendingOnEnter = false;
    els.profileChildInput.value = '';
    els.profileParentInput.value = '';
    showLockScreen(reason);
  }

  // ---------- Llamadas RPC a Supabase ----------

  async function validateAndEnter(pin, { silent = false, profile = null } = {}) {
    const cleanPin = pin.trim();
    if (!cleanPin) {
      showError(els.pinError, t('errEnterCode'));
      return;
    }

    if (!silent) {
      els.pinSubmit.disabled = true;
      els.pinSubmit.textContent = t('checkingBtn');
      showError(els.pinError, '');
    }

    try {
      const { error } = await state.supabase.rpc('verify_class_pin', { p_pin: cleanPin });
      if (error) throw error;

      state.pin = cleanPin;
      localStorage.setItem(STORAGE_PIN_KEY, cleanPin);
      if (profile) setProfile(profile);
      state.announcePendingOnEnter = true;
      showAppShell();
      await loadBirthdays();
    } catch (err) {
      if (isClassMissingError(err)) {
        await handleMissingClass(cleanPin, { silent, profile });
      } else if (isPinError(err)) {
        localStorage.removeItem(STORAGE_PIN_KEY);
        state.urlPin = null;
        showLockScreen(t('errWrongCode'));
      } else {
        showLockScreen(t('errConnect'));
      }
    } finally {
      els.pinSubmit.disabled = false;
      els.pinSubmit.textContent = t('enterBtn');
    }
  }

  // Código de clase inexistente: en modo silencioso (sesión guardada) avisamos sin crear nada.
  // En modo manual pedimos confirmación antes de crear la clase con ese código.
  async function handleMissingClass(code, { silent, profile }) {
    localStorage.removeItem(STORAGE_PIN_KEY);

    if (silent) {
      state.urlPin = null;
      showLockScreen(t('errClassNotFound'));
      return;
    }

    if (code.length < CLASS_CODE_MIN_LENGTH || code.length > CLASS_CODE_MAX_LENGTH) {
      showLockScreen(t('errCodeLength'));
      return;
    }

    const confirmed = await askConfirm({
      icon: '🏫',
      title: t('createClassTitle'),
      text: t('confirmCreateClass', { code }),
      okText: t('createClassOk')
    });
    if (!confirmed) {
      showLockScreen(t('errClassNotFound'));
      return;
    }

    const { error } = await state.supabase.rpc('create_class', { p_pin: code });
    if (error) {
      showLockScreen(t('errConnect'));
      return;
    }

    await validateAndEnter(code, { silent: false, profile });
  }

  async function loadBirthdays(preferredId = null) {
    const { data, error } = await state.supabase.rpc('get_birthdays', { p_pin: state.pin });

    if (error) {
      state.announcePendingOnEnter = false;
      if (isPinError(error)) {
        logout(t('errCodeChanged'));
        return;
      }
      showToast(t('toastLoadBirthdaysErr'));
      return;
    }

    const current = collectGifts();
    state.birthdays = data || [];
    renderBirthdaySelector(preferredId);
    loadChildSummary();

    if (state.birthdays.length === 0) {
      els.emptyBirthdays.classList.remove('hidden');
      els.birthdayContent.classList.add('hidden');
      return;
    }

    els.emptyBirthdays.classList.add('hidden');
    els.birthdayContent.classList.remove('hidden');

    renderSummaryCard();
    renderPotToggles(current);
    await loadParticipants({ showLoader: true });
  }

  async function loadParticipants({ showLoader = false } = {}) {
    if (!state.selectedBirthdayId) return;

    if (showLoader) {
      els.participantsLoading.classList.remove('hidden');
    }

    const { data, error } = await state.supabase.rpc('get_event_participants', {
      p_pin: state.pin,
      p_birthday_id: state.selectedBirthdayId
    });

    els.participantsLoading.classList.add('hidden');

    if (error) {
      if (isPinError(error)) {
        logout(t('errCodeChanged'));
        return;
      }
      showToast(t('toastLoadListErr'));
      return;
    }

    state.eventParticipants = data || [];
    state.participants = state.eventParticipants.filter((r) => r.birthday_id === state.selectedBirthdayId);
    renderStatsAndProgress();
    renderParticipantsList();
    prefillChildInput();
  }

  async function loadChildSummary() {
    const child = getProfileChild();
    if (!child) {
      state.announcePendingOnEnter = false;
      return;
    }

    els.myChildName.textContent = child;

    const { data, error } = await state.supabase.rpc('get_child_summary', {
      p_pin: state.pin,
      p_child_name: child
    });

    if (error) {
      state.announcePendingOnEnter = false;
      if (isPinError(error)) {
        logout(t('errCodeChanged'));
        return;
      }
      els.myChildSummaryText.textContent = t('myChildLoadError');
      return;
    }

    state.childSummary = data || [];
    renderChildSummary();
    announcePendingBizumsIfNeeded();
  }

  // ---------- Renderizado UI ----------

  function getGroupedEvents() {
    const map = new Map();
    state.birthdays.forEach((b) => {
      if (!map.has(b.event_id)) {
        map.set(b.event_id, { id: b.id, event_id: b.event_id, birthdays: [] });
      }
      map.get(b.event_id).birthdays.push(b);
    });
    return Array.from(map.values());
  }

  function formatNamesList(names) {
    if (names.length <= 1) return names[0] || '';
    const sep = state.lang === 'en' ? ' and ' : ' y ';
    return `${names.slice(0, -1).join(', ')}${sep}${names[names.length - 1]}`;
  }

  function resolveEventPrimaryId(birthdayId) {
    if (!birthdayId) return null;
    const found = state.birthdays.find((b) => b.id === birthdayId);
    if (!found) return null;
    const sibs = getSiblings(found);
    return sibs.length ? sibs[0].id : found.id;
  }

  function normalizeActor(name) {
    return (name || '')
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\./g, ' ')
      .replace(/\s+/g, ' ');
  }

  // Quien creó la fiesta: el creador del primer cumpleañero de la fiesta
  function getPartyOwner(b) {
    const sibs = getSiblings(b).slice().sort((x, y) => {
      const byDate = String(x.created_at).localeCompare(String(y.created_at));
      return byDate !== 0 ? byDate : String(x.id).localeCompare(String(y.id));
    });
    return sibs.length ? sibs[0].created_by : null;
  }

  function isSameActor(ownerName) {
    // Sin autor guardado (registros antiguos) nadie puede quitarlo/editarlo desde la app
    if (!ownerName) return false;
    return normalizeActor(ownerName) === normalizeActor(getMarkerName());
  }

  function renderBirthdaySelector(preferredId = null) {
    els.birthdaySelect.innerHTML = '';

    if (state.birthdays.length === 0) {
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = t('noBirthdaysOpt');
      els.birthdaySelect.appendChild(opt);
      els.birthdaySelect.disabled = true;
      state.selectedBirthdayId = null;
      syncBirthdayPicker();
      return;
    }

    // Todas las fiestas en un único desplegable, agrupadas en Próximos y Pasados
    const events = getGroupedEvents();
    els.birthdaySelect.disabled = false;

    [
      { label: t('bdayFilterActive'), items: events.filter((ev) => Boolean(ev.birthdays[0].is_active)) },
      { label: t('bdayFilterPast'), items: events.filter((ev) => !ev.birthdays[0].is_active) }
    ].forEach(({ label, items }) => {
      if (items.length === 0) return;
      const group = document.createElement('optgroup');
      group.label = label;
      items.forEach((ev) => {
        const first = ev.birthdays[0];
        const opt = document.createElement('option');
        opt.value = ev.id;
        const namesLabel = formatNamesList(ev.birthdays.map((b) => b.child_name));
        opt.textContent = `${namesLabel} · ${formatDateShort(first.event_date)}`;
        group.appendChild(opt);
      });
      els.birthdaySelect.appendChild(group);
    });

    const resolvedPreferred = resolveEventPrimaryId(preferredId);
    const resolvedCurrent = resolveEventPrimaryId(state.selectedBirthdayId);
    const firstActive = events.find((ev) => ev.birthdays[0].is_active) || events[0];

    const targetId =
      resolvedPreferred && events.some((ev) => ev.id === resolvedPreferred)
        ? resolvedPreferred
        : resolvedCurrent && events.some((ev) => ev.id === resolvedCurrent)
          ? resolvedCurrent
          : firstActive.id;

    state.selectedBirthdayId = targetId;
    els.birthdaySelect.value = targetId;
    syncBirthdayPicker();
  }

  // Botón que muestra el cumpleaños elegido (el <select> oculto sigue siendo la fuente de verdad)
  function syncBirthdayPicker() {
    const opt = els.birthdaySelect.options[els.birthdaySelect.selectedIndex];
    els.pickerText.textContent = opt ? opt.textContent : t('noBirthdaysOpt');
    els.btnOpenPicker.disabled = els.birthdaySelect.disabled;
  }

  function formatMonthTitle(isoDate) {
    const [year, month] = isoDate.split('-').map(Number);
    const label = new Date(year, month - 1, 1).toLocaleDateString(state.lang === 'en' ? 'en-GB' : 'es-ES', {
      month: 'long',
      year: 'numeric'
    });
    return label.charAt(0).toUpperCase() + label.slice(1);
  }

  function renderPickerList() {
    const isActiveTab = state.pickerTab === 'active';
    els.btnPickerTabActive.classList.toggle('is-active', isActiveTab);
    els.btnPickerTabActive.setAttribute('aria-selected', String(isActiveTab));
    els.btnPickerTabPast.classList.toggle('is-active', !isActiveTab);
    els.btnPickerTabPast.setAttribute('aria-selected', String(!isActiveTab));

    const query = normalizeActor(els.pickerSearch.value);
    const filtered = getGroupedEvents().filter((ev) => {
      const active = Boolean(ev.birthdays[0].is_active);
      if (isActiveTab !== active) return false;
      if (!query) return true;
      const text = `${ev.birthdays.map((b) => b.child_name).join(' ')} ${formatDateShort(ev.birthdays[0].event_date)}`;
      return normalizeActor(text).includes(query);
    });

    els.pickerList.innerHTML = '';

    let lastMonthKey = null;
    filtered.forEach((ev) => {
      const first = ev.birthdays[0];

      // Cabecera por mes (Diciembre 2026, Enero 2027...) cuando cambia el mes
      const monthKey = first.event_date.slice(0, 7);
      if (monthKey !== lastMonthKey) {
        lastMonthKey = monthKey;
        const header = document.createElement('div');
        header.className = 'picker-group-title';
        header.textContent = formatMonthTitle(first.event_date);
        els.pickerList.appendChild(header);
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `picker-item${ev.id === state.selectedBirthdayId ? ' is-active' : ''}`;

      const name = document.createElement('span');
      name.className = 'picker-item-name';
      name.textContent = formatNamesList(ev.birthdays.map((b) => b.child_name));

      const date = document.createElement('span');
      date.className = 'picker-item-date';
      date.textContent = formatDateShort(first.event_date);

      btn.appendChild(name);
      btn.appendChild(date);
      btn.addEventListener('click', () => pickBirthday(ev.id));
      els.pickerList.appendChild(btn);
    });

    els.pickerEmpty.classList.toggle('hidden', filtered.length > 0);
  }

  function openPicker() {
    const current = getSelectedBirthday();
    state.pickerTab = current && !current.is_active ? 'past' : 'active';
    els.pickerSearch.value = '';
    renderPickerList();
    els.pickerModal.classList.remove('hidden');
  }

  function closePicker() {
    els.pickerModal.classList.add('hidden');
  }

  function pickBirthday(id) {
    closePicker();
    if (els.birthdaySelect.value === id) return;
    els.birthdaySelect.value = id;
    els.birthdaySelect.dispatchEvent(new Event('change'));
  }

  function renderSummaryCard() {
    const b = getSelectedBirthday();
    if (!b) return;

    const siblings = getSiblings(b);
    const isJoint = siblings.length > 1;

    els.summaryStatus.textContent = b.is_active ? t('statusActive') : t('statusPast');
    els.summaryStatus.className = `status-pill ${b.is_active ? 'is-active' : 'is-past'}`;
    els.summaryChild.textContent = t('birthdayOf', {
      name: formatNamesList(siblings.map((s) => s.child_name))
    });
    els.summaryDate.textContent = formatDateLong(b.event_date);

    const totalAmount = siblings.reduce((sum, s) => sum + Number(s.amount_per_child || 0), 0);
    els.summaryAmount.textContent = formatCurrency(totalAmount);

    els.summaryShared.textContent = '';
    els.summaryShared.classList.add('hidden');

    if (els.btnEditBirthday) {
      els.btnEditBirthday.classList.toggle('hidden', !isSameActor(getPartyOwner(b)));
    }

    if (b.notes && b.notes.trim()) {
      els.summaryNotes.textContent = b.notes.trim();
      els.summaryNotes.classList.remove('hidden');
    } else {
      els.summaryNotes.textContent = '';
      els.summaryNotes.classList.add('hidden');
    }

    if (!isJoint) {
      els.singleOrganizerBox.classList.remove('hidden');
      els.jointOrganizersBox.classList.add('hidden');
      els.jointOrganizersBox.innerHTML = '';
      els.summaryOrganizer.textContent = b.organizer_name;
      els.summaryPhone.textContent = b.bizum_phone;
      return;
    }

    els.singleOrganizerBox.classList.add('hidden');
    els.jointOrganizersBox.classList.remove('hidden');
    els.jointOrganizersBox.innerHTML = '';

    siblings.forEach((sib) => {
      const item = document.createElement('div');
      item.className = 'joint-organizer-item';
      item.dataset.birthdayId = sib.id;

      const info = document.createElement('div');
      info.className = 'organizer-info';

      const childTag = document.createElement('span');
      childTag.className = 'joint-organizer-child';
      childTag.textContent = `${sib.child_name} · ${formatCurrency(sib.amount_per_child)}`;

      const orgStrong = document.createElement('strong');
      orgStrong.textContent = sib.organizer_name;

      const phoneSpan = document.createElement('span');
      phoneSpan.className = 'organizer-phone';
      phoneSpan.textContent = sib.bizum_phone;

      const statsSpan = document.createElement('span');
      statsSpan.className = 'joint-organizer-stats';

      info.appendChild(childTag);
      info.appendChild(orgStrong);
      info.appendChild(phoneSpan);
      info.appendChild(statsSpan);

      const copyBtn = createCopyPhoneButton(sib.bizum_phone);

      item.appendChild(info);
      item.appendChild(copyBtn);
      els.jointOrganizersBox.appendChild(item);
    });
  }

  // ---------- Fiesta conjunta (varios botes en la misma fiesta) ----------

  function getSiblings(b) {
    if (!b) return [];
    return state.birthdays.filter((x) => x.event_id === b.event_id);
  }

  function renderSharedNote(b) {
    const others = getSiblings(b).filter((s) => s.id !== b.id);
    if (others.length === 0) {
      els.summaryShared.textContent = '';
      els.summaryShared.classList.add('hidden');
      return;
    }
    els.summaryShared.textContent = t('sharedWith', { names: others.map((s) => s.child_name).join(', ') });
    els.summaryShared.classList.remove('hidden');
  }

  function createPotRow(sib, values) {
    const row = document.createElement('div');
    row.className = 'pot-row';
    row.dataset.birthdayId = sib.id;

    // Regalo de este cumpleañero
    const giftLabel = document.createElement('label');
    giftLabel.className = 'toggle-row';

    const text = document.createElement('span');
    text.className = 'toggle-text';
    const strong = document.createElement('strong');
    strong.textContent = t('potGiftQ', { child: sib.child_name, amount: formatCurrency(sib.amount_per_child) });
    const hint = document.createElement('span');
    hint.className = 'muted small';
    hint.textContent = t('joinsGiftHint');
    text.appendChild(strong);
    text.appendChild(hint);

    const sw = document.createElement('span');
    sw.className = 'switch';
    const giftInput = document.createElement('input');
    giftInput.type = 'checkbox';
    giftInput.className = 'pot-gift';
    giftInput.checked = values.joins;
    const slider = document.createElement('span');
    slider.className = 'slider';
    sw.appendChild(giftInput);
    sw.appendChild(slider);

    giftLabel.appendChild(text);
    giftLabel.appendChild(sw);

    // Bizum ya pagado para este cumpleañero
    const paidLabel = document.createElement('label');
    paidLabel.className = 'check-row';
    const paidInput = document.createElement('input');
    paidInput.type = 'checkbox';
    paidInput.className = 'pot-paid';
    paidInput.checked = values.joins && values.paid;
    const paidText = document.createElement('span');
    const paidStrong = document.createElement('strong');
    paidStrong.textContent = t('potPaidQ', { child: sib.child_name });
    const paidHint = document.createElement('span');
    paidHint.className = 'muted small';
    paidHint.textContent = t('bizumDoneHint');
    paidText.appendChild(paidStrong);
    paidText.appendChild(paidHint);
    paidLabel.appendChild(paidInput);
    paidLabel.appendChild(paidText);

    const syncRow = () => {
      const joins = giftInput.checked;
      paidInput.disabled = !joins;
      paidLabel.classList.toggle('is-disabled', !joins);
      if (!joins) paidInput.checked = false;
    };
    giftInput.addEventListener('change', syncRow);
    syncRow();

    row.appendChild(giftLabel);
    row.appendChild(paidLabel);
    return row;
  }

  // current: { [birthdayId]: { joins, paid } } para conservar lo que ya estaba escrito
  function renderPotToggles(current = null) {
    els.potsContainer.innerHTML = '';
    const b = getSelectedBirthday();
    if (!b) return;

    getSiblings(b).forEach((sib) => {
      const v = current && current[sib.id] ? current[sib.id] : { joins: true, paid: false };
      els.potsContainer.appendChild(createPotRow(sib, { joins: Boolean(v.joins), paid: Boolean(v.paid) }));
    });
  }

  function collectGifts() {
    const gifts = {};
    els.potsContainer.querySelectorAll('.pot-row').forEach((row) => {
      const joins = row.querySelector('.pot-gift').checked;
      const paid = joins && row.querySelector('.pot-paid').checked;
      gifts[row.dataset.birthdayId] = { joins, paid };
    });
    return gifts;
  }

  // Valores del formulario para editar a un peque (de todos los botes de la fiesta)
  function valuesForChild(childName) {
    const key = (childName || '').trim().toLowerCase();
    const rows = state.eventParticipants.filter((r) => (r.child_name || '').trim().toLowerCase() === key);
    const values = {};
    rows.forEach((r) => {
      values[r.birthday_id] = { joins: r.joins_gift, paid: r.bizum_paid };
    });
    return { values, attends: rows.length ? rows[0].attends_party : true };
  }

  function renderStatsAndProgress() {
    const b = getSelectedBirthday();
    if (!b) return;

    // Fiesta conjunta: los contadores suman todos los botes de la fiesta.
    const siblings = getSiblings(b);
    const amountById = new Map(siblings.map((s) => [s.id, Number(s.amount_per_child || 0)]));
    const siblingIds = new Set(siblings.map((s) => s.id));

    const total = state.participants.length;
    const partyCount = state.participants.filter((p) => p.attends_party).length;
    const giftParticipants = (state.eventParticipants || []).filter(
      (r) => siblingIds.has(r.birthday_id) && r.joins_gift
    );
    const giftCount = giftParticipants.length;
    const uniqueGiftKids = new Set(
      giftParticipants.map((r) => normalizeActor(r.child_name || ''))
    ).size;
    const paidRows = giftParticipants.filter((p) => p.bizum_paid);
    const paidCount = paidRows.length;
    const collected = paidRows.reduce((sum, r) => sum + (amountById.get(r.birthday_id) || 0), 0);
    const percent = giftCount > 0 ? Math.round((paidCount / giftCount) * 100) : 0;

    els.statTotal.textContent = String(total);
    els.statParty.textContent = String(partyCount);
    els.statGift.textContent = String(uniqueGiftKids);
    els.statCollected.textContent = formatCurrency(collected);

    els.progressLabel.textContent = t('progressText', { paid: paidCount, total: giftCount, pct: percent });
    els.progressFill.style.width = `${percent}%`;
    els.progressBarContainer.setAttribute('aria-valuenow', String(percent));

    if (siblings.length > 1 && els.jointOrganizersBox) {
      siblings.forEach((sib) => {
        const statsEl = els.jointOrganizersBox.querySelector(
          `.joint-organizer-item[data-birthday-id="${sib.id}"] .joint-organizer-stats`
        );
        if (!statsEl) return;
        const sibGifts = giftParticipants.filter((r) => r.birthday_id === sib.id);
        const sibPaid = sibGifts.filter((r) => r.bizum_paid).length;
        const sibAmount = sibPaid * (amountById.get(sib.id) || 0);
        statsEl.textContent = t('jointOrganizerStats', {
          paid: sibPaid,
          total: sibGifts.length,
          amount: formatCurrency(sibAmount)
        });
      });
    }

    els.listSubtitle.textContent = total === 1 ? t('kidSingular') : t('kidPlural', { n: total });
  }

  function createBadge(text, variant) {
    const span = document.createElement('span');
    span.className = `badge badge-${variant}`;
    span.textContent = text;
    return span;
  }

  function createMarkedByText(name) {
    const span = document.createElement('span');
    span.className = 'muted small';
    span.textContent = t('markedBy', { name });
    return span;
  }

  function createAttendanceBadge(attendsParty, joinsGift) {
    if (attendsParty && joinsGift) return createBadge(t('badgePartyGift'), 'info');
    if (attendsParty && !joinsGift) return createBadge(t('badgePartyOnly'), 'info');
    if (!attendsParty && joinsGift) return createBadge(t('badgeGiftOnly'), 'neutral');
    return createBadge(t('badgeNotGoing'), 'neutral');
  }

  // En una fiesta conjunta: cada niño aparece una vez y debajo, una línea por cada cumpleañero
  // con su propio estado de regalo y Bizum.
  function renderJointParticipantsList(siblings, pendingOnly = false) {
    const groups = new Map();
    state.eventParticipants.forEach((r) => {
      const key = (r.child_name || '').trim().toLowerCase();
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    });

    const sortedGroups = Array.from(groups.values())
      .sort((a, b) => a[0].child_name.localeCompare(b[0].child_name))
      .filter((rows) => !pendingOnly || rows.some(isPendingRow));

    sortedGroups.forEach((rows) => {
      const first = rows[0];
      const li = document.createElement('li');
      li.className = 'participant-item joint-participant-item';

      const main = document.createElement('div');
      main.className = 'participant-main';

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'participant-name-btn';
      nameBtn.textContent = first.child_name;
      nameBtn.addEventListener('click', () => {
        const { values, attends } = valuesForChild(first.child_name);
        els.childNameInput.value = first.child_name;
        els.toggleParty.checked = Boolean(attends);
        renderPotToggles(values);
        openParticipantModal();
        showToast(t('toastEditing', { name: first.child_name }));
      });

      const badges = document.createElement('div');
      badges.className = 'badges-row';
      badges.appendChild(
        createAttendanceBadge(first.attends_party, rows.some((r) => r.joins_gift))
      );

      main.appendChild(nameBtn);
      main.appendChild(badges);
      if (isSameActor(first.added_by)) {
        main.appendChild(createRemoveParticipantBtn(first));
      }
      li.appendChild(main);

      const potList = document.createElement('ul');
      potList.className = 'joint-pot-list';

      siblings.forEach((sib) => {
        const r = rows.find((x) => x.birthday_id === sib.id);
        if (!r) return;

        const potLi = document.createElement('li');
        potLi.className = 'joint-pot-row';

        const label = document.createElement('span');
        label.className = 'joint-pot-name';
        label.textContent = sib.child_name;
        potLi.appendChild(label);

        if (!r.joins_gift) {
          const none = document.createElement('span');
          none.className = 'muted small';
          none.textContent = t('potNoGift');
          potLi.appendChild(none);
        } else {
          potLi.appendChild(
            r.bizum_paid ? createBadge(t('badgeBizumOk'), 'success') : createBadge(t('badgeBizumPending'), 'warning')
          );
          if (r.bizum_paid && r.bizum_marked_by) {
            potLi.appendChild(createMarkedByText(r.bizum_marked_by));
          }

          const toggleBtn = document.createElement('button');
          toggleBtn.type = 'button';
          toggleBtn.className = `btn-bizum-toggle ${r.bizum_paid ? 'is-paid' : 'is-pending'}`;
          toggleBtn.textContent = r.bizum_paid ? t('btnPaid') : t('btnMarkBizum');
          toggleBtn.addEventListener('click', () => handleQuickToggleBizum(r, toggleBtn));
          potLi.appendChild(toggleBtn);
        }

        potList.appendChild(potLi);
      });

      li.appendChild(potList);
      els.participantsList.appendChild(li);
    });
  }

  function isPendingRow(r) {
    return Boolean(r.joins_gift) && !r.bizum_paid;
  }

  function createRemoveParticipantBtn(row) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn-remove-participant';
    btn.textContent = t('removeParticipantBtn');
    btn.addEventListener('click', () => handleRemoveParticipant(row.id, row.child_name));
    return btn;
  }

  function updateFilterButtons() {
    els.btnFilterAll.classList.toggle('is-active', state.listFilter === 'all');
    els.btnFilterPending.classList.toggle('is-active', state.listFilter === 'pending');
  }

  function showFilterEmpty() {
    els.participantsEmpty.textContent = t('filterNoneLeft');
    els.participantsEmpty.classList.remove('hidden');
  }

  function renderParticipantsList() {
    els.participantsList.innerHTML = '';
    updateFilterButtons();

    if (state.participants.length === 0) {
      els.participantsEmpty.textContent = t('emptyParticipants');
      els.participantsEmpty.classList.remove('hidden');
      return;
    }

    els.participantsEmpty.classList.add('hidden');

    const pendingOnly = state.listFilter === 'pending';
    const siblings = getSiblings(getSelectedBirthday());
    if (siblings.length > 1) {
      const shown = renderJointParticipantsList(siblings, pendingOnly);
      if (shown === 0) showFilterEmpty();
      return;
    }

    const rows = state.participants.filter((p) => !pendingOnly || isPendingRow(p));
    if (rows.length === 0) {
      showFilterEmpty();
      return;
    }

    rows.forEach((p) => {
      const li = document.createElement('li');
      li.className = 'participant-item';

      const main = document.createElement('div');
      main.className = 'participant-main';

      const nameBtn = document.createElement('button');
      nameBtn.type = 'button';
      nameBtn.className = 'participant-name-btn';
      nameBtn.textContent = p.child_name;
      nameBtn.addEventListener('click', () => {
        const { values, attends } = valuesForChild(p.child_name);
        els.childNameInput.value = p.child_name;
        els.toggleParty.checked = Boolean(attends);
        renderPotToggles(values);
        openParticipantModal();
        showToast(t('toastEditing', { name: p.child_name }));
      });

      const badges = document.createElement('div');
      badges.className = 'badges-row';
      badges.appendChild(createAttendanceBadge(p.attends_party, p.joins_gift));

      if (p.joins_gift) {
        badges.appendChild(
          p.bizum_paid ? createBadge(t('badgeBizumOk'), 'success') : createBadge(t('badgeBizumPending'), 'warning')
        );
        if (p.bizum_paid && p.bizum_marked_by) {
          badges.appendChild(createMarkedByText(p.bizum_marked_by));
        }
      }

      main.appendChild(nameBtn);
      main.appendChild(badges);
      if (isSameActor(p.added_by)) {
        main.appendChild(createRemoveParticipantBtn(p));
      }
      li.appendChild(main);

      if (p.joins_gift) {
        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = `btn-bizum-toggle ${p.bizum_paid ? 'is-paid' : 'is-pending'}`;
        toggleBtn.textContent = p.bizum_paid ? t('btnPaid') : t('btnMarkBizum');
        toggleBtn.addEventListener('click', () => handleQuickToggleBizum(p, toggleBtn));
        li.appendChild(toggleBtn);
      }

      els.participantsList.appendChild(li);
    });
  }

  function renderChildSummary() {
    const rows = state.childSummary;
    const child = getProfileChild();
    if (!child) return;

    els.myChildName.textContent = child;

    const pendingRows = rows.filter((r) => r.joins_gift && !r.bizum_paid);
    const totalPending = pendingRows.reduce((sum, r) => sum + Number(r.amount_per_child || 0), 0);

    els.myChildPendingCount.textContent = String(pendingRows.length);
    els.myChildPendingBox.classList.toggle('is-done', pendingRows.length === 0);

    els.navPendingBadge.textContent = String(pendingRows.length);
    els.navPendingBadge.classList.toggle('hidden', pendingRows.length === 0);

    if (rows.length === 0) {
      els.myChildSummaryText.textContent = t('myChildNone');
    } else if (pendingRows.length === 0) {
      els.myChildSummaryText.textContent =
        rows.length === 1 ? t('myChildAllGoodOne') : t('myChildAllGoodMany', { n: rows.length });
    } else {
      const totalStr = formatCurrency(totalPending);
      els.myChildSummaryText.textContent =
        pendingRows.length === 1
          ? t('myChildPendingOne', { total: totalStr })
          : t('myChildPendingMany', { n: pendingRows.length, total: totalStr });
    }

    els.myChildList.innerHTML = '';

    const isPendingRow = (r) => r.joins_gift && !r.bizum_paid;
    const sortByDateAsc = (a, b) => String(a.event_date).localeCompare(String(b.event_date));
    const sortByDateDesc = (a, b) => String(b.event_date).localeCompare(String(a.event_date));

    const upcomingRows = rows
      .filter((r) => r.is_active)
      .sort((a, b) => Number(isPendingRow(b)) - Number(isPendingRow(a)) || sortByDateAsc(a, b));
    const pendingSorted = rows.filter(isPendingRow).sort(sortByDateAsc);
    const pastRows = rows.filter((r) => !r.is_active).sort(sortByDateDesc);

    const filterButtons = [
      [els.btnMyChildFilterUpcoming, 'upcoming', upcomingRows.length, 'myChildFilterUpcoming'],
      [els.btnMyChildFilterPending, 'pending', pendingSorted.length, 'myChildFilterPending'],
      [els.btnMyChildFilterPast, 'past', pastRows.length, 'myChildFilterPast']
    ];
    filterButtons.forEach(([btn, key, count, labelKey]) => {
      if (!btn) return;
      const active = state.myChildFilter === key;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.textContent = `${t(labelKey)} (${count})`;
    });

    let visibleRows = upcomingRows;
    let emptyKey = 'myChildEmptyUpcoming';
    if (state.myChildFilter === 'pending') {
      visibleRows = pendingSorted;
      emptyKey = 'myChildEmptyPending';
    } else if (state.myChildFilter === 'past') {
      visibleRows = pastRows;
      emptyKey = 'myChildEmptyPast';
    }

    if (rows.length === 0) {
      els.myChildEmpty.textContent = t('myChildEmpty');
      els.myChildEmpty.classList.remove('hidden');
    } else if (visibleRows.length === 0) {
      els.myChildEmpty.textContent = t(emptyKey);
      els.myChildEmpty.classList.remove('hidden');
    } else {
      els.myChildEmpty.classList.add('hidden');
    }

    visibleRows.forEach((row) => {
      const isPending = row.joins_gift && !row.bizum_paid;
      const li = document.createElement('li');
      li.className = `my-child-item${isPending ? ' is-pending' : ''}`;

      const main = document.createElement('div');
      main.className = 'my-child-item-main';

      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'my-child-item-title';
      titleBtn.textContent = t('birthdayOf', { name: row.birthday_child_name });
      titleBtn.addEventListener('click', () => selectBirthday(row.birthday_id));

      const date = document.createElement('span');
      date.className = 'my-child-item-date';
      date.textContent = `${row.is_active ? t('statusActive') : t('statusPast')} · ${formatDateLong(row.event_date)}`;

      const organizer = document.createElement('span');
      organizer.className = 'muted small';
      organizer.textContent = `${t('organizerShort')}: ${row.organizer_name} · ${row.bizum_phone}`;

      const badges = document.createElement('div');
      badges.className = 'badges-row';
      badges.appendChild(createAttendanceBadge(row.attends_party, row.joins_gift));
      if (row.joins_gift) {
        badges.appendChild(
          row.bizum_paid ? createBadge(t('badgeBizumOk'), 'success') : createBadge(t('badgeBizumPending'), 'warning')
        );
        if (row.bizum_paid && row.bizum_marked_by) {
          badges.appendChild(createMarkedByText(row.bizum_marked_by));
        }
      }

      main.appendChild(titleBtn);
      main.appendChild(date);
      main.appendChild(organizer);
      main.appendChild(badges);
      li.appendChild(main);

      if (row.joins_gift) {
        const actions = document.createElement('div');
        actions.className = 'my-child-item-actions';

        if (!row.bizum_paid) {
          actions.appendChild(createCopyPhoneButton(row.bizum_phone));
        }

        const toggleBtn = document.createElement('button');
        toggleBtn.type = 'button';
        toggleBtn.className = `btn-bizum-toggle ${row.bizum_paid ? 'is-paid' : 'is-pending'}`;
        toggleBtn.textContent = row.bizum_paid ? t('btnPaid') : t('btnMarkBizum');
        toggleBtn.addEventListener('click', () => handleChildToggle(row, toggleBtn));
        actions.appendChild(toggleBtn);

        li.appendChild(actions);
      }

      els.myChildList.appendChild(li);
    });
  }

  // ---------- Acciones de usuario ----------

  function selectBirthday(birthdayId) {
    if (!state.birthdays.some((b) => b.id === birthdayId)) {
      showToast(t('toastBirthdayUnavailable'));
      return;
    }

    const primaryId = resolveEventPrimaryId(birthdayId) || birthdayId;
    state.selectedBirthdayId = primaryId;
    els.birthdaySelect.value = primaryId;
    syncBirthdayPicker();
    setActiveTab('birthdays');
    renderSummaryCard();
    renderPotToggles(collectGifts());
    loadParticipants({ showLoader: true });
  }

  async function handleQuickToggleBizum(participant, buttonEl) {
    buttonEl.disabled = true;

    const { data, error } = await state.supabase.rpc('toggle_bizum', {
      p_pin: state.pin,
      p_participant_id: participant.id,
      p_marked_by: getMarkerName()
    });

    if (error) {
      buttonEl.disabled = false;
      if (isPinError(error)) {
        logout(t('errCodeChanged'));
        return;
      }
      showToast(t('toastBizumErr'));
      return;
    }

    const updated = Array.isArray(data) ? data[0] : data;
    if (updated) {
      participant.bizum_paid = updated.bizum_paid;
      participant.bizum_marked_by = updated.bizum_marked_by;
      renderStatsAndProgress();
      renderParticipantsList();
      showToast(
        updated.bizum_paid
          ? t('toastBizumPaid', { name: participant.child_name })
          : t('toastBizumPending', { name: participant.child_name })
      );
      loadChildSummary();
    } else {
      await loadParticipants();
    }
  }

  async function handleChildToggle(row, buttonEl) {
    buttonEl.disabled = true;

    const { data, error } = await state.supabase.rpc('toggle_bizum', {
      p_pin: state.pin,
      p_participant_id: row.participant_id,
      p_marked_by: getMarkerName()
    });

    if (error) {
      buttonEl.disabled = false;
      if (isPinError(error)) {
        logout(t('errCodeChanged'));
        return;
      }
      showToast(t('toastBizumErr'));
      return;
    }

    const updated = Array.isArray(data) ? data[0] : data;
    if (updated) {
      showToast(
        updated.bizum_paid
          ? t('toastBizumPaid', { name: row.child_name })
          : t('toastBizumPending', { name: row.child_name })
      );
    }

    await loadChildSummary();
    if (state.selectedBirthdayId) {
      await loadParticipants();
    }
  }

  async function handleParticipantSubmit(event) {
    event.preventDefault();
    showError(els.participantError, '');

    if (!state.selectedBirthdayId) return;

    const childName = els.childNameInput.value.trim();
    if (childName.length < 2) {
      showError(els.participantError, t('errChildRequired'));
      els.childNameInput.focus();
      return;
    }

    const attendsParty = els.toggleParty.checked;
    const gifts = collectGifts();

    els.participantSubmit.disabled = true;
    els.participantSubmit.textContent = t('savingBtn');

    try {
      const { data, error } = await state.supabase.rpc('upsert_event_participant', {
        p_pin: state.pin,
        p_birthday_id: state.selectedBirthdayId,
        p_child_name: childName,
        p_attends_party: attendsParty,
        p_gifts: gifts,
        p_marked_by: getMarkerName()
      });

      if (error) throw error;

      const result = Array.isArray(data) ? data[0] : data;
      showToast(
        result && result.was_updated
          ? t('toastParticipantUpdated', { name: result.child_name })
          : t('toastParticipantAdded', { name: childName })
      );

      els.toggleParty.checked = true;
      renderPotToggles();
      prefillChildInput({ force: true });
      closeParticipantModal();

      await loadParticipants();
      loadChildSummary();
    } catch (err) {
      if (isPinError(err)) {
        logout(t('errCodeChanged'));
        return;
      }
      showError(els.participantError, err.message || t('errSaveResponse'));
    } finally {
      els.participantSubmit.disabled = false;
      els.participantSubmit.textContent = t('saveResponseBtn');
    }
  }

  async function handleRemoveParticipant(participantId, name) {
    const confirmed = await askConfirm({
      icon: '⚠️',
      title: t('removeChildTitle'),
      text: t('confirmRemoveParticipant', { name }),
      okText: t('removeChildBtn'),
      danger: true
    });
    if (!confirmed) return;

    const { error } = await state.supabase.rpc('delete_participant', {
      p_pin: state.pin,
      p_participant_id: participantId,
      p_actor: getMarkerName()
    });

    if (error) {
      if (isPinError(error)) {
        logout(t('errCodeChanged'));
        return;
      }
      showToast(error.message || t('toastRemoveErr'));
      return;
    }

    showToast(t('toastParticipantRemoved', { name }));
    await loadParticipants();
    loadChildSummary();
  }

  async function handleCopyPhone() {
    const b = getSelectedBirthday();
    if (!b || !b.bizum_phone) return;
    await copyPhoneWithFeedback(b.bizum_phone, els.btnCopyPhone);
  }

  // ---------- Modal crear cumpleaños ----------

  function createNewChildBlock(defaults = {}) {
    const card = document.createElement('div');
    card.className = 'new-child-card';
    if (defaults.birthdayId) card.dataset.birthdayId = defaults.birthdayId;
    card.dataset.canRemove = defaults.canRemove === false ? '0' : '1';

    const header = document.createElement('div');
    header.className = 'new-child-card-header';

    const title = document.createElement('span');
    title.className = 'new-child-card-title';

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn-remove-child hidden';
    removeBtn.textContent = t('removeChildBtn');
    removeBtn.addEventListener('click', () => {
      // En edición, el cumpleaños existente se borra al guardar (así Cancelar no borra nada)
      if (card.dataset.birthdayId) state.removedBirthdayIds.push(card.dataset.birthdayId);
      card.remove();
      refreshNewChildCards();
    });

    header.appendChild(title);
    header.appendChild(removeBtn);

    const rowTop = document.createElement('div');
    rowTop.className = 'field-grid';

    const childField = document.createElement('div');
    childField.className = 'field';
    const childLabel = document.createElement('label');
    childLabel.textContent = t('newChildLabel');
    const childInput = document.createElement('input');
    childInput.type = 'text';
    childInput.maxLength = 80;
    childInput.required = true;
    childInput.className = 'new-child-name-input';
    childInput.placeholder = t('newChildPlaceholder');
    childInput.value = defaults.childName || '';
    childField.appendChild(childLabel);
    childField.appendChild(childInput);

    const amountField = document.createElement('div');
    amountField.className = 'field';
    const amountLabel = document.createElement('label');
    amountLabel.textContent = t('newAmountLabel');
    const amountInput = document.createElement('input');
    amountInput.type = 'number';
    amountInput.min = '0';
    amountInput.max = '500';
    amountInput.step = '0.5';
    amountInput.required = true;
    amountInput.className = 'new-child-amount-input';
    amountInput.value = defaults.amount !== undefined ? String(defaults.amount) : '5';
    amountField.appendChild(amountLabel);
    amountField.appendChild(amountInput);

    rowTop.appendChild(childField);
    rowTop.appendChild(amountField);

    const orgField = document.createElement('div');
    orgField.className = 'field';
    const orgLabel = document.createElement('label');
    orgLabel.textContent = t('newOrganizerLabel');
    const orgInput = document.createElement('input');
    orgInput.type = 'text';
    orgInput.maxLength = 80;
    orgInput.required = true;
    orgInput.className = 'new-child-organizer-input';
    orgInput.placeholder = t('newOrganizerPlaceholder');
    orgInput.value = defaults.organizer || '';
    orgField.appendChild(orgLabel);
    orgField.appendChild(orgInput);

    const phoneField = document.createElement('div');
    phoneField.className = 'field';
    const phoneLabel = document.createElement('label');
    phoneLabel.textContent = t('newPhoneLabel');
    const phoneInput = document.createElement('input');
    phoneInput.type = 'tel';
    phoneInput.maxLength = 25;
    phoneInput.required = true;
    phoneInput.className = 'new-child-phone-input';
    phoneInput.placeholder = t('newPhonePlaceholder');
    phoneInput.value = defaults.phone || '';
    phoneField.appendChild(phoneLabel);
    phoneField.appendChild(phoneInput);

    card.appendChild(header);
    card.appendChild(rowTop);
    card.appendChild(orgField);
    card.appendChild(phoneField);

    return card;
  }

  function refreshNewChildCards() {
    const cards = Array.from(els.newChildrenList.querySelectorAll('.new-child-card'));
    const showRemove = cards.length > 1;
    cards.forEach((card, idx) => {
      const title = card.querySelector('.new-child-card-title');
      if (title) title.textContent = t('birthdayChildHeader', { n: idx + 1 });
      const removeBtn = card.querySelector('.btn-remove-child');
      const allowed = card.dataset.canRemove !== '0';
      if (removeBtn) removeBtn.classList.toggle('hidden', !(showRemove && allowed));
    });
  }

  function addBirthdayChildRow(defaults = {}, focusInput = false) {
    const card = createNewChildBlock(defaults);
    els.newChildrenList.appendChild(card);
    refreshNewChildCards();
    if (focusInput) {
      const input = card.querySelector('.new-child-name-input');
      if (input) setTimeout(() => input.focus(), 40);
    }
  }

  function setAdminModalMode(isEdit) {
    els.adminModalTitle.textContent = isEdit ? t('editModalTitle') : t('modalTitle');
    els.adminSubmit.textContent = isEdit ? t('saveEditBtn') : t('createBirthdayBtn');
    els.btnDeleteEvent.classList.toggle('hidden', !isEdit);
  }

  function openParticipantModal() {
    showError(els.participantError, '');
    els.participantModal.classList.remove('hidden');
  }

  function closeParticipantModal() {
    els.participantModal.classList.add('hidden');
  }

  function openAdminModal() {
    showError(els.adminError, '');
    els.adminForm.reset();
    state.editingEventId = null;
    state.removedBirthdayIds = [];
    setAdminModalMode(false);

    els.newEventDate.value = todayIsoLocal();
    els.newChildrenList.innerHTML = '';

    const profile = getProfile();
    addBirthdayChildRow(
      { organizer: profile && profile.parent ? profile.parent : '', amount: '5' },
      true
    );

    els.adminModal.classList.remove('hidden');
  }

  // Edita la fiesta seleccionada: una tarjeta por cumpleañero existente
  function openEditBirthdayModal() {
    const b = getSelectedBirthday();
    if (!b) return;

    showError(els.adminError, '');
    els.adminForm.reset();
    state.editingEventId = b.event_id;
    state.removedBirthdayIds = [];
    setAdminModalMode(true);

    els.newEventDate.value = b.event_date;
    els.newNotes.value = b.notes || '';
    els.newChildrenList.innerHTML = '';

    getSiblings(b).forEach((sib) => {
      addBirthdayChildRow({
        birthdayId: sib.id,
        childName: sib.child_name,
        organizer: sib.organizer_name,
        phone: sib.bizum_phone,
        amount: sib.amount_per_child,
        // Solo se puede quitar el cumpleañero que añadió esta familia
        canRemove: isSameActor(sib.created_by)
      });
    });

    els.adminModal.classList.remove('hidden');
  }

  function closeAdminModal() {
    els.adminModal.classList.add('hidden');
    state.editingEventId = null;
    state.removedBirthdayIds = [];
  }

  async function handleDeleteEvent() {
    const ref = state.birthdays.find((x) => x.event_id === state.editingEventId);
    if (!ref) return;
    const confirmed = await askConfirm({
      icon: '🗑️',
      title: t('deleteBirthdayTitle'),
      text: t('confirmDeleteEvent'),
      okText: t('deleteBirthdayBtn'),
      danger: true
    });
    if (!confirmed) return;

    els.btnDeleteEvent.disabled = true;
    try {
      const { error } = await state.supabase.rpc('delete_birthday', {
        p_pin: state.pin,
        p_birthday_id: ref.id,
        p_whole_event: true,
        p_actor: getMarkerName()
      });
      if (error) throw error;

      closeAdminModal();
      showToast(t('toastBirthdayDeleted'));
      await loadBirthdays(null);
    } catch (err) {
      if (isPinError(err)) {
        closeAdminModal();
        logout(t('errCodeChanged'));
        return;
      }
      showError(els.adminError, err.message || t('errDeleteBirthday'));
    } finally {
      els.btnDeleteEvent.disabled = false;
    }
  }

  // Guarda cambios de una fiesta existente: actualiza, borra los quitados y crea los nuevos
  async function submitEditBirthday(entries, eventDate, notes) {
    const existing = entries.filter((e) => e.birthdayId);
    const fresh = entries.filter((e) => !e.birthdayId);

    for (const e of existing) {
      const { error } = await state.supabase.rpc('update_birthday', {
        p_pin: state.pin,
        p_birthday_id: e.birthdayId,
        p_child_name: e.childName,
        p_event_date: eventDate,
        p_organizer_name: e.organizer,
        p_bizum_phone: e.phone,
        p_amount_per_child: e.amount,
        p_notes: notes,
        p_actor: getMarkerName()
      });
      if (error) throw error;
    }

    for (const id of state.removedBirthdayIds) {
      const { error } = await state.supabase.rpc('delete_birthday', {
        p_pin: state.pin,
        p_birthday_id: id,
        p_whole_event: false,
        p_actor: getMarkerName()
      });
      if (error) throw error;
    }

    // Los nuevos se unen a la fiesta (usando un cumpleaños que siga existiendo)
    let joinId = existing.length ? existing[0].birthdayId : null;
    for (const e of fresh) {
      const { data, error } = await state.supabase.rpc('create_birthday', {
        p_pin: state.pin,
        p_child_name: e.childName,
        p_event_date: eventDate,
        p_organizer_name: e.organizer,
        p_bizum_phone: e.phone,
        p_amount_per_child: e.amount,
        p_notes: notes,
        p_join_birthday_id: joinId,
        p_created_by: getMarkerName()
      });
      if (error) throw error;
      const created = Array.isArray(data) ? data[0] : data;
      if (!joinId && created && created.id) joinId = created.id;
    }

    closeAdminModal();
    showToast(t('toastBirthdayUpdated'));
    await loadBirthdays(joinId);
  }

  async function handleAdminSubmit(event) {
    event.preventDefault();
    showError(els.adminError, '');

    const eventDate = els.newEventDate.value;
    const notes = els.newNotes.value.trim();

    const cards = Array.from(els.newChildrenList.querySelectorAll('.new-child-card'));
    const entries = cards.map((card) => ({
      birthdayId: card.dataset.birthdayId || null,
      childName: card.querySelector('.new-child-name-input').value.trim(),
      amount: Number(card.querySelector('.new-child-amount-input').value),
      organizer: card.querySelector('.new-child-organizer-input').value.trim(),
      phone: card.querySelector('.new-child-phone-input').value.trim()
    }));

    const hasInvalid =
      !eventDate ||
      entries.length === 0 ||
      entries.some((e) => !e.childName || !e.organizer || !e.phone || Number.isNaN(e.amount));

    if (hasInvalid) {
      showError(els.adminError, t('errRequiredFields'));
      return;
    }

    const isEdit = Boolean(state.editingEventId);
    els.adminSubmit.disabled = true;
    els.adminSubmit.textContent = isEdit ? t('savingBtn') : t('creatingBtn');

    if (isEdit) {
      try {
        await submitEditBirthday(entries, eventDate, notes);
      } catch (err) {
        if (isPinError(err)) {
          closeAdminModal();
          logout(t('errCodeChanged'));
          return;
        }
        showError(els.adminError, err.message || t('errUpdateBirthday'));
      } finally {
        els.adminSubmit.disabled = false;
        els.adminSubmit.textContent = t('saveEditBtn');
      }
      return;
    }

    try {
      let firstCreatedId = null;
      for (const entry of entries) {
        const { data, error } = await state.supabase.rpc('create_birthday', {
          p_pin: state.pin,
          p_child_name: entry.childName,
          p_event_date: eventDate,
          p_organizer_name: entry.organizer,
          p_bizum_phone: entry.phone,
          p_amount_per_child: entry.amount,
          p_notes: notes,
          p_join_birthday_id: firstCreatedId,
          p_created_by: getMarkerName()
        });

        if (error) throw error;
        const created = Array.isArray(data) ? data[0] : data;
        if (!firstCreatedId && created && created.id) {
          firstCreatedId = created.id;
        }
      }

      closeAdminModal();
      showToast(
        entries.length === 1
          ? t('toastBirthdayCreated', { name: entries[0].childName })
          : t('toastJointBirthdayCreated', { names: entries.map((e) => e.childName).join(', ') })
      );
      await loadBirthdays(firstCreatedId);
    } catch (err) {
      if (isPinError(err)) {
        closeAdminModal();
        logout(t('errCodeChanged'));
        return;
      }
      showError(els.adminError, err.message || t('errCreateBirthday'));
    } finally {
      els.adminSubmit.disabled = false;
      els.adminSubmit.textContent = t('createBirthdayBtn');
    }
  }

  // ---------- Sincronización ligera ----------

  function refreshData() {
    if (!state.pin) return;
    if (state.selectedBirthdayId) loadParticipants({ showLoader: false });
    loadChildSummary();
  }

  function startPolling() {
    stopPolling();
    state.pollTimer = setInterval(() => {
      if (document.visibilityState === 'visible') refreshData();
    }, POLL_INTERVAL_MS);
  }

  function stopPolling() {
    if (state.pollTimer) {
      clearInterval(state.pollTimer);
      state.pollTimer = null;
    }
  }

  // ---------- Eventos e inicialización ----------

  function bindEvents() {
    els.pinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const profile = readProfileFromLockForm();
      if (!profile) return;
      validateAndEnter(els.pinInput.value, { profile });
    });

    if (els.btnLang) els.btnLang.addEventListener('click', toggleLanguage);
    if (els.btnLangLock) els.btnLangLock.addEventListener('click', toggleLanguage);
    if (els.btnShare) els.btnShare.addEventListener('click', handleShare);

    els.tabBirthdays.addEventListener('click', () => setActiveTab('birthdays'));
    els.tabMyChild.addEventListener('click', () => setActiveTab('my-child'));

    els.btnOpenPicker.addEventListener('click', openPicker);
    els.btnClosePicker.addEventListener('click', closePicker);
    els.pickerModal.addEventListener('click', (e) => {
      if (e.target === els.pickerModal) closePicker();
    });
    els.pickerSearch.addEventListener('input', renderPickerList);
    els.btnPickerTabActive.addEventListener('click', () => {
      state.pickerTab = 'active';
      renderPickerList();
    });
    els.btnPickerTabPast.addEventListener('click', () => {
      state.pickerTab = 'past';
      renderPickerList();
    });

    els.birthdaySelect.addEventListener('change', async () => {
      state.selectedBirthdayId = els.birthdaySelect.value;
      syncBirthdayPicker();
      renderSummaryCard();
      renderPotToggles(collectGifts());
      await loadParticipants({ showLoader: true });
    });

    els.btnAddBirthdayChild.addEventListener('click', () => {
      addBirthdayChildRow({ amount: '5' }, true);
    });

    els.btnCopyPhone.addEventListener('click', handleCopyPhone);

    els.btnEditBirthday.addEventListener('click', openEditBirthdayModal);
    els.btnDeleteEvent.addEventListener('click', handleDeleteEvent);

    els.btnFilterAll.addEventListener('click', () => {
      state.listFilter = 'all';
      renderParticipantsList();
    });
    els.btnFilterPending.addEventListener('click', () => {
      state.listFilter = 'pending';
      renderParticipantsList();
    });
    if (els.btnCopyStatus) {
      els.btnCopyStatus.addEventListener('click', () =>
        copyTextWithFeedback(buildBirthdayStatusText(), els.btnCopyStatus, {
          successToast: t('toastStatusCopied'),
          labelKey: 'copyList'
        })
      );
    }
    if (els.btnMyChildFilterUpcoming) {
      els.btnMyChildFilterUpcoming.addEventListener('click', () => {
        state.myChildFilter = 'upcoming';
        renderChildSummary();
      });
    }
    if (els.btnMyChildFilterPending) {
      els.btnMyChildFilterPending.addEventListener('click', () => {
        state.myChildFilter = 'pending';
        renderChildSummary();
      });
    }
    if (els.btnMyChildFilterPast) {
      els.btnMyChildFilterPast.addEventListener('click', () => {
        state.myChildFilter = 'past';
        renderChildSummary();
      });
    }
    els.participantForm.addEventListener('submit', handleParticipantSubmit);

    els.btnOpenForm.addEventListener('click', openParticipantModal);
    els.btnCloseParticipant.addEventListener('click', closeParticipantModal);
    els.participantModal.addEventListener('click', (e) => {
      if (e.target === els.participantModal) closeParticipantModal();
    });

    els.btnNewBirthday.addEventListener('click', openAdminModal);
    els.btnCloseModal.addEventListener('click', closeAdminModal);
    els.btnCancelModal.addEventListener('click', closeAdminModal);
    els.adminModal.addEventListener('click', (e) => {
      if (e.target === els.adminModal) closeAdminModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!els.pickerModal.classList.contains('hidden')) closePicker();
        if (!els.participantModal.classList.contains('hidden')) closeParticipantModal();
        if (!els.adminModal.classList.contains('hidden')) closeAdminModal();
        if (els.pendingModal && !els.pendingModal.classList.contains('hidden')) closePendingModal();
        if (!els.confirmModal.classList.contains('hidden')) closeConfirm(false);
      }
    });

    els.btnConfirmOk.addEventListener('click', () => closeConfirm(true));
    els.btnConfirmCancel.addEventListener('click', () => closeConfirm(false));
    els.confirmModal.addEventListener('click', (e) => {
      if (e.target === els.confirmModal) closeConfirm(false);
    });
    if (els.btnPendingGo) {
      els.btnPendingGo.addEventListener('click', () => {
        closePendingModal();
        state.myChildFilter = 'pending';
        renderChildSummary();
        setActiveTab('my-child');
      });
    }
    if (els.btnPendingClose) {
      els.btnPendingClose.addEventListener('click', closePendingModal);
    }
    if (els.pendingModal) {
      els.pendingModal.addEventListener('click', (e) => {
        if (e.target === els.pendingModal) closePendingModal();
      });
    }
    els.adminForm.addEventListener('submit', handleAdminSubmit);

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') refreshData();
    });
  }

  function init() {
    applyLanguage(state.lang);

    if (!isConfigured()) {
      els.configWarning.classList.remove('hidden');
      return;
    }

    state.supabase = window.supabase.createClient(
      window.APP_CONFIG.SUPABASE_URL,
      window.APP_CONFIG.SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    );

    bindEvents();

    state.urlPin = readPinFromUrlHash();

    const savedPin = localStorage.getItem(STORAGE_PIN_KEY);
    const profile = getProfile();
    const linkMatchesSaved = !state.urlPin || state.urlPin === savedPin;

    if (savedPin && profile && profile.child && profile.parent && linkMatchesSaved) {
      validateAndEnter(savedPin, { silent: true });
    } else {
      showLockScreen();
    }
  }

  init();
})();
