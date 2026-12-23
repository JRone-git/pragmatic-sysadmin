/* ========== BUDDY i18n — Translations ==========
 * 7 languages: English, Spanish, French, German, Portuguese (BR), Chinese (Simplified), Finnish
 * English is the reference: every language must carry exactly the same keys.
 * Verify with: node scripts/check-buddy-i18n.js
 * To add a new language: copy 'en', change the codes, translate values.
 * To use: include this file before app.js.
 */

const TRANSLATIONS = {

  /* ====================== ENGLISH ====================== */
  en: {
    meta: {
      name: "English",
      nativeName: "English",
      code: "en",
      flag: "🇺🇸",
      dateLocale: "en-US",
      emergencyNumber: "911"
    },
    app: {
      brandLine: "Your Everyday Helper",
      greeting: "Hi, I'm {name}",
      madeWith: "Made with care by"
    },
    time: {
      morning: "Good morning ☀️",
      afternoon: "Good afternoon 🌤️",
      evening: "Good evening 🌙"
    },
    emergency: "Emergency — Tap to Call {number}",
    upgrade: {
      title: "Buddy Plus",
      text: "— unlimited contacts, scam check, family dashboard",
      button: "$7/month",
      comingSoon: "Buddy Plus is coming soon",
      modalBody: "Leave your email and we'll let you know when it launches. We'll also send you a free guide: \"5 Conversations to Have with Your Aging Parent About Online Safety.\"",
      emailLabel: "Email",
      notNow: "Not now",
      notify: "Notify Me",
      badEmail: "Please enter a valid email.",
      sent: "Almost done — just press send in your email app.",
      sendHint: "This opens your email app with the address filled in — just press send.",
      orWriteTo: "Or write to",
      saved: "✓ You're on the list!"
    },
    checkin: {
      title: "Today's Check-in",
      empty: "Add your medicines to track them.",
      pending: "{n} medicine{s} to take today",
      partial: "{taken} of {total} taken today",
      done: "All {total} done — great job! 🎉"
    },
    nav: {
      backHome: "← Back to Home",
      backHelp: "← Back to How-To",
      backToHelp: "← Back to How-To",
      language: "Language"
    },
    people: {
      title: "My People",
      hint: "Tap **Call** to ring someone right away.",
      empty: "No people added yet. Tap \"+ Add a Person\" below.",
      add: "+ Add a Person",
      addTitle: "Add a Person",
      delete: "×",
      removeConfirm: "Remove {name}?",
      addPhoto: "Add Photo",
      removePhoto: "Remove Photo",
      photoError: "Couldn't process the image. Try a different one.",
    },
    meds: {
      title: "My Medicines",
      hint: "Tap the green circle when you take a medicine. It resets every day.",
      empty: "No medicines added yet. Tap \"+ Add a Medicine\" below.",
      add: "+ Add a Medicine",
      addTitle: "Add a Medicine",
      taken: "✓ Taken!",
      removeConfirm: "Remove {name}?",
      alarm: "Alarm",
      alarmNotify: "⏰ Time to take {name} ({time})",
      alarmTitle: "⏰ Reminder for {name}",
      alarmHint: "Pick a time each day for Buddy to remind you about this medicine.",
      alarmTime: "Reminder time",
      alarmNote: "Buddy will send a notification when it's time. You can also just tap the green circle on this page when you've taken it.",
      alarmTimeRequired: "Please pick a time.",
      alarmSet: "✓ Alarm set for {time}",
      alarmSetNoNotify: "⏰ Alarm saved for {time} (notifications blocked — allow them in your browser settings)",
      alarmClear: "🔕 Remove this alarm",
      alarmCleared: "✓ Alarm removed",
      alarmDefaultBody: "Time to take your medicine. Tap here when you've taken it.",
      alarmUnsupported: "Your browser doesn't support notifications.",
      alarmDenied: "Notifications are blocked. Allow them in your browser settings to enable alarms."
    },
    safety: {
      title: "Stay Safe",
      checkTitle: "Is this message a scam?",
      checkHint: "Got a weird text, email, or voicemail? Paste it here and Buddy will look for the warning signs.",
      checkButton: "Check This Message",
      placeholder: "Paste the message here…",
      tooShort: "⚠️ Please paste the full message — I need at least a sentence or two to check it.",
      clean: "✅ I don't see the usual warning signs. That doesn't mean it's 100% safe — when in doubt, call the person or company directly using a phone number you look up yourself (not one from the message).",
      risky: "🚨 This looks risky. I spotted {n} warning sign{s}: {hits}. Don't click any links. Don't send money or share codes. Call someone you trust before doing anything.",
      maybe: "⚠️ One thing about this message looks a little odd. If it asks for money, your details or a code, don't act on it — call the person or company directly on a number you look up yourself.",
      danger: "🚨 This has {n} warning sign{s}: {hits}. Don't reply, don't click any links, don't send money or codes. Call the person or company directly on a number you look up yourself.",
      languageNote: "I looked for scam wording in {lang}, and for links and shouting in any language.",
      trustedTitle: "Trusted Numbers",
      trustedHint: "These are the people you trust. If they ask for money or info, double-check by calling them back on a number you know is theirs.",
      emptyTrusted: "Add people you trust from \"My People\" on the home screen.",
      call911: "🚨 Call {number}"
    },
    storage: {
      warn: "This browser is blocking storage, so Buddy cannot save your changes. Everything still works, but it will forget when you close this tab.",
    },
    privacy: {
      body: "Buddy counts how the app is used so I can make it better. No cookies, no ads — and your contacts, medicines and notes never leave this phone.",
      toggle: "Send anonymous usage counts",
      link: "How your data is handled",
    },
    help: {
      title: "How Can I Help?",
      hint: "Step-by-step guides for common phone tasks."
    },
    scamPatterns: {
      urgency: "Urgency pressure",
      payment: "Unusual payment request",
      authority: "Authority impersonation",
      verify: "Account verification ask",
      link: "Pushes you to click a link",
      prize: "Prize/lottery language",
      sensitive: "Asks for sensitive info",
      familyEmergency: "Family emergency scam",
      threat: "Fear-based threats",
      fakeCompany: "Fake company notice",
      shortener: "A shortened link that hides where it goes",
      shouting: "Shouting in capital letters",
    },
    topics: {
      screenshotIphone: {
        title: "How to take a screenshot (iPhone)",
        steps: [
          "Look at the screen you want to capture.",
          "Press the Side button (right edge) and the Volume Up button (left edge) at the SAME time.",
          "Let go quickly. The screen will flash white.",
          "The picture is saved in your Photos app. Open Photos to find it."
        ]
      },
      screenshotAndroid: {
        title: "How to take a screenshot (Android)",
        steps: [
          "Look at the screen you want to capture.",
          "Press the Power button (right edge) and the Volume Down button at the SAME time.",
          "Let go quickly. You'll hear a click or see a flash.",
          "The picture is saved in your Photos or Gallery app."
        ]
      },
      facetime: {
        title: "How to video call your family (iPhone)",
        steps: [
          "Open the FaceTime app. It's a green icon with a white video camera.",
          "Tap the person you want to call from your contacts.",
          "Tap the round video camera button (not the phone one).",
          "Wait for them to answer. Wave hi!",
          "Tap the red phone button when you're done to hang up."
        ]
      },
      duo: {
        title: "How to video call your family (Android)",
        steps: [
          "Open the Google Meet or Duo app.",
          "Tap Search contacts at the top.",
          "Pick the person you want to call.",
          "Tap the video camera button.",
          "Wait for them to answer. Tap the red button to hang up."
        ]
      },
      sendphoto: {
        title: "How to send a photo by text",
        steps: [
          "Open the Messages app. It's a green icon with a white speech bubble.",
          "Tap on the conversation with the person you want to send to.",
          "Tap the camera icon (📷) next to the typing area.",
          "Pick the photo you want from your camera roll.",
          "Tap the blue arrow to send it."
        ]
      },
      wifi: {
        title: "How to connect to Wi-Fi",
        steps: [
          "Open Settings. Look for a gray gear icon ⚙️ on your home screen.",
          "Tap Wi-Fi.",
          "You'll see a list of network names. Tap your home network.",
          "Type the password. It's usually on a sticker on your Wi-Fi router.",
          "Tap Join or Connect. You're online when you see a blue check mark."
        ]
      },
      update: {
        title: "How to update your phone",
        steps: [
          "Plug your phone into a charger. Updates need power.",
          "Make sure you're connected to Wi-Fi.",
          "Open Settings ⚙️.",
          "Tap General (iPhone) or System (Android).",
          "Tap Software Update.",
          "Tap Download and Install. Wait — don't unplug! It can take 15-30 minutes."
        ]
      },
      password: {
        title: "I forgot my password",
        steps: [
          "On the screen where it asks for your password, look for \"Forgot password?\"",
          "Tap it.",
          "Enter your email or phone number when asked.",
          "Check your email or text messages for a code.",
          "Type in the code.",
          "Make a new password you'll remember. Write it down on paper and keep it safe!"
        ]
      },
      textsize: {
        title: "How to make text bigger",
        steps: [
          "Open Settings ⚙️.",
          "Tap Display & Brightness (iPhone) or Display (Android).",
          "Tap Text Size.",
          "Drag the slider to the right to make text bigger.",
          "You can also turn on \"Bold Text\" for easier reading."
        ]
      },
      ringtone: {
        title: "How to make my phone ring louder",
        steps: [
          "Look on the left side of your phone. You'll see two buttons.",
          "The top button makes it louder. The bottom one makes it quieter.",
          "Press the TOP button many times until you see the volume all the way up.",
          "If it's still quiet, open Settings ⚙️, then Sounds, and turn off \"Silent Mode\"."
        ]
      }
    },
    toast: {
      added: "Added",
      removed: "Removed",
      saved: "Saved",
    },
    feedback: {
      prompt: "How is Buddy working for you?",
      easy: "Easy 👍",
      hard: "Hard 👎",
      thanks: "Thanks for the feedback!",
      easyThanks: "Glad to hear it!",
      hardSorry: "Sorry about that. What was hard?",
      placeholder: "What was confusing? (optional)",
      send: "Send",
      skip: "Skip",
      sent: "✓ Thanks!",
      shareTitle: "Know someone who'd like Buddy?",
      shareBody: "I'm using Buddy — a simple app for older family members. One-tap calls to family, medicine reminders, scam checker. Free, no signup.",
      shareButton: "Share Buddy"
    },
    tiles: {
      people: { label: "My People", sub: "Family & friends" },
      meds:  { label: "Medicines", sub: "Reminders & check-off" },
      notes: { label: "My Notes", sub: "Passwords & things to remember" },
      safety: { label: "Stay Safe", sub: "Scam check, trusted calls" },
      help:  { label: "How-To", sub: "Step-by-step guides" },
    },
    notes: {
      title: "My Notes",
      hint: "Passwords, phone numbers, and other things you want to remember. Protected by your PIN.",
      pinSetTitle: "Set a PIN",
      pinSetBody: "Pick 4 numbers you'll remember. You'll type this each time you want to see your notes.",
      pinConfirmTitle: "Type it again",
      pinConfirmBody: "Type the same 4 numbers one more time to make sure.",
      pinEnterTitle: "Enter your PIN",
      pinEnterBody: "Type your 4-digit PIN to see your notes.",
      pinWarning: "⚠️ If you forget your PIN you can reset it, but your notes will be deleted. Choose something you will remember.",
      pinForgot: "Forgot your PIN?",
      pinResetBody: "Your notes cannot be recovered without your PIN. Resetting will delete your notes, but your medicines, contacts and alarms will stay. Continue?",
      pinResetDone: "✓ PIN reset — your notes were deleted",
      pinTriesLeft: "{count} attempt{s} left before a short wait.",
      pinTooMany: "Too many wrong tries. Wait {count} second{s} before trying again.",
      changePin: "🔑 Change PIN",
      pinChangeTitle: "Choose a new PIN",
      pinError: "Wrong PIN. Try again.",
      pinMismatch: "PINs didn't match. Try again.",
      pinSaved: "✓ PIN set",
      empty: "No notes yet. Tap below to add your first one.",
      addCta: "+ Add a Note",
      addTitle: "Add a Note",
      editTitle: "Edit Note",
      lock: "🔒 Lock Notes",
      pinClear: "Clear",
      pinDelete: "Delete last digit",
      copy: "Copy",
      edit: "Edit",
      delete: "Delete",
      copied: "✓ Copied to clipboard",
      copyFailed: "Couldn't copy. Try selecting the text manually.",
      deleted: "✓ Note deleted",
      confirmDelete: "Delete this note? This can't be undone.",
      cat: {
        password: "Password",
        phone: "Phone",
        address: "Address",
        other: "Other",
      },
    },
    form: {
      name: "Name",
      phone: "Phone number",
      relation: "How are they related? (optional)",
      medTime: "When to take it",
      notes: "Notes (optional)",
      title: "Title",
      content: "Content",
      category: "Category",
      placeholderPersonName: "e.g. Sarah (daughter)",
      placeholderPhone: "555-123-4567",
      placeholderRelation: "e.g. Family, Doctor, Neighbor",
      placeholderMedName: "e.g. Blood pressure pill",
      placeholderMedTime: "e.g. Morning, Noon, Evening, Bedtime",
      placeholderNotes: "e.g. Take with food",
      placeholderEmail: "you@example.com",
      placeholderNoteTitle: "e.g. WiFi password, Doctor's number",
      placeholderNoteContent: "The actual thing you want to remember",
      cancel: "Cancel",
      save: "Save",
      needName: "Please enter a name.",
      needPhone: "Please enter a phone number so the Call button works.",
      needContent: "Please write the thing you want to remember.",
    },
    onboarding: {
      welcome: {
        title: "Welcome to Buddy",
        body: "I'm here to help you stay connected with family, remember your medicines, and stay safe from scams.",
        steps: "Let's set me up together. Just 4 short steps.",
        cta: "Let's Go",
      },
      people: {
        title: "Add your people",
        body: "These are the family and friends you want to call quickly. You can add more anytime.",
        addCta: "+ Add a person",
        empty: "No people added yet. Tap below to add your first.",
      },
      meds: {
        title: "Medicine reminders",
        body: "What medicines do you take? I'll remind you at the right time each day.",
        addCta: "+ Add a medicine",
        empty: "No medicines added yet. Tap below to add your first.",
      },
      size: {
        title: "How big should things be?",
        body: "Choose a size that's comfortable for your eyes.",
        comfortable: "Comfortable",
        large: "Large",
        extraLarge: "Extra Large",
      },
      back: "Back",
      stepOf: "Step {n} of {total}",
      next: "Next",
      skip: "Set up later",
      finish: "All Set!",
      reopen: "Re-run Setup Wizard",
      toastSkip: "You can set me up anytime from the How-To screen.",
      toastDone: "✓ You're all set! Welcome to Buddy.",
    },
  },

  /* ====================== SPANISH ====================== */
  es: {
    meta: {
      name: "Spanish",
      nativeName: "Español",
      code: "es",
      flag: "🇪🇸",
      dateLocale: "es-ES",
      emergencyNumber: "911"
    },
    app: {
      brandLine: "Tu ayudante cotidiano",
      greeting: "Hola, soy {name}",
      madeWith: "Hecho con cariño por"
    },
    time: {
      morning: "Buenos días ☀️",
      afternoon: "Buenas tardes 🌤️",
      evening: "Buenas noches 🌙"
    },
    tiles: {
      people: { label: "Mis Personas", sub: "Familia y amigos" },
      meds:  { label: "Medicinas", sub: "Recordatorios y checks" },
      notes: { label: "Mis Notas", sub: "Contraseñas y cosas para recordar" },
      safety: { label: "Seguridad", sub: "Detector de estafas" },
      help:  { label: "Cómo Hacer", sub: "Guías paso a paso" },
    },
    emergency: "Emergencia — Toca para Llamar al {number}",
    upgrade: {
      title: "Buddy Plus",
      text: "— contactos ilimitados, detector de estafas, panel familiar",
      button: "$7/mes",
      comingSoon: "Buddy Plus viene pronto",
      modalBody: "Deja tu correo y te avisaremos cuando se lance. También te enviaremos una guía gratis: \"5 Conversaciones Para Tener Con Tu Padre Sobre Seguridad En Línea.\"",
      emailLabel: "Correo electrónico",
      notNow: "Ahora no",
      notify: "Avísame",
      badEmail: "Por favor, ingresa un correo válido.",
      sent: "Ya casi está — solo pulsa enviar en tu app de correo.",
      sendHint: "Esto abre tu app de correo con la dirección rellenada — solo pulsa enviar.",
      orWriteTo: "O escribe a",
      saved: "✓ ¡Estás en la lista!"
    },
    checkin: {
      title: "Chequeo de Hoy",
      empty: "Agrega tus medicinas para rastrearlas.",
      pending: "{n} medicina{s} para tomar hoy",
      partial: "{taken} de {total} tomada{s} hoy",
      done: "¡Las {total} listas — bien hecho! 🎉"
    },
    nav: {
      backHome: "← Volver al Inicio",
      backHelp: "← Volver a Cómo Hacer",
      backToHelp: "← Volver a Cómo Hacer",
      language: "Idioma"
    },
    people: {
      title: "Mis Personas",
      hint: "Toca **Llamar** para llamar a alguien ahora mismo.",
      empty: "Aún no has agregado personas. Toca \"+ Agregar Persona\" abajo.",
      add: "+ Agregar Persona",
      addTitle: "Agregar Persona",
      delete: "×",
      removeConfirm: "¿Eliminar a {name}?",
      addPhoto: "Añadir Foto",
      removePhoto: "Quitar Foto",
      photoError: "No se pudo procesar la imagen. Prueba con otra."
    },
    meds: {
      title: "Mis Medicinas",
      hint: "Toca el círculo verde cuando tomes una medicina. Se reinicia cada día.",
      empty: "Aún no has agregado medicinas. Toca \"+ Agregar Medicina\" abajo.",
      add: "+ Agregar Medicina",
      addTitle: "Agregar Medicina",
      taken: "✓ ¡Tomada!",
      removeConfirm: "¿Eliminar {name}?",
      alarm: "Alarma",
      alarmNotify: "⏰ Hora de tomar {name} ({time})",
      alarmTitle: "⏰ Recordatorio para {name}",
      alarmHint: "Elige una hora cada día para que Buddy te recuerde esta medicina.",
      alarmTime: "Hora del recordatorio",
      alarmNote: "Buddy enviará una notificación cuando sea la hora. También puedes tocar el círculo verde en esta página cuando la hayas tomado.",
      alarmTimeRequired: "Por favor, elige una hora.",
      alarmSet: "✓ Alarma puesta para las {time}",
      alarmSetNoNotify: "⏰ Alarma guardada para las {time} (notificaciones bloqueadas — permítelas en los ajustes de tu navegador)",
      alarmClear: "🔕 Quitar esta alarma",
      alarmCleared: "✓ Alarma quitada",
      alarmDefaultBody: "Es hora de tomar tu medicina. Toca aquí cuando la hayas tomado.",
      alarmUnsupported: "Tu navegador no soporta notificaciones.",
      alarmDenied: "Las notificaciones están bloqueadas. Permítelas en los ajustes de tu navegador para activar las alarmas."
    },
    notes: {
      title: "Mis Notas",
      hint: "Contraseñas, números de teléfono y otras cosas que quieres recordar. Protegido con tu PIN.",
      pinSetTitle: "Elige un PIN",
      pinSetBody: "Elige 4 números que recuerdes. Los escribirás cada vez que quieras ver tus notas.",
      pinConfirmTitle: "Escríbelo otra vez",
      pinConfirmBody: "Escribe los mismos 4 números una vez más para asegurarnos.",
      pinEnterTitle: "Escribe tu PIN",
      pinEnterBody: "Escribe tu PIN de 4 dígitos para ver tus notas.",
      pinWarning: "⚠️ Si olvidas tu PIN puedes restablecerlo, pero se borrarán tus notas. Elige uno que recuerdes.",
      pinForgot: "¿Olvidaste tu PIN?",
      pinResetBody: "Tus notas no se pueden recuperar sin tu PIN. Al restablecerlo se borrarán tus notas, pero tus medicamentos, contactos y alarmas se conservan. ¿Continuar?",
      pinResetDone: "✓ PIN restablecido — se borraron tus notas",
      pinTriesLeft: "Quedan {count} intento{s} antes de una pausa.",
      pinTooMany: "Demasiados intentos incorrectos. Espera {count} segundo{s} antes de intentarlo de nuevo.",
      changePin: "🔑 Cambiar el PIN",
      pinChangeTitle: "Elige un PIN nuevo",
      pinError: "PIN incorrecto. Inténtalo otra vez.",
      pinMismatch: "Los PIN no coinciden. Inténtalo otra vez.",
      pinSaved: "✓ PIN guardado",
      empty: "Todavía no hay notas. Toca abajo para añadir la primera.",
      addCta: "+ Añadir una nota",
      addTitle: "Añadir una nota",
      editTitle: "Editar la nota",
      lock: "🔒 Bloquear las notas",
      pinClear: "Borrar",
      pinDelete: "Borrar último dígito",
      copy: "Copiar",
      edit: "Editar",
      delete: "Eliminar",
      copied: "✓ Copiado al portapapeles",
      copyFailed: "No se pudo copiar. Intenta seleccionar el texto a mano.",
      deleted: "✓ Nota eliminada",
      confirmDelete: "¿Eliminar esta nota? Esto no se puede deshacer.",
      cat: {
        password: "Contraseña",
        phone: "Teléfono",
        address: "Dirección",
        other: "Otro",
      },
    },
    onboarding: {
      welcome: {
        title: "Bienvenido a Buddy",
        body: "Estoy aquí para ayudarte a mantener el contacto con tu familia, acordarte de tus medicamentos y evitar estafas.",
        steps: "Vamos a configurarme juntos. Solo 4 pasos cortos.",
        cta: "Vamos",
      },
      people: {
        title: "Añade a tus personas",
        body: "Estas son las personas de tu familia y tus amigos a las que quieres llamar rápido. Puedes añadir más cuando quieras.",
        addCta: "+ Añadir una persona",
        empty: "Todavía no has añadido a nadie. Toca abajo para añadir la primera.",
      },
      meds: {
        title: "Recordatorios de medicación",
        body: "¿Qué medicación tomas? Te lo recordaré a la hora correcta cada día.",
        addCta: "+ Añadir un medicamento",
        empty: "Todavía no has añadido medicación. Toca abajo para añadir la primera.",
      },
      size: {
        title: "¿Qué tan grande debe ser?",
        body: "Elige un tamaño que te resulte cómodo a la vista.",
        comfortable: "Cómodo",
        large: "Grande",
        extraLarge: "Muy grande",
      },
      back: "Atrás",
      stepOf: "Paso {n} de {total}",
      next: "Siguiente",
      skip: "Configurar más tarde",
      finish: "¡Todo listo!",
      reopen: "Repetir la configuración",
      toastSkip: "Puedes configurarme cuando quieras desde la pantalla de ayuda.",
      toastDone: "✓ ¡Ya está todo listo! Bienvenido a Buddy.",
    },
    safety: {
      title: "Seguridad",
      checkTitle: "¿Es este mensaje una estafa?",
      checkHint: "¿Recibiste un mensaje raro? Pégalo aquí y Buddy buscará señales de alerta.",
      checkButton: "Revisar Este Mensaje",
      placeholder: "Pega el mensaje aquí…",
      tooShort: "⚠️ Pega el mensaje completo — necesito al menos una o dos frases para revisarlo.",
      clean: "✅ No veo las señales de alerta usuales. Eso no significa que sea 100% seguro — si tienes dudas, llama directamente usando un número que tú mismo busques.",
      risky: "🚨 Esto parece riesgoso. Detecté {n} señal{es} de alerta: {hits}. No hagas clic en enlaces. No envíes dinero ni códigos. Llama a alguien de confianza antes de actuar.",
      maybe: "⚠️ Algo en este mensaje se ve un poco raro. Si te pide dinero, tus datos o un código, no actúes — llama directamente a la persona o la empresa con un número que tú busques.",
      danger: "🚨 Esto tiene {n} señal{es} de alerta: {hits}. No respondas, no hagas clic en enlaces, no envíes dinero ni códigos. Llama directamente a la persona o la empresa con un número que tú busques.",
      languageNote: "Busqué señales de estafa en {lang}, y enlaces y mayúsculas en cualquier idioma.",
      trustedTitle: "Números de Confianza",
      trustedHint: "Estas son las personas en las que confías. Si piden dinero, verifica llamándolas a un número que ya conoces.",
      emptyTrusted: "Agrega personas de confianza desde \"Mis Personas\" en el inicio.",
      call911: "🚨 Llamar al {number}"
    },
    storage: {
      warn: "Este navegador está bloqueando el almacenamiento, así que Buddy no puede guardar tus cambios. Todo sigue funcionando, pero olvidará todo cuando cierres esta pestaña.",
    },
    privacy: {
      body: "Buddy cuenta cómo se usa la app para poder mejorarla. Sin cookies, sin anuncios — y tus contactos, medicamentos y notas nunca salen de este teléfono.",
      toggle: "Enviar recuentos de uso anónimos",
      link: "Cómo se tratan tus datos",
    },
    help: {
      title: "¿Cómo Puedo Ayudar?",
      hint: "Guías paso a paso para tareas comunes del teléfono."
    },
    form: {
      name: "Nombre",
      phone: "Número de teléfono",
      relation: "¿Cómo se relaciona? (opcional)",
      medTime: "Cuándo tomarla",
      notes: "Notas (opcional)",
      title: "Título",
      content: "Contenido",
      category: "Categoría",
      placeholderPersonName: "ej. Sara (hija)",
      placeholderPhone: "555-123-4567",
      placeholderRelation: "ej. Familia, Doctor, Vecino",
      placeholderMedName: "ej. Pastilla para la presión",
      placeholderMedTime: "ej. Mañana, Mediodía, Noche",
      placeholderNotes: "ej. Con comida",
      placeholderEmail: "tu@correo.com",
      placeholderNoteTitle: "p. ej. contraseña del wifi, número del médico",
      placeholderNoteContent: "Lo que quieres recordar de verdad",
      cancel: "Cancelar",
      save: "Guardar",
      needName: "Por favor, ingresa un nombre.",
      needPhone: "Por favor, ingresa un número de teléfono para que Llamar funcione.",
      needContent: "Escribe lo que quieres recordar.",
    },
    scamPatterns: {
      urgency: "Presión de urgencia",
      payment: "Pago inusual",
      authority: "Suplantación de autoridad",
      verify: "Pide verificar cuenta",
      link: "Empuja a hacer clic",
      prize: "Lenguaje de premio",
      sensitive: "Pide información sensible",
      familyEmergency: "Estafa familiar de emergencia",
      threat: "Amenazas de miedo",
      fakeCompany: "Aviso falso de empresa",
      shortener: "Un enlace corto que esconde a dónde lleva",
      shouting: "Gritando en mayúsculas",
    },
    topics: {
      screenshotIphone: {
        title: "Cómo tomar una captura de pantalla (iPhone)",
        steps: [
          "Mira la pantalla que quieres capturar.",
          "Presiona el botón lateral (borde derecho) y el botón de Subir Volumen (borde izquierdo) AL MISMO TIEMPO.",
          "Suéltalos rápido. La pantalla parpadeará en blanco.",
          "La imagen se guarda en tu app de Fotos. Abre Fotos para encontrarla."
        ]
      },
      screenshotAndroid: {
        title: "Cómo tomar una captura de pantalla (Android)",
        steps: [
          "Mira la pantalla que quieres capturar.",
          "Presiona el botón de Encendido (borde derecho) y el botón de Bajar Volumen AL MISMO TIEMPO.",
          "Suéltalos rápido. Escucharás un clic o verás un flash.",
          "La imagen se guarda en tu app de Fotos o Galería."
        ]
      },
      facetime: {
        title: "Cómo hacer videollamada a tu familia (iPhone)",
        steps: [
          "Abre la app FaceTime. Es un ícono verde con una cámara de video blanca.",
          "Toca a la persona que quieres llamar de tus contactos.",
          "Toca el botón redondo de la cámara de video (no el del teléfono).",
          "Espera a que contesten. ¡Saluda!",
          "Toca el botón rojo del teléfono cuando termines para colgar."
        ]
      },
      duo: {
        title: "Cómo hacer videollamada a tu familia (Android)",
        steps: [
          "Abre la app Google Meet o Duo.",
          "Toca Buscar contactos arriba.",
          "Elige a la persona que quieres llamar.",
          "Toca el botón de la cámara de video.",
          "Espera a que contesten. Toca el botón rojo para colgar."
        ]
      },
      sendphoto: {
        title: "Cómo enviar una foto por mensaje",
        steps: [
          "Abre la app de Mensajes. Es un ícono verde con un globo blanco.",
          "Toca la conversación con la persona a la que quieres enviar.",
          "Toca el ícono de cámara (📷) junto al área de escritura.",
          "Elige la foto que quieres de tu carrete.",
          "Toca la flecha azul para enviarla."
        ]
      },
      wifi: {
        title: "Cómo conectarse a Wi-Fi",
        steps: [
          "Abre Ajustes. Busca un ícono gris de engranaje ⚙️ en tu pantalla de inicio.",
          "Toca Wi-Fi.",
          "Verás una lista de redes. Toca tu red de casa.",
          "Escribe la contraseña. Usually está en una etiqueta en tu router.",
          "Toca Unirse o Conectar. Estás conectado cuando veas una palomita azul."
        ]
      },
      update: {
        title: "Cómo actualizar tu teléfono",
        steps: [
          "Conecta tu teléfono a un cargador. Las actualizaciones necesitan energía.",
          "Asegúrate de estar conectado a Wi-Fi.",
          "Abre Ajustes ⚙️.",
          "Toca General (iPhone) o Sistema (Android).",
          "Toca Actualización de Software.",
          "Toca Descargar e Instalar. ¡Espera — no desconectes! Tarda 15-30 minutos."
        ]
      },
      password: {
        title: "Olvidé mi contraseña",
        steps: [
          "Donde pide tu contraseña, busca \"¿Olvidaste tu contraseña?\"",
          "Tócala.",
          "Ingresa tu correo o número de teléfono.",
          "Revisa tu correo o mensajes para un código.",
          "Escribe el código.",
          "Crea una nueva contraseña que recuerdes. ¡Anótala en papel y guárdala!"
        ]
      },
      textsize: {
        title: "Cómo agrandar el texto",
        steps: [
          "Abre Ajustes ⚙️.",
          "Toca Pantalla y Brillo (iPhone) o Pantalla (Android).",
          "Toca Tamaño del Texto.",
          "Arrastra el control a la derecha para hacer el texto más grande.",
          "También puedes activar \"Texto en Negrita\" para leer mejor."
        ]
      },
      ringtone: {
        title: "Cómo hacer que suene más fuerte mi teléfono",
        steps: [
          "Mira el lado izquierdo de tu teléfono. Verás dos botones.",
          "El botón superior sube el volumen. El inferior lo baja.",
          "Presiona el botón SUPERIOR muchas veces hasta que esté al máximo.",
          "Si sigue bajo, abre Ajustes ⚙️, luego Sonidos, y desactiva \"Modo Silencio\"."
        ]
      }
    },
    toast: {
      added: "Agregado",
      removed: "Eliminado",
      saved: "Guardado",
    },
    feedback: {
      prompt: "¿Qué tal te va con Buddy?",
      easy: "Fácil 👍",
      hard: "Difícil 👎",
      thanks: "¡Gracias por tu opinión!",
      easyThanks: "¡Me alegra!",
      hardSorry: "Lo siento. ¿Qué fue difícil?",
      placeholder: "¿Qué fue confuso? (opcional)",
      send: "Enviar",
      skip: "Omitir",
      sent: "✓ ¡Gracias!",
      shareTitle: "¿Conoces a alguien a quien le gustaría Buddy?",
      shareBody: "Estoy usando Buddy — una app sencilla para familiares mayores. Llamadas con un toque, recordatorios de medicinas, detector de estafas. Gratis, sin registro.",
      shareButton: "Compartir Buddy"
    }
  },

  /* ====================== FRENCH ====================== */
  fr: {
    meta: {
      name: "French",
      nativeName: "Français",
      code: "fr",
      flag: "🇫🇷",
      dateLocale: "fr-FR",
      emergencyNumber: "112"
    },
    app: {
      brandLine: "Votre assistant au quotidien",
      greeting: "Bonjour, je suis {name}",
      madeWith: "Fait avec soin par"
    },
    time: {
      morning: "Bonjour ☀️",
      afternoon: "Bon après-midi 🌤️",
      evening: "Bonsoir 🌙"
    },
    tiles: {
      people: { label: "Mes Proches", sub: "Famille et amis" },
      meds:  { label: "Médicaments", sub: "Rappels et suivi" },
      notes: { label: "Mes Notes", sub: "Mots de passe et choses à retenir" },
      safety: { label: "En Sécurité", sub: "Vérifier les arnaques" },
      help:  { label: "Comment Faire", sub: "Guides étape par étape" },
    },
    emergency: "Urgence — Appuyez pour appeler le {number}",
    upgrade: {
      title: "Buddy Plus",
      text: "— contacts illimités, détecteur d'arnaques, tableau familial",
      button: "7 $/mois",
      comingSoon: "Buddy Plus arrive bientôt",
      modalBody: "Laissez votre email et nous vous préviendrons au lancement. Nous vous enverrons aussi un guide gratuit : \"5 conversations à avoir avec votre parent âgé sur la sécurité en ligne.\"",
      emailLabel: "Email",
      notNow: "Pas maintenant",
      notify: "Me prévenir",
      badEmail: "Veuillez entrer un email valide.",
      sent: "C'est presque fait — il ne reste qu'à appuyer sur envoyer dans votre app de courrier.",
      sendHint: "Cela ouvre votre app de courrier avec l'adresse pré-remplie — il ne reste qu'à appuyer sur envoyer.",
      orWriteTo: "Ou écrivez à",
      saved: "✓ Vous êtes inscrit !"
    },
    checkin: {
      title: "Bilan du Jour",
      empty: "Ajoutez vos médicaments pour les suivre.",
      pending: "{n} médicament{s} à prendre aujourd'hui",
      partial: "{taken} sur {total} pris aujourd'hui",
      done: "Les {total} pris — bravo ! 🎉"
    },
    nav: {
      backHome: "← Retour à l'accueil",
      backHelp: "← Retour à Comment Faire",
      backToHelp: "← Retour à Comment Faire",
      language: "Langue"
    },
    people: {
      title: "Mes Proches",
      hint: "Appuyez sur **Appeler** pour joindre quelqu'un tout de suite.",
      empty: "Aucun proche ajouté. Appuyez sur \"+ Ajouter une personne\" ci-dessous.",
      add: "+ Ajouter une personne",
      addTitle: "Ajouter une personne",
      delete: "×",
      removeConfirm: "Supprimer {name} ?",
      addPhoto: "Ajouter une photo",
      removePhoto: "Supprimer la photo",
      photoError: "Impossible de traiter l'image. Essayez-en une autre."
    },
    meds: {
      title: "Mes Médicaments",
      hint: "Appuyez sur le cercle vert quand vous prenez un médicament. Réinitialisé chaque jour.",
      empty: "Aucun médicament ajouté. Appuyez sur \"+ Ajouter un médicament\" ci-dessous.",
      add: "+ Ajouter un médicament",
      addTitle: "Ajouter un médicament",
      taken: "✓ Pris !",
      removeConfirm: "Supprimer {name} ?",
      alarm: "Alarme",
      alarmNotify: "⏰ Il est temps de prendre {name} ({time})",
      alarmTitle: "⏰ Rappel pour {name}",
      alarmHint: "Choisissez une heure chaque jour pour que Buddy vous rappelle ce médicament.",
      alarmTime: "Heure du rappel",
      alarmNote: "Buddy enverra une notification quand ce sera l'heure. Vous pouvez aussi toucher le cercle vert sur cette page quand vous l'avez pris.",
      alarmTimeRequired: "Veuillez choisir une heure.",
      alarmSet: "✓ Alarme réglée pour {time}",
      alarmSetNoNotify: "⏰ Alarme enregistrée pour {time} (notifications bloquées — autorisez-les dans les paramètres de votre navigateur)",
      alarmClear: "🔕 Supprimer cette alarme",
      alarmCleared: "✓ Alarme supprimée",
      alarmDefaultBody: "C'est l'heure de prendre votre médicament. Appuyez ici quand vous l'avez pris.",
      alarmUnsupported: "Votre navigateur ne supporte pas les notifications.",
      alarmDenied: "Les notifications sont bloquées. Autorisez-les dans les paramètres de votre navigateur pour activer les alarmes."
    },
    notes: {
      title: "Mes Notes",
      hint: "Mots de passe, numéros de téléphone et autres choses que vous voulez retenir. Protégé par votre code.",
      pinSetTitle: "Choisissez un code",
      pinSetBody: "Choisissez 4 chiffres dont vous vous souviendrez. Vous les taperez chaque fois que vous voudrez voir vos notes.",
      pinConfirmTitle: "Tapez-le encore",
      pinConfirmBody: "Tapez les mêmes 4 chiffres une fois de plus pour vérifier.",
      pinEnterTitle: "Entrez votre code",
      pinEnterBody: "Tapez votre code à 4 chiffres pour voir vos notes.",
      pinWarning: "⚠️ Si vous oubliez votre code, vous pouvez le réinitialiser, mais vos notes seront supprimées. Choisissez un code dont vous vous souviendrez.",
      pinForgot: "Code oublié ?",
      pinResetBody: "Vos notes ne peuvent pas être récupérées sans votre code. La réinitialisation supprimera vos notes, mais vos médicaments, vos contacts et vos alarmes resteront. Continuer ?",
      pinResetDone: "✓ Code réinitialisé — vos notes ont été supprimées",
      pinTriesLeft: "Il reste {count} essai{s} avant une courte pause.",
      pinTooMany: "Trop d'essais incorrects. Attendez {count} seconde{s} avant de réessayer.",
      changePin: "🔑 Changer le code",
      pinChangeTitle: "Choisissez un nouveau code",
      pinError: "Code incorrect. Réessayez.",
      pinMismatch: "Les codes ne correspondent pas. Réessayez.",
      pinSaved: "✓ Code enregistré",
      empty: "Pas encore de notes. Appuyez ci-dessous pour ajouter la première.",
      addCta: "+ Ajouter une note",
      addTitle: "Ajouter une note",
      editTitle: "Modifier la note",
      lock: "🔒 Verrouiller les notes",
      pinClear: "Effacer",
      pinDelete: "Effacer le dernier chiffre",
      copy: "Copier",
      edit: "Modifier",
      delete: "Supprimer",
      copied: "✓ Copié dans le presse-papiers",
      copyFailed: "Impossible de copier. Essayez de sélectionner le texte à la main.",
      deleted: "✓ Note supprimée",
      confirmDelete: "Supprimer cette note ? C'est impossible de l'annuler.",
      cat: {
        password: "Mot de passe",
        phone: "Téléphone",
        address: "Adresse",
        other: "Autre",
      },
    },
    onboarding: {
      welcome: {
        title: "Bienvenue dans Buddy",
        body: "Je suis là pour vous aider à rester en contact avec votre famille, à penser à vos médicaments et à vous protéger des arnaques.",
        steps: "Configurons-moi ensemble. Juste 4 étapes courtes.",
        cta: "C'est parti",
      },
      people: {
        title: "Ajoutez vos proches",
        body: "Voici les personnes de votre famille et vos amis que vous voulez appeler vite. Vous pouvez en ajouter d'autres à tout moment.",
        addCta: "+ Ajouter une personne",
        empty: "Aucune personne pour l'instant. Appuyez ci-dessous pour ajouter la première.",
      },
      meds: {
        title: "Rappels de médicaments",
        body: "Quels médicaments prenez-vous ? Je vous le rappellerai à la bonne heure chaque jour.",
        addCta: "+ Ajouter un médicament",
        empty: "Aucun médicament pour l'instant. Appuyez ci-dessous pour ajouter le premier.",
      },
      size: {
        title: "Quelle taille choisir ?",
        body: "Choisissez une taille confortable pour vos yeux.",
        comfortable: "Confortable",
        large: "Grande",
        extraLarge: "Très grande",
      },
      back: "Retour",
      stepOf: "Étape {n} sur {total}",
      next: "Suivant",
      skip: "Configurer plus tard",
      finish: "C'est prêt !",
      reopen: "Refaire la configuration",
      toastSkip: "Vous pouvez me configurer à tout moment depuis l'écran d'aide.",
      toastDone: "✓ C'est prêt ! Bienvenue dans Buddy.",
    },
    safety: {
      title: "En Sécurité",
      checkTitle: "Ce message est-il une arnaque ?",
      checkHint: "Vous avez reçu un message bizarre ? Collez-le ici et Buddy cherchera les signes d'alerte.",
      checkButton: "Vérifier ce message",
      placeholder: "Collez le message ici…",
      tooShort: "⚠️ Collez le message complet — j'ai besoin d'au moins une ou deux phrases.",
      clean: "✅ Je ne vois pas les signes d'alerte habituels. Cela ne signifie pas que c'est sûr à 100 % — en cas de doute, appelez directement en utilisant un numéro que vous avez trouvé vous-même.",
      risky: "🚨 Cela semble risqué. J'ai repéré {n} signe{s} d'alerte : {hits}. Ne cliquez pas sur les liens. N'envoyez pas d'argent ni de codes. Appelez quelqu'un de confiance avant d'agir.",
      maybe: "⚠️ Quelque chose dans ce message semble un peu bizarre. S'il demande de l'argent, vos informations ou un code, n'agissez pas — appelez directement la personne ou l'entreprise à un numéro que vous cherchez vous-même.",
      danger: "🚨 Ce message contient {n} signal{s} d'alerte : {hits}. Ne répondez pas, ne cliquez sur aucun lien, n'envoyez ni argent ni codes. Appelez directement la personne ou l'entreprise à un numéro que vous cherchez vous-même.",
      languageNote: "J'ai cherché des mots d'arnaque en {lang}, et des liens et des majuscules dans n'importe quelle langue.",
      trustedTitle: "Numéros de confiance",
      trustedHint: "Voici les personnes en qui vous avez confiance. Si elles demandent de l'argent, vérifiez en les rappelant à un numéro que vous connaissez.",
      emptyTrusted: "Ajoutez des proches de confiance depuis \"Mes Proches\" sur l'accueil.",
      call911: "🚨 Appeler le {number}"
    },
    storage: {
      warn: "Ce navigateur bloque le stockage, donc Buddy ne peut pas enregistrer vos modifications. Tout fonctionne, mais il oubliera tout quand vous fermerez cet onglet.",
    },
    privacy: {
      body: "Buddy compte comment l'application est utilisée pour que je puisse l'améliorer. Pas de cookies, pas de publicités — et vos contacts, vos médicaments et vos notes ne quittent jamais ce téléphone.",
      toggle: "Envoyer des compteurs d'utilisation anonymes",
      link: "Comment vos données sont traitées",
    },
    help: {
      title: "Comment Puis-je Aider ?",
      hint: "Guides étape par étape pour les tâches courantes sur téléphone."
    },
    form: {
      name: "Nom",
      phone: "Numéro de téléphone",
      relation: "Quel est le lien ? (optionnel)",
      medTime: "Quand le prendre",
      notes: "Notes (optionnel)",
      title: "Titre",
      content: "Contenu",
      category: "Catégorie",
      placeholderPersonName: "ex. Sarah (fille)",
      placeholderPhone: "555-123-4567",
      placeholderRelation: "ex. Famille, Médecin, Voisin",
      placeholderMedName: "ex. Pilule pour la tension",
      placeholderMedTime: "ex. Matin, Midi, Soir, Coucher",
      placeholderNotes: "ex. Avec de la nourriture",
      placeholderEmail: "vous@exemple.com",
      placeholderNoteTitle: "p. ex. mot de passe Wi-Fi, numéro du médecin",
      placeholderNoteContent: "Ce que vous voulez vraiment retenir",
      cancel: "Annuler",
      save: "Enregistrer",
      needName: "Veuillez entrer un nom.",
      needPhone: "Veuillez entrer un numéro pour que le bouton Appeler fonctionne.",
      needContent: "Écrivez ce que vous voulez retenir.",
    },
    scamPatterns: {
      urgency: "Pression d'urgence",
      payment: "Paiement inhabituel",
      authority: "Usurpation d'autorité",
      verify: "Demande de vérification de compte",
      link: "Pousse à cliquer un lien",
      prize: "Langage de loterie",
      sensitive: "Demande d'infos sensibles",
      familyEmergency: "Arnaque urgence familiale",
      threat: "Menaces effrayantes",
      fakeCompany: "Faux avis d'entreprise",
      shortener: "Un lien raccourci qui cache sa destination",
      shouting: "Des cris en majuscules",
    },
    topics: {
      screenshotIphone: {
        title: "Comment faire une capture d'écran (iPhone)",
        steps: [
          "Regardez l'écran que vous voulez capturer.",
          "Appuyez en même temps sur le bouton latéral (côté droit) et le bouton Volume + (côté gauche).",
          "Relâchez vite. L'écran va flasher en blanc.",
          "L'image est enregistrée dans l'app Photos. Ouvrez Photos pour la trouver."
        ]
      },
      screenshotAndroid: {
        title: "Comment faire une capture d'écran (Android)",
        steps: [
          "Regardez l'écran que vous voulez capturer.",
          "Appuyez en même temps sur le bouton Marche/Arrêt et le bouton Volume -.",
          "Relâchez vite. Vous entendrez un clic ou verrez un flash.",
          "L'image est enregistrée dans votre app Photos ou Galerie."
        ]
      },
      facetime: {
        title: "Comment appeler votre famille en vidéo (iPhone)",
        steps: [
          "Ouvrez l'app FaceTime. C'est une icône verte avec une caméra vidéo blanche.",
          "Appuyez sur la personne à appeler dans vos contacts.",
          "Appuyez sur le bouton rond de la caméra vidéo (pas celui du téléphone).",
          "Attendez qu'ils répondent. Dites bonjour !",
          "Appuyez sur le bouton rouge pour raccrocher."
        ]
      },
      duo: {
        title: "Comment appeler votre famille en vidéo (Android)",
        steps: [
          "Ouvrez l'app Google Meet ou Duo.",
          "Appuyez sur Rechercher des contacts en haut.",
          "Choisissez la personne à appeler.",
          "Appuyez sur le bouton caméra vidéo.",
          "Attendez qu'ils répondent. Appuyez sur le bouton rouge pour raccrocher."
        ]
      },
      sendphoto: {
        title: "Comment envoyer une photo par message",
        steps: [
          "Ouvrez l'app Messages. C'est une icône verte avec une bulle blanche.",
          "Appuyez sur la conversation avec la personne destinataire.",
          "Appuyez sur l'icône caméra (📷) à côté de la zone de texte.",
          "Choisissez la photo dans votre pellicule.",
          "Appuyez sur la flèche bleue pour l'envoyer."
        ]
      },
      wifi: {
        title: "Comment se connecter au Wi-Fi",
        steps: [
          "Ouvrez Réglages. Cherchez une icône d'engrenage gris ⚙️ sur votre écran d'accueil.",
          "Appuyez sur Wi-Fi.",
          "Vous verrez une liste de réseaux. Appuyez sur votre réseau familial.",
          "Tapez le mot de passe. Il est Usually sur une étiquette de votre routeur.",
          "Appuyez sur Rejoindre ou Connecter. Vous êtes connecté quand vous voyez une coche bleue."
        ]
      },
      update: {
        title: "Comment mettre à jour votre téléphone",
        steps: [
          "Branchez votre téléphone sur un chargeur. Les mises à jour ont besoin d'énergie.",
          "Assurez-vous d'être connecté au Wi-Fi.",
          "Ouvrez Réglages ⚙️.",
          "Appuyez sur Général (iPhone) ou Système (Android).",
          "Appuyez sur Mise à jour logicielle.",
          "Appuyez sur Télécharger et installer. Attendez — ne débranchez pas ! Cela prend 15-30 minutes."
        ]
      },
      password: {
        title: "J'ai oublié mon mot de passe",
        steps: [
          "Sur l'écran qui demande votre mot de passe, cherchez \"Mot de passe oublié ?\"",
          "Appuyez dessus.",
          "Entrez votre email ou numéro de téléphone.",
          "Vérifiez vos emails ou SMS pour un code.",
          "Tapez le code.",
          "Créez un nouveau mot de passe dont vous vous souviendrez. Notez-le sur papier !"
        ]
      },
      textsize: {
        title: "Comment agrandir le texte",
        steps: [
          "Ouvrez Réglages ⚙️.",
          "Appuyez sur Luminosité et affichage (iPhone) ou Affichage (Android).",
          "Appuyez sur Taille du texte.",
          "Glissez le curseur vers la droite pour agrandir.",
          "Vous pouvez aussi activer \"Texte en gras\" pour mieux lire."
        ]
      },
      ringtone: {
        title: "Comment rendre mon téléphone plus fort",
        steps: [
          "Regardez le côté gauche de votre téléphone. Vous verrez deux boutons.",
          "Le bouton du hautmonte le volume. Celui du bas le baisse.",
          "Appuyez sur le bouton DU HAUT plusieurs fois jusqu'au volume maximum.",
          "Si c'est toujours bas, ouvrez Réglages ⚙️, puis Sons, et désactivez \"Mode silencieux\"."
        ]
      }
    },
    toast: {
      added: "Ajouté",
      removed: "Supprimé",
      saved: "Enregistré",
    },
    feedback: {
      prompt: "Comment ça va avec Buddy ?",
      easy: "Facile 👍",
      hard: "Difficile 👎",
      thanks: "Merci pour votre avis !",
      easyThanks: "Content de l'entendre !",
      hardSorry: "Désolé. Qu'est-ce qui a été dur ?",
      placeholder: "Qu'est-ce qui était confus ? (optionnel)",
      send: "Envoyer",
      skip: "Passer",
      sent: "✓ Merci !",
      shareTitle: "Vous connaissez quelqu'un à qui Buddy plairait ?",
      shareBody: "J'utilise Buddy — une appli simple pour les aînés. Appels en un clic, rappels de médicaments, détecteur d'arnaques. Gratuit, sans inscription.",
      shareButton: "Partager Buddy"
    }
  },

  /* ====================== GERMAN ====================== */
  de: {
    meta: {
      name: "German",
      nativeName: "Deutsch",
      code: "de",
      flag: "🇩🇪",
      dateLocale: "de-DE",
      emergencyNumber: "112"
    },
    app: {
      brandLine: "Dein Alltagshelfer",
      greeting: "Hallo, ich bin {name}",
      madeWith: "Mit Sorgfalt gemacht von"
    },
    time: {
      morning: "Guten Morgen ☀️",
      afternoon: "Guten Tag 🌤️",
      evening: "Guten Abend 🌙"
    },
    tiles: {
      people: { label: "Meine Leute", sub: "Familie & Freunde" },
      meds:  { label: "Medikamente", sub: "Erinnerungen" },
      notes: { label: "Meine Notizen", sub: "Passwörter und Dinge zum Merken" },
      safety: { label: "Sicherheit", sub: "Betrugsprüfung" },
      help:  { label: "Anleitungen", sub: "Schritt für Schritt" },
    },
    emergency: "Notfall — Zum Wählen der {number} antippen",
    upgrade: {
      title: "Buddy Plus",
      text: "— unbegrenzte Kontakte, Betrugsprüfung, Familienübersicht",
      button: "7 $/Monat",
      comingSoon: "Buddy Plus kommt bald",
      modalBody: "Hinterlassen Sie Ihre E-Mail und wir benachrichtigen Sie beim Start. Sie erhalten auch einen kostenlosen Leitfaden: \"5 Gespräche mit Ihrem älteren Elternteil über Online-Sicherheit.\"",
      emailLabel: "E-Mail",
      notNow: "Nicht jetzt",
      notify: "Benachrichtigen",
      badEmail: "Bitte geben Sie eine gültige E-Mail ein.",
      sent: "Fast geschafft — drücken Sie nur noch auf Senden in Ihrer E-Mail-App.",
      sendHint: "Das öffnet Ihre E-Mail-App mit der ausgefüllten Adresse — drücken Sie nur auf Senden.",
      orWriteTo: "Oder schreiben Sie an",
      saved: "✓ Sie sind auf der Liste!"
    },
    checkin: {
      title: "Heutiger Check-in",
      empty: "Fügen Sie Ihre Medikamente hinzu, um sie zu verfolgen.",
      pending: "{n} Medikament{e} heute einzunehmen",
      partial: "{taken} von {total} heute eingenommen",
      done: "Alle {total} geschafft — gut gemacht! 🎉"
    },
    nav: {
      backHome: "← Zurück zum Start",
      backHelp: "← Zurück zu Anleitungen",
      backToHelp: "← Zurück zu Anleitungen",
      language: "Sprache"
    },
    people: {
      title: "Meine Leute",
      hint: "Tippen Sie auf **Anrufen**, um jemanden sofort anzurufen.",
      empty: "Noch keine Personen hinzugefügt. Tippen Sie unten auf \"+ Person hinzufügen\".",
      add: "+ Person hinzufügen",
      addTitle: "Person hinzufügen",
      delete: "×",
      removeConfirm: "{name} entfernen?",
      addPhoto: "Foto hinzufügen",
      removePhoto: "Foto entfernen",
      photoError: "Bild konnte nicht verarbeitet werden. Versuchen Sie ein anderes."
    },
    meds: {
      title: "Meine Medikamente",
      hint: "Tippen Sie auf den grünen Kreis, wenn Sie ein Medikament einnehmen. Wird jeden Tag zurückgesetzt.",
      empty: "Noch keine Medikamente hinzugefügt. Tippen Sie unten auf \"+ Medikament hinzufügen\".",
      add: "+ Medikament hinzufügen",
      addTitle: "Medikament hinzufügen",
      taken: "✓ Eingenommen!",
      removeConfirm: "{name} entfernen?",
      alarm: "Erinnerung",
      alarmNotify: "⏰ Zeit für {name} ({time})",
      alarmTitle: "⏰ Erinnerung für {name}",
      alarmHint: "Wählen Sie eine tägliche Uhrzeit, zu der Buddy Sie an dieses Medikament erinnern soll.",
      alarmTime: "Erinnerungszeit",
      alarmNote: "Buddy sendet eine Benachrichtigung zur eingestellten Zeit. Sie können auch einfach den grünen Kreis auf dieser Seite antippen, wenn Sie es eingenommen haben.",
      alarmTimeRequired: "Bitte wählen Sie eine Uhrzeit.",
      alarmSet: "✓ Erinnerung für {time} gestellt",
      alarmSetNoNotify: "⏰ Erinnerung für {time} gespeichert (Benachrichtigungen blockiert — in den Browser-Einstellungen erlauben)",
      alarmClear: "🔕 Diese Erinnerung entfernen",
      alarmCleared: "✓ Erinnerung entfernt",
      alarmDefaultBody: "Es ist Zeit, Ihr Medikament einzunehmen. Tippen Sie hier, wenn Sie es eingenommen haben.",
      alarmUnsupported: "Ihr Browser unterstützt keine Benachrichtigungen.",
      alarmDenied: "Benachrichtigungen sind blockiert. Erlauben Sie sie in den Browser-Einstellungen, um Erinnerungen zu aktivieren."
    },
    notes: {
      title: "Meine Notizen",
      hint: "Passwörter, Telefonnummern und andere Dinge, die Sie sich merken möchten. Mit Ihrer PIN geschützt.",
      pinSetTitle: "PIN festlegen",
      pinSetBody: "Wählen Sie 4 Zahlen, die Sie sich merken. Sie tippen sie jedes Mal, wenn Sie Ihre Notizen sehen wollen.",
      pinConfirmTitle: "Noch einmal eintippen",
      pinConfirmBody: "Tippen Sie dieselben 4 Zahlen noch einmal, zur Sicherheit.",
      pinEnterTitle: "PIN eingeben",
      pinEnterBody: "Tippen Sie Ihre 4-stellige PIN, um Ihre Notizen zu sehen.",
      pinWarning: "⚠️ Wenn du deine PIN vergisst, kannst du sie zurücksetzen, aber deine Notizen werden gelöscht. Wähle eine, die du dir merken wirst.",
      pinForgot: "PIN vergessen?",
      pinResetBody: "Deine Notizen können ohne PIN nicht wiederhergestellt werden. Beim Zurücksetzen werden deine Notizen gelöscht, aber deine Medikamente, Kontakte und Erinnerungen bleiben. Fortfahren?",
      pinResetDone: "✓ PIN zurückgesetzt — deine Notizen wurden gelöscht",
      pinTriesLeft: "Noch {count} Versuch{e} bis zu einer kurzen Pause.",
      pinTooMany: "Zu viele falsche Versuche. Warte {count} Sekunde{n}, bevor du es erneut versuchst.",
      changePin: "🔑 PIN ändern",
      pinChangeTitle: "Wähle eine neue PIN",
      pinError: "Falsche PIN. Bitte erneut versuchen.",
      pinMismatch: "Die PINs stimmen nicht überein. Bitte erneut versuchen.",
      pinSaved: "✓ PIN gespeichert",
      empty: "Noch keine Notizen. Tippen Sie unten, um die erste hinzuzufügen.",
      addCta: "+ Notiz hinzufügen",
      addTitle: "Notiz hinzufügen",
      editTitle: "Notiz bearbeiten",
      lock: "🔒 Notizen sperren",
      pinClear: "Löschen",
      pinDelete: "Letzte Ziffer löschen",
      copy: "Kopieren",
      edit: "Bearbeiten",
      delete: "Löschen",
      copied: "✓ In die Zwischenablage kopiert",
      copyFailed: "Kopieren fehlgeschlagen. Markieren Sie den Text bitte von Hand.",
      deleted: "✓ Notiz gelöscht",
      confirmDelete: "Diese Notiz löschen? Das lässt sich nicht rückgängig machen.",
      cat: {
        password: "Passwort",
        phone: "Telefon",
        address: "Adresse",
        other: "Sonstiges",
      },
    },
    onboarding: {
      welcome: {
        title: "Willkommen bei Buddy",
        body: "Ich bin da, um Ihnen zu helfen, mit Ihrer Familie in Kontakt zu bleiben, an Ihre Medikamente zu denken und vor Betrug sicher zu sein.",
        steps: "Lassen Sie uns mich gemeinsam einrichten. Nur 4 kurze Schritte.",
        cta: "Los geht's",
      },
      people: {
        title: "Ihre Angehörigen hinzufügen",
        body: "Das sind die Familienmitglieder und Freunde, die Sie schnell anrufen möchten. Sie können jederzeit weitere hinzufügen.",
        addCta: "+ Person hinzufügen",
        empty: "Noch niemand hinzugefügt. Tippen Sie unten, um die erste Person hinzuzufügen.",
      },
      meds: {
        title: "Medikamenten-Erinnerungen",
        body: "Welche Medikamente nehmen Sie? Ich erinnere Sie jeden Tag zur richtigen Zeit.",
        addCta: "+ Medikament hinzufügen",
        empty: "Noch keine Medikamente hinzugefügt. Tippen Sie unten, um das erste hinzuzufügen.",
      },
      size: {
        title: "Wie groß soll alles sein?",
        body: "Wählen Sie eine Größe, die für Ihre Augen angenehm ist.",
        comfortable: "Angenehm",
        large: "Groß",
        extraLarge: "Sehr groß",
      },
      back: "Zurück",
      stepOf: "Schritt {n} von {total}",
      next: "Weiter",
      skip: "Später einrichten",
      finish: "Alles fertig!",
      reopen: "Einrichtung wiederholen",
      toastSkip: "Sie können mich jederzeit über den Hilfe-Bildschirm einrichten.",
      toastDone: "✓ Alles fertig! Willkommen bei Buddy.",
    },
    safety: {
      title: "Sicherheit",
      checkTitle: "Ist diese Nachricht ein Betrug?",
      checkHint: "Seltsame Nachricht erhalten? Hier einfügen und Buddy sucht nach Warnzeichen.",
      checkButton: "Diese Nachricht prüfen",
      placeholder: "Nachricht hier einfügen…",
      tooShort: "⚠️ Bitte die ganze Nachricht einfügen — ich brauche mindestens ein bis zwei Sätze.",
      clean: "✅ Ich sehe keine üblichen Warnzeichen. Das heißt nicht, dass es zu 100 % sicher ist — im Zweifel rufen Sie direkt an mit einer Nummer, die Sie selbst nachgeschlagen haben.",
      risky: "🚨 Das sieht riskant aus. Ich habe {n} Warnzeichen gefunden: {hits}. Klicken Sie keine Links an. Senden Sie kein Geld und keine Codes. Rufen Sie vorher jemanden an, dem Sie vertrauen.",
      maybe: "⚠️ Irgendetwas an dieser Nachricht sieht etwas seltsam aus. Wenn sie nach Geld, Ihren Daten oder einem Code fragt, handeln Sie nicht — rufen Sie die Person oder Firma direkt an unter einer Nummer, die Sie selbst nachschlagen.",
      danger: "🚨 Das hier hat {n} Warnzeichen: {hits}. Antworten Sie nicht, klicken Sie auf keine Links, senden Sie kein Geld und keine Codes. Rufen Sie die Person oder Firma direkt an unter einer Nummer, die Sie selbst nachschlagen.",
      languageNote: "Ich habe nach Betrugswörtern auf {lang} gesucht und nach Links und Großschreibung in jeder Sprache.",
      trustedTitle: "Vertrauenswürdige Nummern",
      trustedHint: "Das sind die Menschen, denen Sie vertrauen. Wenn sie nach Geld fragen, prüfen Sie es, indem Sie sie unter einer bekannten Nummer zurückrufen.",
      emptyTrusted: "Fügen Sie vertrauenswürdige Personen unter \"Meine Leute\" hinzu.",
      call911: "🚨 {number} anrufen"
    },
    storage: {
      warn: "Dieser Browser blockiert den Speicher, daher kann Buddy Ihre Änderungen nicht speichern. Alles funktioniert, aber er vergisst alles, wenn Sie diesen Tab schließen.",
    },
    privacy: {
      body: "Buddy zählt, wie die App genutzt wird, damit ich sie verbessern kann. Keine Cookies, keine Werbung — und Ihre Kontakte, Medikamente und Notizen verlassen dieses Telefon nie.",
      toggle: "Anonyme Nutzungszahlen senden",
      link: "Wie mit Ihren Daten umgegangen wird",
    },
    help: {
      title: "Wie Kann Ich Helfen?",
      hint: "Schritt-für-Schritt-Anleitungen für häufige Aufgaben am Telefon."
    },
    form: {
      name: "Name",
      phone: "Telefonnummer",
      relation: "In welcher Beziehung? (optional)",
      medTime: "Wann einnehmen",
      notes: "Notizen (optional)",
      title: "Titel",
      content: "Inhalt",
      category: "Kategorie",
      placeholderPersonName: "z. B. Sarah (Tochter)",
      placeholderPhone: "555-123-4567",
      placeholderRelation: "z. B. Familie, Arzt, Nachbar",
      placeholderMedName: "z. B. Blutdrucktablette",
      placeholderMedTime: "z. B. Morgen, Mittag, Abend, Schlafenszeit",
      placeholderNotes: "z. B. Mit Essen",
      placeholderEmail: "sie@example.com",
      placeholderNoteTitle: "z. B. WLAN-Passwort, Nummer des Arztes",
      placeholderNoteContent: "Was Sie sich wirklich merken möchten",
      cancel: "Abbrechen",
      save: "Speichern",
      needName: "Bitte einen Namen eingeben.",
      needPhone: "Bitte eine Telefonnummer eingeben, damit Anrufen funktioniert.",
      needContent: "Schreiben Sie, was Sie sich merken möchten.",
    },
    scamPatterns: {
      urgency: "Zeitdruck",
      payment: "Ungewöhnliche Zahlung",
      authority: "Behörden-Imitation",
      verify: "Konto-Verifizierung",
      link: "Drängt zum Klick",
      prize: "Gewinn-Sprache",
      sensitive: "Fragt nach sensiblen Daten",
      familyEmergency: "Familien-Notfall-Betrug",
      threat: "Angstbasierte Drohungen",
      fakeCompany: "Falsche Firmenmitteilung",
      shortener: "Ein gekürzter Link, der sein Ziel versteckt",
      shouting: "Schreiende Großschreibung",
    },
    topics: {
      screenshotIphone: {
        title: "Screenshot machen (iPhone)",
        steps: [
          "Schauen Sie auf den Bildschirm, den Sie aufnehmen wollen.",
          "Drücken Sie gleichzeitig die Seitentaste (rechts) und die Lauter-Taste (links).",
          "Lassen Sie schnell los. Der Bildschirm blinkt weiß.",
          "Das Bild ist in der Fotos-App gespeichert. Öffnen Sie Fotos, um es zu finden."
        ]
      },
      screenshotAndroid: {
        title: "Screenshot machen (Android)",
        steps: [
          "Schauen Sie auf den Bildschirm, den Sie aufnehmen wollen.",
          "Drücken Sie gleichzeitig die Power-Taste und die Leiser-Taste.",
          "Lassen Sie schnell los. Sie hören ein Klicken oder sehen ein Blitz.",
          "Das Bild ist in Ihrer Foto- oder Galerie-App gespeichert."
        ]
      },
      facetime: {
        title: "Videoanruf zur Familie (iPhone)",
        steps: [
          "Öffnen Sie die FaceTime-App. Grünes Symbol mit weißer Videokamera.",
          "Tippen Sie auf die Person, die Sie anrufen wollen.",
          "Tippen Sie auf den runden Videokamera-Button (nicht den Telefon-Button).",
          "Warten Sie, bis sie antworten. Winken Sie!",
          "Tippen Sie auf den roten Telefon-Button zum Auflegen."
        ]
      },
      duo: {
        title: "Videoanruf zur Familie (Android)",
        steps: [
          "Öffnen Sie die Google Meet- oder Duo-App.",
          "Tippen Sie oben auf Kontakte suchen.",
          "Wählen Sie die Person aus.",
          "Tippen Sie auf den Videokamera-Button.",
          "Warten Sie auf die Antwort. Roter Button zum Auflegen."
        ]
      },
      sendphoto: {
        title: "Ein Foto per Nachricht senden",
        steps: [
          "Öffnen Sie die Nachrichten-App. Grünes Symbol mit weißer Sprechblase.",
          "Tippen Sie auf die Unterhaltung mit der Person.",
          "Tippen Sie auf das Kamerasymbol (📷) neben dem Textfeld.",
          "Wählen Sie das gewünschte Foto aus.",
          "Tippen Sie auf den blauen Pfeil zum Senden."
        ]
      },
      wifi: {
        title: "Mit WLAN verbinden",
        steps: [
          "Öffnen Sie Einstellungen. Suchen Sie das graue Zahnrad ⚙️ auf dem Startbildschirm.",
          "Tippen Sie auf WLAN.",
          "Sie sehen eine Liste von Netzwerken. Tippen Sie auf Ihr Heimnetz.",
          "Geben Sie das Passwort ein. Steht Usually auf einem Aufkleber am Router.",
          "Tippen Sie auf Verbinden. Sie sind online, wenn Sie ein blaues Häkchen sehen."
        ]
      },
      update: {
        title: "Telefon aktualisieren",
        steps: [
          "Schließen Sie das Telefon an ein Ladegerät an.",
          "Stellen Sie sicher, dass Sie mit WLAN verbunden sind.",
          "Öffnen Sie Einstellungen ⚙️.",
          "Tippen Sie auf Allgemein (iPhone) oder System (Android).",
          "Tippen Sie auf Software-Update.",
          "Tippen Sie auf Herunterladen und installieren. Nicht ausstecken! Dauert 15-30 Minuten."
        ]
      },
      password: {
        title: "Passwort vergessen",
        steps: [
          "Suchen Sie auf dem Anmeldebildschirm \"Passwort vergessen?\"",
          "Tippen Sie darauf.",
          "Geben Sie Ihre E-Mail oder Telefonnummer ein.",
          "Schauen Sie in E-Mail oder SMS nach einem Code.",
          "Geben Sie den Code ein.",
          "Erstellen Sie ein neues Passwort. Schreiben Sie es auf Papier auf!"
        ]
      },
      textsize: {
        title: "Text größer machen",
        steps: [
          "Öffnen Sie Einstellungen ⚙️.",
          "Tippen Sie auf Anzeige & Helligkeit (iPhone) oder Anzeige (Android).",
          "Tippen Sie auf Textgröße.",
          "Ziehen Sie den Schieberegler nach rechts.",
          "Sie können auch \"Fetten Text\" aktivieren."
        ]
      },
      ringtone: {
        title: "Telefon lauter stellen",
        steps: [
          "Schauen Sie auf die linke Seite Ihres Telefons. Sie sehen zwei Tasten.",
          "Die obere Taste macht lauter. Die untere macht leiser.",
          "Drücken Sie die OBERE Taste oft, bis die Lautstärke oben ist.",
          "Wenn es noch leise ist: Einstellungen ⚙️, dann Töne, und \"Stumm\" ausschalten."
        ]
      }
    },
    toast: {
      added: "Hinzugefügt",
      removed: "Entfernt",
      saved: "Gespeichert",
    },
    feedback: {
      prompt: "Wie klappt es mit Buddy?",
      easy: "Einfach 👍",
      hard: "Schwer 👎",
      thanks: "Danke für Ihr Feedback!",
      easyThanks: "Freut mich!",
      hardSorry: "Entschuldigung. Was war schwer?",
      placeholder: "Was war unklar? (optional)",
      send: "Senden",
      skip: "Überspringen",
      sent: "✓ Danke!",
      shareTitle: "Kennst du jemanden, dem Buddy gefallen würde?",
      shareBody: "Ich benutze Buddy — eine einfache App für ältere Familienmitglieder. Anrufe mit einem Tipp, Medikamenten-Erinnerungen, Betrugsprüfung. Kostenlos, ohne Anmeldung.",
      shareButton: "Buddy teilen"
    }
  },

  /* ====================== PORTUGUESE (BR) ====================== */
  pt: {
    meta: {
      name: "Portuguese",
      nativeName: "Português",
      code: "pt",
      flag: "🇧🇷",
      dateLocale: "pt-BR",
      emergencyNumber: "190"
    },
    app: {
      brandLine: "Seu ajudante do dia a dia",
      greeting: "Olá, eu sou {name}",
      madeWith: "Feito com carinho por"
    },
    time: {
      morning: "Bom dia ☀️",
      afternoon: "Boa tarde 🌤️",
      evening: "Boa noite 🌙"
    },
    tiles: {
      people: { label: "Minhas Pessoas", sub: "Família e amigos" },
      meds:  { label: "Remédios", sub: "Lembretes e checks" },
      notes: { label: "Minhas Notas", sub: "Senhas e coisas para lembrar" },
      safety: { label: "Segurança", sub: "Detector de golpes" },
      help:  { label: "Como Fazer", sub: "Guias passo a passo" },
    },
    emergency: "Emergência — Toque para Ligar {number}",
    upgrade: {
      title: "Buddy Plus",
      text: "— contatos ilimitados, detector de golpes, painel familiar",
      button: "$7/mês",
      comingSoon: "Buddy Plus em breve",
      modalBody: "Deixe seu email e avisamos quando lançar. Também enviaremos um guia grátis: \"5 Conversas Para Ter Com Seu Pai Idoso Sobre Segurança Online.\"",
      emailLabel: "Email",
      notNow: "Agora não",
      notify: "Avise-me",
      badEmail: "Por favor, insira um email válido.",
      sent: "Quase lá — é só apertar enviar no seu app de e-mail.",
      sendHint: "Isso abre o seu app de e-mail com o endereço preenchido — é só apertar enviar.",
      orWriteTo: "Ou escreva para",
      saved: "✓ Você está na lista!"
    },
    checkin: {
      title: "Check-in de Hoje",
      empty: "Adicione seus remédios para acompanhar.",
      pending: "{n} remédio{s} para tomar hoje",
      partial: "{taken} de {total} tomados hoje",
      done: "Todos os {total} prontos — muito bem! 🎉"
    },
    nav: {
      backHome: "← Voltar ao Início",
      backHelp: "← Voltar a Como Fazer",
      backToHelp: "← Voltar a Como Fazer",
      language: "Idioma"
    },
    people: {
      title: "Minhas Pessoas",
      hint: "Toque em **Ligar** para ligar alguém agora.",
      empty: "Nenhuma pessoa adicionada. Toque em \"+ Adicionar Pessoa\" abaixo.",
      add: "+ Adicionar Pessoa",
      addTitle: "Adicionar Pessoa",
      delete: "×",
      removeConfirm: "Remover {name}?",
      addPhoto: "Adicionar Foto",
      removePhoto: "Remover Foto",
      photoError: "Não foi possível processar a imagem. Tente outra."
    },
    meds: {
      title: "Meus Remédios",
      hint: "Toque no círculo verde quando tomar um remédio. Reseta todo dia.",
      empty: "Nenhum remédio adicionado. Toque em \"+ Adicionar Remédio\" abaixo.",
      add: "+ Adicionar Remédio",
      addTitle: "Adicionar Remédio",
      taken: "✓ Tomado!",
      removeConfirm: "Remover {name}?",
      alarm: "Alarme",
      alarmNotify: "⏰ Hora de tomar {name} ({time})",
      alarmTitle: "⏰ Lembrete para {name}",
      alarmHint: "Escolha um horário todo dia para o Buddy te lembrar deste remédio.",
      alarmTime: "Horário do lembrete",
      alarmNote: "Buddy vai enviar uma notificação quando for a hora. Você também pode tocar no círculo verde nesta página quando tiver tomado.",
      alarmTimeRequired: "Por favor, escolha um horário.",
      alarmSet: "✓ Alarme configurado para {time}",
      alarmSetNoNotify: "⏰ Alarme salvo para {time} (notificações bloqueadas — permita nas configurações do navegador)",
      alarmClear: "🔕 Remover este alarme",
      alarmCleared: "✓ Alarme removido",
      alarmDefaultBody: "Hora de tomar seu remédio. Toque aqui quando tiver tomado.",
      alarmUnsupported: "Seu navegador não suporta notificações.",
      alarmDenied: "Notificações estão bloqueadas. Permita nas configurações do navegador para ativar alarmes."
    },
    notes: {
      title: "Minhas Notas",
      hint: "Senhas, números de telefone e outras coisas que você quer lembrar. Protegido pelo seu PIN.",
      pinSetTitle: "Defina um PIN",
      pinSetBody: "Escolha 4 números que você vai lembrar. Você vai digitá-los toda vez que quiser ver suas notas.",
      pinConfirmTitle: "Digite de novo",
      pinConfirmBody: "Digite os mesmos 4 números mais uma vez para confirmar.",
      pinEnterTitle: "Digite seu PIN",
      pinEnterBody: "Digite seu PIN de 4 dígitos para ver suas notas.",
      pinWarning: "⚠️ Se esquecer o PIN, pode redefini-lo, mas as suas notas serão apagadas. Escolha um que se lembre.",
      pinForgot: "Esqueceu o PIN?",
      pinResetBody: "As suas notas não podem ser recuperadas sem o PIN. Redefinir apaga as suas notas, mas os seus medicamentos, contactos e alarmes mantêm-se. Continuar?",
      pinResetDone: "✓ PIN redefinido — as suas notas foram apagadas",
      pinTriesLeft: "Faltam {count} tentativa{s} antes de uma pequena pausa.",
      pinTooMany: "Demasiadas tentativas erradas. Espere {count} segundo{s} antes de tentar novamente.",
      changePin: "🔑 Mudar o PIN",
      pinChangeTitle: "Escolha um novo PIN",
      pinError: "PIN incorreto. Tente de novo.",
      pinMismatch: "Os PINs não são iguais. Tente de novo.",
      pinSaved: "✓ PIN definido",
      empty: "Nenhuma nota ainda. Toque abaixo para adicionar a primeira.",
      addCta: "+ Adicionar uma nota",
      addTitle: "Adicionar uma nota",
      editTitle: "Editar nota",
      lock: "🔒 Bloquear notas",
      pinClear: "Limpar",
      pinDelete: "Apagar o último dígito",
      copy: "Copiar",
      edit: "Editar",
      delete: "Apagar",
      copied: "✓ Copiado para a área de transferência",
      copyFailed: "Não foi possível copiar. Tente selecionar o texto manualmente.",
      deleted: "✓ Nota apagada",
      confirmDelete: "Apagar esta nota? Isso não pode ser desfeito.",
      cat: {
        password: "Senha",
        phone: "Telefone",
        address: "Endereço",
        other: "Outro",
      },
    },
    onboarding: {
      welcome: {
        title: "Bem-vindo ao Buddy",
        body: "Estou aqui para ajudar você a ficar em contato com a família, a lembrar dos seus remédios e a se proteger de golpes.",
        steps: "Vamos me configurar juntos. São só 4 passos curtos.",
        cta: "Vamos lá",
      },
      people: {
        title: "Adicione as suas pessoas",
        body: "Estas são as pessoas da família e os amigos que você quer ligar rápido. Você pode adicionar mais a qualquer momento.",
        addCta: "+ Adicionar uma pessoa",
        empty: "Ninguém adicionado ainda. Toque abaixo para adicionar a primeira pessoa.",
      },
      meds: {
        title: "Lembretes de remédio",
        body: "Quais remédios você toma? Eu vou te lembrar no horário certo todos os dias.",
        addCta: "+ Adicionar um remédio",
        empty: "Nenhum remédio adicionado ainda. Toque abaixo para adicionar o primeiro.",
      },
      size: {
        title: "Qual o tamanho certo?",
        body: "Escolha um tamanho que seja confortável para os seus olhos.",
        comfortable: "Confortável",
        large: "Grande",
        extraLarge: "Muito grande",
      },
      back: "Voltar",
      stepOf: "Passo {n} de {total}",
      next: "Avançar",
      skip: "Configurar depois",
      finish: "Tudo pronto!",
      reopen: "Refazer a configuração",
      toastSkip: "Você pode me configurar quando quiser, na tela Como Usar.",
      toastDone: "✓ Tudo pronto! Bem-vindo ao Buddy.",
    },
    safety: {
      title: "Segurança",
      checkTitle: "Esta mensagem é um golpe?",
      checkHint: "Recebeu uma mensagem estranha? Cole aqui e Buddy procura os sinais de alerta.",
      checkButton: "Verificar Esta Mensagem",
      placeholder: "Cole a mensagem aqui…",
      tooShort: "⚠️ Cole a mensagem completa — preciso de pelo menos uma ou duas frases para checar.",
      clean: "✅ Não vejo os sinais de alerta comuns. Isso não significa 100% seguro — na dúvida, ligue diretamente usando um número que você mesmo procurar.",
      risky: "🚨 Isso parece arriscado. Encontrei {n} indício{s} de alerta: {hits}. Não clique em links. Não envie dinheiro nem códigos. Ligue para alguém de confiança antes de agir.",
      maybe: "⚠️ Algo nesta mensagem parece um pouco estranho. Se ela pedir dinheiro, seus dados ou um código, não aja — ligue direto para a pessoa ou empresa em um número que você mesmo procurar.",
      danger: "🚨 Isto tem {n} indício{s} de alerta: {hits}. Não responda, não clique em links, não envie dinheiro nem códigos. Ligue direto para a pessoa ou empresa em um número que você mesmo procurar.",
      languageNote: "Procurei palavras de golpe em {lang}, e links e letras maiúsculas em qualquer idioma.",
      trustedTitle: "Números de Confiança",
      trustedHint: "Estas são as pessoas em quem você confia. Se pedirem dinheiro, confirme ligando de volta para um número que você já conhece.",
      emptyTrusted: "Adicione pessoas de confiança em \"Minhas Pessoas\" no início.",
      call911: "🚨 Ligar {number}"
    },
    storage: {
      warn: "Este navegador está bloqueando o armazenamento, então o Buddy não consegue salvar suas alterações. Tudo continua funcionando, mas ele vai esquecer quando você fechar esta aba.",
    },
    privacy: {
      body: "O Buddy conta como o app é usado para que eu possa melhorá-lo. Sem cookies, sem anúncios — e seus contatos, remédios e anotações nunca saem deste celular.",
      toggle: "Enviar contagens de uso anônimas",
      link: "Como seus dados são tratados",
    },
    help: {
      title: "Como Posso Ajudar?",
      hint: "Guias passo a passo para tarefas comuns do celular."
    },
    form: {
      name: "Nome",
      phone: "Número de telefone",
      relation: "Qual a relação? (opcional)",
      medTime: "Quando tomar",
      notes: "Notas (opcional)",
      title: "Título",
      content: "Conteúdo",
      category: "Categoria",
      placeholderPersonName: "ex. Carla (filha)",
      placeholderPhone: "555-123-4567",
      placeholderRelation: "ex. Família, Médico, Vizinho",
      placeholderMedName: "ex. Remédio de pressão",
      placeholderMedTime: "ex. Manhã, Meio-dia, Noite, Dormir",
      placeholderNotes: "ex. Com comida",
      placeholderEmail: "voce@email.com",
      placeholderNoteTitle: "ex.: senha do Wi-Fi, número do médico",
      placeholderNoteContent: "A coisa que você realmente quer lembrar",
      cancel: "Cancelar",
      save: "Salvar",
      needName: "Por favor, insira um nome.",
      needPhone: "Por favor, insira um telefone para o botão Ligar funcionar.",
      needContent: "Escreva o que você quer lembrar.",
    },
    scamPatterns: {
      urgency: "Pressão de urgência",
      payment: "Pagamento incomum",
      authority: "Falsificação de autoridade",
      verify: "Pedido de verificar conta",
      link: "Empurra para clicar link",
      prize: "Linguagem de prêmio",
      sensitive: "Pede informação sensível",
      familyEmergency: "Golpe de emergência familiar",
      threat: "Ameaças com medo",
      fakeCompany: "Aviso falso de empresa",
      shortener: "Um link encurtado que esconde para onde ele vai",
      shouting: "Gritando em letras maiúsculas",
    },
    topics: {
      screenshotIphone: {
        title: "Como tirar print (iPhone)",
        steps: [
          "Olhe para a tela que quer capturar.",
          "Aperte o botão lateral (lado direito) e o botão de Aumentar Volume (lado esquerdo) AO MESMO TEMPO.",
          "Solte rápido. A tela vai piscar em branco.",
          "A foto foi salva no app Fotos. Abra Fotos para encontrar."
        ]
      },
      screenshotAndroid: {
        title: "Como tirar print (Android)",
        steps: [
          "Olhe para a tela que quer capturar.",
          "Aperte o botão de Energia e o botão de Diminuir Volume AO MESMO TEMPO.",
          "Solte rápido. Você vai ouvir um clique ou ver um flash.",
          "A foto foi salva no app Fotos ou Galeria."
        ]
      },
      facetime: {
        title: "Como fazer videochamada para família (iPhone)",
        steps: [
          "Abra o app FaceTime. Ícone verde com uma câmera de vídeo branca.",
          "Toque na pessoa que quer ligar.",
          "Toque no botão redondo da câmera de vídeo (não o do telefone).",
          "Espere atender. Acene oi!",
          "Toque no botão vermelho para desligar."
        ]
      },
      duo: {
        title: "Como fazer videochamada para família (Android)",
        steps: [
          "Abra o app Google Meet ou Duo.",
          "Toque em Procurar contatos no topo.",
          "Escolha a pessoa para ligar.",
          "Toque no botão da câmera de vídeo.",
          "Espere atender. Toque no botão vermelho para desligar."
        ]
      },
      sendphoto: {
        title: "Como mandar foto por mensagem",
        steps: [
          "Abra o app Mensagens. Ícone verde com balão branco.",
          "Toque na conversa com a pessoa.",
          "Toque no ícone da câmera (📷) ao lado do campo de texto.",
          "Escolha a foto no rolo da câmera.",
          "Toque na seta azul para enviar."
        ]
      },
      wifi: {
        title: "Como conectar ao Wi-Fi",
        steps: [
          "Abra Ajustes. Procure o ícone cinza de engrenagem ⚙️.",
          "Toque em Wi-Fi.",
          "Você verá uma lista de redes. Toque na sua rede de casa.",
          "Digite a senha. Geralmente fica numa etiqueta no roteador.",
          "Toque em Entrar ou Conectar. Você está online quando aparecer um ✓ azul."
        ]
      },
      update: {
        title: "Como atualizar o celular",
        steps: [
          "Conecte o celular no carregador. Atualizações precisam de energia.",
          "Confirme que está no Wi-Fi.",
          "Abra Ajustes ⚙️.",
          "Toque em Geral (iPhone) ou Sistema (Android).",
          "Toque em Atualização de Software.",
          "Toque em Baixar e Instalar. Espere — não desconecte! Leva 15-30 min."
        ]
      },
      password: {
        title: "Esqueci minha senha",
        steps: [
          "Na tela que pede senha, procure \"Esqueceu a senha?\"",
          "Toque nela.",
          "Digite seu email ou telefone.",
          "Olhe seu email ou SMS para pegar o código.",
          "Digite o código.",
          "Crie uma senha nova que você vá lembrar. Anote no papel!"
        ]
      },
      textsize: {
        title: "Como aumentar o texto",
        steps: [
          "Abra Ajustes ⚙️.",
          "Toque em Tela e Brilho (iPhone) ou Tela (Android).",
          "Toque em Tamanho do Texto.",
          "Arraste o controle para a direita.",
          "Você também pode ativar \"Texto em Negrito\"."
        ]
      },
      ringtone: {
        title: "Como deixar o celular mais alto",
        steps: [
          "Olhe no lado esquerdo do celular. Há dois botões.",
          "O botão de cima aumenta o volume. O de baixo abaixa.",
          "Aperte o de CIMA várias vezes até o volume máximo.",
          "Se ainda estiver baixo: Ajustes ⚙️, depois Sons, e desligue \"Modo Silencioso\"."
        ]
      }
    },
    toast: {
      added: "Adicionado",
      removed: "Removido",
      saved: "Salvo",
    },
    feedback: {
      prompt: "Como está sendo usar o Buddy?",
      easy: "Fácil 👍",
      hard: "Difícil 👎",
      thanks: "Obrigado pelo feedback!",
      easyThanks: "Que bom!",
      hardSorry: "Desculpa. O que foi difícil?",
      placeholder: "O que foi confuso? (opcional)",
      send: "Enviar",
      skip: "Pular",
      sent: "✓ Obrigado!",
      shareTitle: "Conhece alguém que gostaria do Buddy?",
      shareBody: "Estou usando o Buddy — um app simples para familiares mais velhos. Ligação com um toque, lembretes de remédios, detector de golpes. Grátis, sem cadastro.",
      shareButton: "Compartilhar Buddy"
    }
  },

  /* ====================== CHINESE (Simplified) ====================== */
  zh: {
    meta: {
      name: "Chinese",
      nativeName: "中文",
      code: "zh",
      flag: "🇨🇳",
      dateLocale: "zh-CN",
      emergencyNumber: "110"
    },
    app: {
      brandLine: "您的日常小帮手",
      greeting: "您好，我是{name}",
      madeWith: "用心制作，由"
    },
    time: {
      morning: "早上好 ☀️",
      afternoon: "下午好 🌤️",
      evening: "晚上好 🌙"
    },
    tiles: {
      people: { label: "我的家人", sub: "家人和朋友" },
      meds:  { label: "我的药品", sub: "提醒和打卡" },
      notes: { label: "我的备忘", sub: "密码和要记住的事" },
      safety: { label: "安全中心", sub: "识别诈骗电话" },
      help:  { label: "使用教程", sub: "一步步教您" },
    },
    emergency: "紧急情况 — 点击拨打 {number}",
    upgrade: {
      title: "Buddy 高级版",
      text: "— 无限联系人、诈骗识别、家庭面板",
      button: "每月 7 美元",
      comingSoon: "Buddy 高级版即将推出",
      modalBody: "留下您的邮箱，我们会在上线时通知您。还会送您一份免费指南：《与父母谈网络安全的 5 个话题》。",
      emailLabel: "邮箱",
      notNow: "暂不",
      notify: "通知我",
      badEmail: "请输入有效的邮箱。",
      sent: "快好了 —— 在你的邮件应用里点发送就行。",
      sendHint: "这会打开你的邮件应用并填好地址 —— 点发送就行。",
      orWriteTo: "或者写信到",
      saved: "✓ 已加入列表！"
    },
    checkin: {
      title: "今日打卡",
      empty: "添加您的药品来追踪。",
      pending: "今天还有 {n} 种药要吃",
      partial: "今天已吃 {taken}/{total}",
      done: "今天 {total} 种药都吃完了，做得好！🎉"
    },
    nav: {
      backHome: "← 返回首页",
      backHelp: "← 返回教程",
      backToHelp: "← 返回教程",
      language: "语言"
    },
    people: {
      title: "我的家人",
      hint: "点 **拨打** 立即联系对方。",
      empty: "还没有添加联系人。点击下方的 \"+ 添加联系人\"。",
      add: "+ 添加联系人",
      addTitle: "添加联系人",
      delete: "×",
      removeConfirm: "删除 {name}？",
      addPhoto: "添加照片",
      removePhoto: "移除照片",
      photoError: "无法处理图片。请换一张试试。"
    },
    meds: {
      title: "我的药品",
      hint: "吃完药后点绿色圆圈打卡。每天自动重置。",
      empty: "还没有添加药品。点击下方的 \"+ 添加药品\"。",
      add: "+ 添加药品",
      addTitle: "添加药品",
      taken: "✓ 已吃！",
      removeConfirm: "删除 {name}？",
      alarm: "提醒",
      alarmNotify: "⏰ 该吃{name}了（{time}）",
      alarmTitle: "⏰ {name} 提醒",
      alarmHint: "选择每天提醒您吃药的时间。",
      alarmTime: "提醒时间",
      alarmNote: "到时间Buddy会发送通知。您也可以在吃完后点击此页面的绿色圆圈。",
      alarmTimeRequired: "请选择时间。",
      alarmSet: "✓ 已设置 {time} 提醒",
      alarmSetNoNotify: "⏰ 已保存 {time} 提醒（通知被阻止 — 请在浏览器设置中允许）",
      alarmClear: "🔕 移除此提醒",
      alarmCleared: "✓ 提醒已移除",
      alarmDefaultBody: "该吃药了。吃完后点击这里。",
      alarmUnsupported: "您的浏览器不支持通知。",
      alarmDenied: "通知被阻止。请在浏览器设置中允许通知以启用提醒。"
    },
    notes: {
      title: "我的备忘",
      hint: "密码、电话号码，以及其他你想记住的事。用密码保护。",
      pinSetTitle: "设置密码",
      pinSetBody: "选 4 个你记得住的数字。每次想看备忘时都要输入它们。",
      pinConfirmTitle: "再输入一次",
      pinConfirmBody: "再输入一次同样的 4 位数字，确认没有记错。",
      pinEnterTitle: "输入密码",
      pinEnterBody: "输入你的 4 位密码来查看备忘。",
      pinWarning: "⚠️ 如果忘记密码，你可以重置，但备忘会被删除。请选一个你记得住的。",
      pinForgot: "忘记密码？",
      pinResetBody: "没有密码就无法恢复备忘。重置会删除你的备忘，但你的药物、联系人和提醒都会保留。要继续吗？",
      pinResetDone: "✓ 密码已重置 — 你的备忘已删除",
      pinTriesLeft: "再试 {count} 次就会短暂等待。",
      pinTooMany: "错误次数过多。请等待 {count} 秒后再试。",
      changePin: "🔑 修改密码",
      pinChangeTitle: "设置一个新密码",
      pinError: "密码不对，请再试一次。",
      pinMismatch: "两次输入不一致，请再试一次。",
      pinSaved: "✓ 密码已设置",
      empty: "还没有备忘。点击下方添加第一条。",
      addCta: "+ 添加一条备忘",
      addTitle: "添加备忘",
      editTitle: "编辑备忘",
      lock: "🔒 锁定备忘",
      pinClear: "清除",
      pinDelete: "删除最后一位数字",
      copy: "复制",
      edit: "编辑",
      delete: "删除",
      copied: "✓ 已复制到剪贴板",
      copyFailed: "无法复制。请手动选中文本。",
      deleted: "✓ 备忘已删除",
      confirmDelete: "删除这条备忘吗？此操作无法撤销。",
      cat: {
        password: "密码",
        phone: "电话",
        address: "地址",
        other: "其他",
      },
    },
    onboarding: {
      welcome: {
        title: "欢迎使用 Buddy",
        body: "我可以帮你保持和家人的联系，提醒你吃药，还能帮你避开诈骗。",
        steps: "我们一起来设置吧。只有 4 个简单步骤。",
        cta: "开始吧",
      },
      people: {
        title: "添加你的家人",
        body: "这些是你想快速联系的家人和朋友。之后随时可以再添加。",
        addCta: "+ 添加一个人",
        empty: "还没有添加任何人。点击下方添加第一位。",
      },
      meds: {
        title: "吃药提醒",
        body: "你在吃哪些药？我每天会在正确的时间提醒你。",
        addCta: "+ 添加一种药",
        empty: "还没有添加药物。点击下方添加第一种。",
      },
      size: {
        title: "文字要多大？",
        body: "选一个看着舒服的大小。",
        comfortable: "舒适",
        large: "大",
        extraLarge: "特大",
      },
      back: "返回",
      stepOf: "第 {n} 步，共 {total} 步",
      next: "下一步",
      skip: "以后再设置",
      finish: "都设置好了！",
      reopen: "重新设置",
      toastSkip: "你随时可以在「怎么用」页面里设置我。",
      toastDone: "✓ 都设置好了！欢迎使用 Buddy。",
    },
    safety: {
      title: "安全中心",
      checkTitle: "这条消息是不是诈骗？",
      checkHint: "收到奇怪的消息？把它粘贴到这里，Buddy 会帮您找警告信号。",
      checkButton: "检查这条消息",
      placeholder: "在这里粘贴消息…",
      tooShort: "⚠️ 请粘贴完整消息 — 我至少需要一两句话。",
      clean: "✅ 我没看到常见的诈骗信号。但不代表 100% 安全 — 如有疑问，请用您自己查到的电话号码直接拨打。",
      risky: "🚨 这看起来有风险。我发现了 {n} 个警告信号：{hits}。不要点击链接。不要转账或发送验证码。先打电话给您信任的人。",
      maybe: "⚠️ 这条消息有些地方看起来不太对。如果它要钱、要你的个人信息或验证码，不要照做 —— 用你自己查到的号码直接打给对方或公司。",
      danger: "🚨 这条消息有 {n} 个危险信号：{hits}。不要回复，不要点任何链接，不要转账或提供验证码。用你自己查到的号码直接打给对方或公司。",
      languageNote: "我用{lang}查了诈骗用语，也用任何语言查了链接和大写字母。",
      trustedTitle: "可信电话",
      trustedHint: "这些都是您信任的人。如果他们要钱，请用您已知的号码回拨确认。",
      emptyTrusted: "请到首页的 \"我的家人\" 添加可信任的联系人。",
      call911: "🚨 拨打 {number}"
    },
    storage: {
      warn: "这个浏览器阻止了存储，所以 Buddy 无法保存你的更改。所有功能都正常，但关掉这个标签页后就会忘记。",
    },
    privacy: {
      body: "Buddy 会统计 App 的使用情况，方便我改进。没有 Cookie，没有广告 —— 你的联系人、药品和笔记都不会离开这部手机。",
      toggle: "发送匿名使用统计",
      link: "你的数据如何被处理",
    },
    help: {
      title: "我能帮您做什么？",
      hint: "手机常见操作的一步步教程。"
    },
    form: {
      name: "姓名",
      phone: "电话号码",
      relation: "关系（可选）",
      medTime: "什么时候吃",
      notes: "备注（可选）",
      title: "标题",
      content: "内容",
      category: "分类",
      placeholderPersonName: "例：小张（女儿）",
      placeholderPhone: "555-123-4567",
      placeholderRelation: "例：家人、医生、邻居",
      placeholderMedName: "例：降压药",
      placeholderMedTime: "例：早上、中午、晚上、睡前",
      placeholderNotes: "例：饭后吃",
      placeholderEmail: "you@example.com",
      placeholderNoteTitle: "例如：Wi-Fi 密码、医生的号码",
      placeholderNoteContent: "你真正想记住的那件事",
      cancel: "取消",
      save: "保存",
      needName: "请输入姓名。",
      needPhone: "请输入电话号码，否则拨打按钮没法用。",
      needContent: "请写下你想记住的事。",
    },
    scamPatterns: {
      urgency: "紧迫感压力",
      payment: "异常付款方式",
      authority: "冒充权威",
      verify: "要求验证账户",
      link: "催促点击链接",
      prize: "中奖话术",
      sensitive: "索要敏感信息",
      familyEmergency: "家人紧急骗局",
      threat: "恐吓威胁",
      fakeCompany: "假冒公司通知",
      shortener: "隐藏真实地址的短链接",
      shouting: "用大写字母大喊",
    },
    topics: {
      screenshotIphone: {
        title: "如何截图（iPhone）",
        steps: [
          "看您想截图的屏幕。",
          "同时按下侧边按钮（右边）和音量上键（左边）。",
          "快速松开。屏幕会闪一下白色。",
          "图片已保存在相册里。打开相册就能找到。"
        ]
      },
      screenshotAndroid: {
        title: "如何截图（安卓）",
        steps: [
          "看您想截图的屏幕。",
          "同时按下电源键和音量下键。",
          "快速松开。会听到咔哒声或看到闪光。",
          "图片已保存在相册或图库里。"
        ]
      },
      facetime: {
        title: "如何给家人打视频电话（iPhone）",
        steps: [
          "打开 FaceTime。绿色图标，白色摄像头。",
          "在通讯录里点您想联系的人。",
          "点圆形的视频按钮（不是电话那个）。",
          "等对方接听，挥挥手打招呼！",
          "挂断时点红色电话按钮。"
        ]
      },
      duo: {
        title: "如何给家人打视频电话（安卓）",
        steps: [
          "打开 Google Meet 或 Duo。",
          "点顶部的搜索联系人。",
          "选择您想联系的人。",
          "点视频按钮。",
          "等对方接听。点红色按钮挂断。"
        ]
      },
      sendphoto: {
        title: "如何用短信发照片",
        steps: [
          "打开信息 App。绿色图标，白色对话气泡。",
          "点您想发给谁的对话。",
          "点输入框旁边的相机图标（📷）。",
          "从相册选一张照片。",
          "点蓝色箭头发送。"
        ]
      },
      wifi: {
        title: "如何连接 Wi-Fi",
        steps: [
          "打开设置。在主屏幕找灰色的齿轮 ⚙️ 图标。",
          "点 Wi-Fi。",
          "会看到网络列表。点您家里的网络。",
          "输入密码。一般贴在路由器的标签上。",
          "点加入或连接。看到蓝色对勾就是连上了。"
        ]
      },
      update: {
        title: "如何更新手机",
        steps: [
          "把手机插上充电器。更新需要电。",
          "确保连上 Wi-Fi。",
          "打开设置 ⚙️。",
          "点通用（iPhone）或系统（安卓）。",
          "点软件更新。",
          "点下载并安装。等等 — 别拔充电器！需要 15-30 分钟。"
        ]
      },
      password: {
        title: "我忘了密码",
        steps: [
          "在需要输密码的页面，找 \"忘记密码？\"",
          "点它。",
          "输入您的邮箱或手机号。",
          "看邮箱或短信里的验证码。",
          "输入验证码。",
          "设一个新密码。写在纸上保存好！"
        ]
      },
      textsize: {
        title: "如何把字变大",
        steps: [
          "打开设置 ⚙️。",
          "点显示与亮度（iPhone）或显示（安卓）。",
          "点文字大小。",
          "把滑块向右拖，字就变大了。",
          "您也可以打开 \"粗体文字\"。"
        ]
      },
      ringtone: {
        title: "如何让手机声音更大",
        steps: [
          "看手机左侧，会看到两个按钮。",
          "上面的按钮是音量上键，下面是音量下键。",
          "多按上面的按钮，直到音量最大。",
          "如果还小：打开设置 ⚙️，点声音，关掉 \"静音模式\"。"
        ]
      }
    },
    toast: {
      added: "已添加",
      removed: "已删除",
      saved: "已保存",
    },
    feedback: {
      prompt: "Buddy 用得怎么样？",
      easy: "简单 👍",
      hard: "困难 👎",
      thanks: "感谢您的反馈！",
      easyThanks: "很高兴听您这么说！",
      hardSorry: "抱歉。是哪里让您觉得难？",
      placeholder: "哪里不清楚？（可选）",
      send: "发送",
      skip: "跳过",
      sent: "✓ 谢谢！",
      shareTitle: "有朋友会喜欢 Buddy 吗？",
      shareBody: "我在用 Buddy — 一个为长辈设计的简单 App。一键拨号、吃药提醒、诈骗识别。免费，无需注册。",
      shareButton: "分享 Buddy"
    }
  },

/* ====================== FINNISH ====================== */
  fi: {
    meta: {
      name: "Finnish",
      nativeName: "Suomi",
      code: "fi",
      flag: "🇫🇮",
      dateLocale: "fi-FI",
      emergencyNumber: "112"
    },
    app: {
      brandLine: "Päivittäinen apurisi",
      greeting: "Hei, olen {name}",
      madeWith: "Tehty sydämellä:"
    },
    time: {
      morning: "Hyvää huomenta ☀️",
      afternoon: "Hyvää iltapäivää 🌤️",
      evening: "Hyvää iltaa 🌙"
    },
    tiles: {
      people: { label: "Läheiseni", sub: "Perhe ja ystävät" },
      meds:  { label: "Lääkkeet", sub: "Muistutukset ja merkinnät" },
      notes: { label: "Muistiinpanot", sub: "Salasanoja ja muistettavat asiat" },
      safety: { label: "Turvassa", sub: "Huijauksen tunnistus" },
      help:  { label: "Ohjeet", sub: "Vaiheittaiset oppaat" },
    },
    emergency: "Hätänumero — Soita {number} painamalla",
    upgrade: {
      title: "Buddy Plus",
      text: "— rajoittamattomat yhteystiedot, huijaustunnistus, perhepaneeli",
      button: "7 $/kk",
      comingSoon: "Buddy Plus tulossa pian",
      modalBody: "Jätä sähköpostisi, niin ilmoitamme julkaisusta. Saat myös ilmaisen oppaan: \"5 keskustelua vanhemman kanssa verkkoturvallisuudesta.\"",
      emailLabel: "Sähköposti",
      notNow: "Ei nyt",
      notify: "Ilmoita minulle",
      badEmail: "Anna kelvollinen sähköposti.",
      sent: "Melkein valmista — paina vain lähetä sähköpostisovelluksessa.",
      sendHint: "Tämä avaa sähköpostisovelluksen osoitteen täytettynä — paina vain lähetä.",
      orWriteTo: "Tai kirjoita osoitteeseen",
      saved: "✓ Olet listalla!"
    },
    checkin: {
      title: "Päivän kuittaus",
      empty: "Lisää lääkkeet seurantaa varten.",
      pending: "{n} lääkettä otettavana tänään",
      partial: "{taken}/{total} otettu tänään",
      done: "Kaikki {total} otettu — hienoa! 🎉"
    },
    nav: {
      backHome: "← Takaisin etusivulle",
      backHelp: "← Takaisin ohjeisiin",
      backToHelp: "← Takaisin ohjeisiin",
      language: "Kieli"
    },
    people: {
      title: "Läheiseni",
      hint: "Paina **Soita** soittaaksesi heti.",
      empty: "Ei lisättyjä henkilöitä. Paina \"+ Lisää henkilö\" alla.",
      add: "+ Lisää henkilö",
      addTitle: "Lisää henkilö",
      delete: "×",
      removeConfirm: "Poistetaanko {name}?",
      addPhoto: "Lisää kuva",
      removePhoto: "Poista kuva",
      photoError: "Kuvaa ei voitu käsitellä. Kokeile toista kuvaa.",
    },
    meds: {
      title: "Lääkkeeni",
      hint: "Paina vihreää ympyrää kun otat lääkkeen. Nollautuu päivittäin.",
      empty: "Ei lisättyjä lääkkeitä. Paina \"+ Lisää lääke\" alla.",
      add: "+ Lisää lääke",
      addTitle: "Lisää lääke",
      taken: "✓ Otettu!",
      removeConfirm: "Poistetaanko {name}?",
      alarm: "Hälytys",
      alarmNotify: "⏰ On aika ottaa {name} ({time})",
      alarmTitle: "⏰ Muistutus: {name}",
      alarmHint: "Valitse aika, jolloin Buddy muistuttaa sinua tästä lääkkeestä joka päivä.",
      alarmTime: "Muistutusaika",
      alarmNote: "Buddy lähettää ilmoituksen, kun on aika. Voit myös napauttaa vihreää ympyrää tällä sivulla, kun olet ottanut lääkkeen.",
      alarmTimeRequired: "Valitse aika.",
      alarmSet: "✓ Muistutus asetettu klo {time}",
      alarmSetNoNotify: "⏰ Muistutus tallennettu klo {time} (ilmoitukset on estetty — salli ne selaimen asetuksista)",
      alarmClear: "🔕 Poista muistutus",
      alarmCleared: "✓ Muistutus poistettu",
      alarmDefaultBody: "On aika ottaa lääke. Napauta tästä, kun olet ottanut sen.",
      alarmUnsupported: "Selaimesi ei tue ilmoituksia.",
      alarmDenied: "Ilmoitukset on estetty. Salli ne selaimen asetuksista, jotta muistutukset toimivat.",
    },
    notes: {
      title: "Muistiinpanot",
      hint: "Salasanoja, puhelinnumeroita ja muita asioita, jotka haluat muistaa. Suojattu PIN-koodilla.",
      pinSetTitle: "Aseta PIN-koodi",
      pinSetBody: "Valitse 4 numeroa, jotka muistat. Kirjoitat ne joka kerran, kun haluat nähdä muistiinpanosi.",
      pinConfirmTitle: "Kirjoita uudelleen",
      pinConfirmBody: "Kirjoita samat 4 numeroa uudelleen varmistaaksesi.",
      pinEnterTitle: "Syötä PIN-koodisi",
      pinEnterBody: "Kirjoita 4-numeroinen PIN-koodisi nähdäksesi muistiinpanosi.",
      pinWarning: "⚠️ Jos unohdat PIN-koodin, voit nollata sen, mutta muistiinpanot poistetaan. Valitse sellainen, jonka muistat.",
      pinForgot: "Unohditko PIN-koodin?",
      pinResetBody: "Muistiinpanoja ei voi palauttaa ilman PIN-koodia. Nollaaminen poistaa muistiinpanot, mutta lääkkeet, yhteystiedot ja hälytykset säilyvät. Jatketaanko?",
      pinResetDone: "✓ PIN-koodi nollattiin — muistiinpanot poistettiin",
      pinTriesLeft: "Jäljellä {count} yritys{tä} ennen taukoa.",
      pinTooMany: "Liikaa virheitä. Odota {count} sekunti{a} ennen uutta yritystä.",
      changePin: "🔑 Vaihda PIN-koodi",
      pinChangeTitle: "Valitse uusi PIN-koodi",
      pinError: "Väärä PIN-koodi. Yritä uudelleen.",
      pinMismatch: "PIN-koodit eivät täsmänneet. Yritä uudelleen.",
      pinSaved: "✓ PIN-koodi asetettu",
      empty: "Ei vielä muistiinpanoja. Napauta alla lisätäksesi ensimmäisen.",
      addCta: "+ Lisää muistiinpano",
      addTitle: "Lisää muistiinpano",
      editTitle: "Muokkaa muistiinpanoa",
      lock: "🔒 Lukitse muistiinpanot",
      pinClear: "Tyhjennä",
      pinDelete: "Poista viimeisin numero",
      copy: "Kopioi",
      edit: "Muokkaa",
      delete: "Poista",
      copied: "✓ Kopioitu leikepöydälle",
      copyFailed: "Kopiointi ei onnistunut. Valitse teksti käsin.",
      deleted: "✓ Muistiinpano poistettu",
      confirmDelete: "Poistetaanko tämä muistiinpano? Tätä ei voi perua.",
      cat: {
        password: "Salasana",
        phone: "Puhelin",
        address: "Osoite",
        other: "Muu",
      },
    },
    onboarding: {
      welcome: {
        title: "Tervetuloa Buddyyn",
        body: "Olen täällä auttamassa sinua pysymään yhteydessä perheeseen, muistamaan lääkkeet ja välttämään huijauksia.",
        steps: "Asetetaan minut yhdessä. Vain 4 lyhyttä vaihetta.",
        cta: "Aloitetaan",
      },
      people: {
        title: "Lisää läheisesi",
        body: "Nämä ovat perheenjäseniä ja ystäviä, joille haluat soittaa nopeasti. Voit lisätä lisää milloin tahansa.",
        addCta: "+ Lisää henkilö",
        empty: "Et ole vielä lisännyt ketään. Napauta alla lisätäksesi ensimmäisen.",
      },
      meds: {
        title: "Lääkemuistutukset",
        body: "Mitä lääkkeitä otat? Muistutan sinut joka päivä oikeaan aikaan.",
        addCta: "+ Lisää lääke",
        empty: "Et ole vielä lisännyt lääkkeitä. Napauta alla lisätäksesi ensimmäisen.",
      },
      size: {
        title: "Minkä kokoinen teksti olisi hyvä?",
        body: "Valitse koko, joka on silmillesi mukava.",
        comfortable: "Mukava",
        large: "Suuri",
        extraLarge: "Erittäin suuri",
      },
      back: "Takaisin",
      stepOf: "Vaihe {n}/{total}",
      next: "Seuraava",
      skip: "Aseta myöhemmin",
      finish: "Kaikki valmista!",
      reopen: "Aseta uudelleen",
      toastSkip: "Voit asettaa minut milloin tahansa Ohje-näkymässä.",
      toastDone: "✓ Kaikki valmista! Tervetuloa Buddyyn.",
    },
    safety: {
      title: "Turvassa",
      checkTitle: "Onko tämä viesti huijaus?",
      checkHint: "Saitko oudon viestin? Liitä se tähän, niin Buddy etsii varoitusmerkkejä.",
      checkButton: "Tarkista viesti",
      placeholder: "Liitä viesti tähän…",
      tooShort: "⚠️ Liitä koko viesti — tarvitsen ainakin yhden tai kaksi lausetta.",
      clean: "✅ En näe tavallisia varoitusmerkkejä. Se ei tarkoita 100 %:n turvallisuutta — epäselvissä tapauksissa soita suoraan numeroon, jonka olet itse hakenut.",
      risky: "🚨 Tämä vaikuttaa riskialttiilta. Löysin {n} mahdollista vaaraa: {hits}. Älä klikkaa linkkejä. Älä lähetä rahaa tai koodeja. Soita luotetulle henkilölle ennen toimimista.",
      maybe: "⚠️ Tässä viestissä on jotain outoa. Jos se pyytää rahaa, tietojasi tai koodia, älä toimi — soita henkilölle tai yritykselle suoraan numerolla, jonka itse etsit.",
      danger: "🚨 Tässä on {n} varoitusta: {hits}. Älä vastaa, älä klikkaa linkkejä, älä lähetä rahaa tai koodeja. Soita henkilölle tai yritykselle suoraan numerolla, jonka itse etsit.",
      languageNote: "Etsin huijaussanoja kielellä {lang} sekä linkkejä ja isoja kirjaimia kaikilla kielillä.",
      trustedTitle: "Luotetut numerot",
      trustedHint: "Nämä ovat henkilöitä, joihin luotat. Jos he pyytävät rahaa, varmista soittamalla takaisin numeroon, jonka tiedät.",
      emptyTrusted: "Lisää luotettuja henkilöitä etusivun \"Läheiseni\"-kohdassa.",
      call911: "🚨 Soita {number}"
    },
    storage: {
      warn: "Tämä selain estää tallennuksen, joten Buddy ei voi tallentaa muutoksiasi. Kaikki toimii, mutta se unohtaa kaiken, kun suljet tämän välilehden.",
    },
    privacy: {
      body: "Buddy laskee, kuinka sovellusta käytetään, jotta voisin parantaa sitä. Ei evästeitä, ei mainoksia — ja yhteystiedot, lääkkeet ja muistiinpanot eivät koskaan poistu tästä puhelimesta.",
      toggle: "Lähetä anonyymejä käyttötilastoja",
      link: "Miten tietojasi käsitellään",
    },
    help: {
      title: "Miten Voin Auttaa?",
      hint: "Vaiheittaisia ohjeita yleisiin puhelintoimintoihin."
    },
    form: {
      name: "Nimi",
      phone: "Puhelinnumero",
      relation: "Suhde (valinnainen)",
      medTime: "Milloin otetaan",
      notes: "Muistiinpanot (valinnainen)",
      title: "Otsikko",
      content: "Sisältö",
      category: "Luokka",
      placeholderPersonName: "esim. Sari (tytär)",
      placeholderPhone: "040-1234567",
      placeholderRelation: "esim. Perhe, Lääkäri, Naapuri",
      placeholderMedName: "esim. Verenpainelääke",
      placeholderMedTime: "esim. Aamu, Keskipäivä, Ilta, Nukkumaan mennessä",
      placeholderNotes: "esim. Ruuan kanssa",
      placeholderEmail: "sinä@esimerkki.fi",
      placeholderNoteTitle: "esim. Wi-Fi-salasana, lääkärin numero",
      placeholderNoteContent: "Se asia, jonka haluat oikeasti muistaa",
      cancel: "Peruuta",
      save: "Tallenna",
      needName: "Anna nimi.",
      needPhone: "Anna puhelinnumero, jotta Soita-painike toimii.",
      needContent: "Kirjoita asia, jonka haluat muistaa.",
    },
    scamPatterns: {
      urgency: "Kiireen painostus",
      payment: "Epätavallinen maksutapa",
      authority: "Viranomaisen esiintyminen",
      verify: "Tilin vahvistuspyyntö",
      link: "Painostaa klikkaamaan linkkiä",
      prize: "Palkinto/palkintojargon",
      sensitive: "Pyytää arkaluonteisia tietoja",
      familyEmergency: "Perheen hätäviesti-huijaus",
      threat: "Pelotteluuhkaukset",
      fakeCompany: "Valeyritysilmoitus",
      shortener: "Lyhennetty linkki, joka piilottaa määränpäänsä",
      shouting: "Huutamista isoilla kirjaimilla",
    },
    topics: {
      screenshotIphone: {
        title: "Kuvakaappauksen ottaminen (iPhone)",
        steps: [
          "Katso näyttöä, jonka haluat kaapata.",
          "Paina samanaikaisesti sivupainiketta (oikea reuna) ja äänenvoimakkuuden ylös -painiketta (vasen reuna).",
          "Päästä irti nopeasti. Näyttö välähtää valkoisena.",
          "Kuva tallentuu Kuvat-sovellukseen. Avaa Kuvat löytääksesi sen."
        ]
      },
      screenshotAndroid: {
        title: "Kuvakaappauksen ottaminen (Android)",
        steps: [
          "Katso näyttöä, jonka haluat kaapata.",
          "Paina samanaikaisesti virtapainiketta ja äänenvoimakkuuden alas -painiketta.",
          "Päästä irti nopeasti. Kuulet napsahduksen tai näet välähdyksen.",
          "Kuva tallentuu Kuvat- tai Galleria-sovellukseen."
        ]
      },
      facetime: {
        title: "Videopuhelu perheelle (iPhone)",
        steps: [
          "Avaa FaceTime-sovellus. Vihreä kuvake, jossa valkoinen videokamera.",
          "Napauta yhteystiedoista henkilöä, jolle haluat soittaa.",
          "Napauta pyöreää videokameran painiketta (ei puhelinpainiketta).",
          "Odota vastausta. Heitä!",
          "Napauta punaista puhelinpainiketta lopettaaksesi."
        ]
      },
      duo: {
        title: "Videopuhelu perheelle (Android)",
        steps: [
          "Avaa Google Meet- tai Duo-sovellus.",
          "Napauta Etsi yhteystietoja ylhäällä.",
          "Valitse henkilö, jolle haluat soittaa.",
          "Napauta videokameran painiketta.",
          "Odota vastausta. Napauta punaista painiketta lopettaaksesi."
        ]
      },
      sendphoto: {
        title: "Kuvan lähettäminen tekstiviestillä",
        steps: [
          "Avaa Viestit-sovellus. Vihreä kuvake, jossa valkoinen puhekupla.",
          "Napauta keskustelua henkilön kanssa.",
          "Napauta kamerakuvaketta (📷) kirjoitusalueen vieressä.",
          "Valitse kuva kamerakierrosta.",
          "Napauta sinistä nuolta lähettääksesi."
        ]
      },
      wifi: {
        title: "Wi-Fi-verkkoon yhdistäminen",
        steps: [
          "Avaa Asetukset. Etsi harmaa rataskuvake ⚙️ aloitusnäytöltä.",
          "Napauta Wi-Fi.",
          "Näet verkkoluettelon. Napauta kotiverkkoasi.",
          "Anna salasana. Se on yleensä tarrassa reitittimessä.",
          "Napauta Liity tai Yhdistä. Olet verkossa, kun näet sinisen valintamerkin."
        ]
      },
      update: {
        title: "Puhelimen päivittäminen",
        steps: [
          "Liitä puhelin laturiin. Päivitykset tarvitsevat virtaa.",
          "Varmista, että olet yhdistetty Wi-Fi-verkkoon.",
          "Avaa Asetukset ⚙️.",
          "Napauta Yleiset (iPhone) tai Järjestelmä (Android).",
          "Napauta Ohjelmistopäivitys.",
          "Napauta Lataa ja asenna. Odota — älä irrota! Kestää 15-30 minuuttia."
        ]
      },
      password: {
        title: "Unohdin salasanani",
        steps: [
          "Etsi salasananäytöltä \"Unohditko salasanan?\"",
          "Napauta sitä.",
          "Anna sähköpostisi tai puhelinnumerosi.",
          "Tarkista sähköposti tai tekstiviestit koodin varalta.",
          "Anna koodi.",
          "Luo uusi salasana, jonka muistat. Kirjoita se paperille!"
        ]
      },
      textsize: {
        title: "Tekstin suurentaminen",
        steps: [
          "Avaa Asetukset ⚙️.",
          "Napauta Näyttö ja kirkkaus (iPhone) tai Näyttö (Android).",
          "Napauta Tekstin koko.",
          "Vedä liukusäädintä oikealle suurentaaksesi tekstiä.",
          "Voit myös ottaa käyttöön \"Lihavoitu teksti\" -asetuksen."
        ]
      },
      ringtone: {
        title: "Puhelimen soittoäänen voimistaminen",
        steps: [
          "Katso puhelimen vasenta reunaa. Näet kaksi painiketta.",
          "Yläpainike voimistaa ääntä. Alapainike hiljentää.",
          "Paina YLÄPAINIKETTA monta kertaa, kunnes äänenvoimakkuus on maksimissa.",
          "Jos se on yhä hiljainen: avaa Asetukset ⚙️, sitten Äänet, ja poista käytöstä \"Hiljainen tila\"."
        ]
      }
    },
    toast: {
      added: "Lisätty",
      removed: "Poistettu",
      saved: "Tallennettu",
    },
    feedback: {
      prompt: "Miten Buddy toimii sinulle?",
      easy: "Helppo 👍",
      hard: "Vaikea 👎",
      thanks: "Kiitos palautteesta!",
      easyThanks: "Hienoa kuulla!",
      hardSorry: "Pahoittelut. Mikä oli vaikeaa?",
      placeholder: "Mikä oli epäselvää? (valinnainen)",
      send: "Lähetä",
      skip: "Ohita",
      sent: "✓ Kiitos!",
      shareTitle: "Tunnethan jonkun, joka pitäisi Buddystä?",
      shareBody: "Käytän Buddya — yksinkertainen sovellus vanhemmille perheenjäsenille. Yhden painalluksen soitot, lääkemuistutukset, huijaustunnistus. Ilmainen, ei rekisteröitymistä.",
      shareButton: "Jaa Buddy"
    }
  }
};

// Expose for app.js
if (typeof window !== 'undefined') window.TRANSLATIONS = TRANSLATIONS;