/* ========== BUDDY — scam signal patterns ==========
 *
 * WHY THIS FILE EXISTS
 *
 * The first version of Buddy's scam checker used a single list of English
 * regexes for every language. Buddy ships in seven languages and picks the
 * language from the browser, so a Finnish user got a Finnish app that
 * cleared a Finnish phishing message with "✅ I don't see the usual warning
 * signs". Ten regexes cannot carry seven languages, and no test noticed,
 * because every *string* translated perfectly. The strings were fine. The
 * patterns were not.
 *
 * It also cried wolf. Ten regexes that each fired on a single word flagged
 * perfectly ordinary family messages — "the dentist moved your appointment
 * to 24 hours from now" came back as a scam warning. A tool that cries wolf
 * on your own daughter's message stops being trusted, and then it cannot do
 * its job either.
 *
 * So there are two changes:
 *
 *   1. The word lists are per language. Each language gets its own phrases
 *      for each signal, so the checker reads the message in the language it
 *      is written in.
 *
 *   2. Hits are scored, not counted. One weak signal is a nudge. Three or
 *      more strong signals is an alarm. See SIGNAL_WEIGHT in app.js.
 *
 * LANGUAGE-NEUTRAL SIGNALS (a shortened link, a wall of capitals, a row of
 * exclamation marks) live in app.js — they are about the shape of a message
 * rather than its words, so they work in any language.
 *
 * Notes on the data:
 *
 *   - Phrases are plain strings. The matcher escapes them, so there is no
 *     regex to get wrong here.
 *   - CJK has no word boundaries, so the matcher treats Chinese as substring
 *     matching and everything else as whole-word matching.
 *   - `sensitive` is deliberately not a plain word list. "Your social
 *     security number is not required for this appointment" mentions a
 *     sensitive thing without asking for it. The matcher only fires when the
 *     sensitive phrase and a demand verb appear in the SAME sentence.
 *
 * To add a language: copy a block, translate the phrases, add the code to
 * SCAM_LANGS. Every language in TRANSLATIONS needs a block here too, or the
 * checker falls back to English for that language.
 */

const SCAM_LANGS = ['en', 'es', 'fr', 'de', 'pt', 'zh', 'fi'];

// Phrases per language, per signal.
// Each entry becomes a case-insensitive alternation.
const SCAM_WORDS = {

  en: {
    urgency: [
      'act now', 'act fast', 'urgent', 'urgently', 'immediately', 'right away',
      "don't delay", 'do not delay', 'as soon as possible', 'within 24 hours',
      'last chance', 'hurry', 'right now'
    ],
    payment: [
      'wire transfer', 'gift card', 'gift cards', 'bitcoin', 'crypto',
      'cryptocurrency', 'western union', 'money order', 'money orders',
      'cash app', 'venmo', 'zelle', 'paypal', 'send money', 'transfer money',
      'bank transfer', 'payment details', 'gift voucher'
    ],
    authority: [
      'irs', 'medicare', 'policeman', 'sheriff', 'dea',
      'fbi', 'tax authority', 'hmrc', 'interpol', 'federal bureau',
      'police station', 'social security administration'
    ],
    verify: [
      'verify your account', 'verify your identity', 'confirm your identity',
      'confirm your details', 'update your payment', 'update your details',
      'account has been suspended', 'account was suspended',
      'account has been locked', 'account was locked', 'reactivate your account',
      'unusual activity on your account', 'verify your information'
    ],
    link: [
      'click here', 'click this link', 'click the link', 'click on the link',
      'tap the link', 'tap this link', 'open this link', 'open the link',
      'follow this link', 'download this', 'download the app', 'install this app'
    ],
    prize: [
      'congratulations', "you've won", 'you have won', 'claim your prize',
      'free gift', 'lucky winner', 'claim your voucher', 'you are the winner',
      "you've been selected", 'claim your reward', 'claim your bonus',
      'you have been selected'
    ],
    threat: [
      'arrested', 'warrant', 'jail', 'lawsuit', 'legal action', 'consequences',
      'prosecuted', 'court summons', 'you will be arrested', 'deported'
    ],
    // Fired only alongside a demand verb in the same sentence.
    sensitive: [
      'your password', 'the password', 'your pin', 'your pin number',
      'your social security number', 'your credit card', 'credit card number',
      'your bank account', 'bank account number', 'your routing number',
      'one-time code', 'verification code', 'your security code',
      'your date of birth', 'your mother\'s maiden name', 'your full name',
      'your id number'
    ]
  },

  es: {
    urgency: [
      'urgente', 'urgentemente', 'de inmediato', 'inmediatamente', 'ahora mismo',
      'actúa ahora', 'actua ahora', 'no esperes', 'no esperes más',
      'en las próximas 24 horas', 'en las proximas 24 horas',
      'última oportunidad', 'ultima oportunidad', 'date prisa', 'apúrate'
    ],
    payment: [
      'transferencia bancaria', 'transferencia de dinero', 'tarjeta de regalo',
      'cheque regalo', 'bitcoin', 'criptomoneda', 'western union', 'moneygram',
      'envía dinero', 'enviar dinero', 'datos de pago', 'efectivo',
      'transferir dinero', 'número de cuenta'
    ],
    authority: [
      'hacienda', 'seguridad social', 'sanidad', 'la policía', 'la policia',
      'guardia civil', 'fiscal', 'juzgado', 'ministerio de hacienda',
      'policía', 'agencia tributaria', 'seguridad nacional'
    ],
    verify: [
      'verifica tu cuenta', 'verifique su cuenta', 'verificar su identidad',
      'confirma tu identidad', 'confirme su identidad', 'confirme sus datos',
      'actualiza tus datos de pago', 'actualice sus datos de pago',
      'cuenta ha sido suspendida', 'cuenta fue suspendida',
      'cuenta ha sido bloqueada', 'reactiva tu cuenta',
      'actividad inusual en tu cuenta'
    ],
    link: [
      'haz clic aquí', 'haz click aquí', 'haz clic en este enlace',
      'haz clic en el enlace', 'pulsa este enlace', 'pulsa aquí',
      'abre este enlace', 'sigue este enlace', 'descarga esto', 'descargue esto'
    ],
    prize: [
      'felicidades', 'has ganado', 'ganaste', 'reclama tu premio',
      'regalo gratis', 'ganador', 'reclama tu vale', 'te han seleccionado',
      'has sido seleccionado', 'reclama tu recompensa', 'eres el ganador'
    ],
    threat: [
      'detenido', 'arrestado', 'cárcel', 'carcel', 'juicio', 'acción legal',
      'accion legal', 'consecuencias', 'serás deportado', 'deportado'
    ],
    sensitive: [
      'tu contraseña', 'la contraseña', 'tu pin', 'tu número de seguridad social',
      'tu tarjeta de crédito', 'número de tarjeta', 'tu cuenta bancaria',
      'número de cuenta', 'código de verificación', 'codigo de verificacion',
      'clave de un solo uso', 'tu fecha de nacimiento', 'tu nombre completo',
      'tu número de documento'
    ]
  },

  fr: {
    urgency: [
      'urgent', 'urgemment', 'immédiatement', 'immediatement', 'tout de suite',
      'agissez maintenant', "n'attendez pas", 'ne tardez pas',
      'dans les 24 heures', 'dernière chance', 'derniere chance', 'faites vite'
    ],
    payment: [
      'virement bancaire', 'virement d\'argent', 'chèque-cadeau', 'cheque-cadeau',
      'carte-cadeau', 'bitcoin', 'cryptomonnaie', 'western union', 'moneygram',
      'envoyez de l\'argent', 'coordonnées bancaires', 'coordonnees bancaires',
      'numéro de compte', 'envoie de l\'argent'
    ],
    authority: [
      'impôts', 'impots', 'sécurité sociale', 'sante', 'policier', 'gendarmerie',
      'tribunal', 'ministère', 'ministere', 'fiscale', 'direction générale',
      'sécurité nationale'
    ],
    verify: [
      'vérifiez votre compte', 'verifiez votre compte',
      'confirmez votre identité', 'confirmez votre identite',
      'confirmez vos informations', 'mettez à jour vos informations de paiement',
      'votre compte a été suspendu', 'votre compte a ete suspendu',
      'votre compte a été bloqué', 'réactivez votre compte',
      'activité inhabituelle sur votre compte'
    ],
    link: [
      'cliquez ici', 'cliquez sur ce lien', 'cliquez sur le lien',
      'suivez ce lien', 'téléchargez ceci', 'telezchargez ceci',
      'ouvrez ce lien', 'cliquez pour télécharger'
    ],
    prize: [
      'félicitations', 'felicitations', 'vous avez gagné', 'vous avez gagne',
      'réclamez votre prix', 'cadeau gratuit', 'gagnant', 'vous avez été sélectionné',
      'vous avez ete selectionne', 'réclamez votre avoir', 'vous êtes le gagnant'
    ],
    threat: [
      'arrêté', 'arrete', 'incarcéré', 'incarcere', 'prison', 'poursuite',
      'action en justice', 'conséquences', 'consequences', 'expulsé'
    ],
    sensitive: [
      'votre mot de passe', 'le mot de passe', 'votre code pin',
      'votre numéro de sécurité sociale', 'votre carte de crédit',
      'numéro de carte', 'votre compte bancaire', 'numéro de compte',
      'code de vérification', 'code à usage unique', 'votre date de naissance',
      'votre nom complet', 'votre numéro de pièce d\'identité'
    ]
  },

  de: {
    urgency: [
      'dringend', 'sofort', 'umgehend', 'handeln sie jetzt', 'nicht warten',
      'innerhalb von 24 stunden', 'letzte chance', 'eilig', 'sofort handeln',
      'dringende', 'sie müssen jetzt', 'nur noch heute'
    ],
    payment: [
      'überweisung', 'ueberweisung', 'banküberweisung', 'geschenkkarte',
      'gutschein', 'bitcoin', 'kryptowährung', 'kryptowaehrung', 'western union',
      'moneygram', 'geld senden', 'überweise geld', 'ueberweise geld',
      'zahlungsdaten', 'gutschrift'
    ],
    authority: [
      'finanzamt', 'sozialversicherung', 'krankenkasse', 'polizei', 'staatsanwaltschaft',
      'gericht', 'bundeskriminalamt', 'steuerbehörde', 'zoll', 'sicherheitsdienst',
      'bundespolizei'
    ],
    verify: [
      'überprüfen sie ihr konto', 'ueberpruefen sie ihr konto',
      'bestätigen sie ihre identität', 'bestaetigen sie ihre identitaet',
      'bestätigen sie ihre daten', 'aktualisieren sie ihre zahlungsdaten',
      'ihr konto wurde gesperrt', 'konto wurde gesperrt', 'konto wurde blockiert',
      'reaktivieren sie ihr konto', 'ungewöhnliche aktivität auf ihrem konto'
    ],
    link: [
      'klicken sie hier', 'klicken sie auf diesen link', 'klicken sie auf den link',
      'folgen sie diesem link', 'laden sie dies herunter', 'oeffnen sie diesen link',
      'öffnen sie diesen link', 'tippen sie auf den link'
    ],
    prize: [
      'herzlichen glückwunsch', 'herzlichen glueckwunsch', 'sie haben gewonnen',
      'gewinnen sie', 'geschenk', 'glücksgewinn', 'gluecksgewinn', 'ausgewählt',
      'lösen sie ihren gewinn ein', 'sie sind ausgewählt worden'
    ],
    threat: [
      'festgenommen', 'haftbefehl', 'gefängnis', 'gefengnis', 'klage',
      'rechtliche schritte', 'konsequenzen', 'abgeschoben'
    ],
    sensitive: [
      'ihr passwort', 'das passwort', 'ihre pin', 'ihre passnummer',
      'ihre sozialversicherungsnummer', 'ihre kreditkarte', 'kartennummer',
      'ihr konto', 'kontonummer', 'bestätigungscode', 'bestaetigungscode',
      'einmalcode', 'ihr geburtsdatum', 'ihr vollständiger name'
    ]
  },

  pt: {
    urgency: [
      'urgente', 'urgentemente', 'imediatamente', 'agora mesmo', 'não espere',
      'nao espere', 'nas próximas 24 horas', 'nas proximas 24 horas',
      'última chance', 'ultima chance', 'com urgência', 'com urgencia'
    ],
    payment: [
      'transferência bancária', 'transferencia bancaria', 'vale', 'cartão de presente',
      'cartao de presente', 'bitcoin', 'criptomoeda', 'western union', 'moneygram',
      'envie dinheiro', 'transferir dinheiro', 'dados de pagamento',
      'número da conta', 'numero da conta'
    ],
    authority: [
      'receita federal', 'inss', 'polícia', 'policia', 'delegacia', 'tribunal',
      'procuradoria', 'autoridade fiscal', 'ministério público', 'guarda'
    ],
    verify: [
      'verifique sua conta', 'confirme sua identidade', 'confirme seus dados',
      'atualize seus dados de pagamento', 'sua conta foi suspensa',
      'conta foi suspensa', 'conta foi bloqueada', 'reative sua conta',
      'atividade incomum na sua conta'
    ],
    link: [
      'clique aqui', 'clique neste link', 'clique no link', 'acesse este link',
      'baixe isso', 'siga este link', 'toque neste link'
    ],
    prize: [
      'parabéns', 'parabens', 'você ganhou', 'voce ganhou', 'resgate seu prêmio',
      'resgate seu premio', 'brinde grátis', 'ganhador', 'você foi selecionado',
      'voce foi selecionado', 'resgate seu vale', 'resgate sua recompensa'
    ],
    threat: [
      'preso', 'prisão', 'prisao', 'mandado de prisão', 'ação judicial',
      'acao judicial', 'consequências', 'consequencias', 'deportado'
    ],
    sensitive: [
      'sua senha', 'a senha', 'seu pin', 'seu número de segurança social',
      'seu cartão de crédito', 'número do cartão', 'sua conta bancária',
      'número da conta', 'código de verificação', 'codigo de verificacao',
      'código de uso único', 'sua data de nascimento', 'seu nome completo'
    ]
  },

  // Chinese has no word boundaries, so these match on plain substrings.
  zh: {
    urgency: [
      '紧急', '立即', '马上', '尽快', '请立即', '不要等待', '不要拖延', '24小时',
      '最后机会', '抓紧', '立刻', '火速', '立刻处理'
    ],
    payment: [
      '转账', '汇款', '礼品卡', '比特币', '加密货币', '西联汇款', '汇款方式',
      '付款信息', '打款', '发送钱', '现金', '银行账号', '支付密码'
    ],
    authority: [
      '公安局', '警察', '法院', '检察院', '税务局', '社保局', '医保局', '海关',
      '安全部门', '反诈中心', '公安机关', '监管部门'
    ],
    verify: [
      '验证您的身份', '验证你的身份', '确认您的身份', '确认你的身份',
      '账户已被冻结', '账号已被冻结', '账户已停用', '账号已停用', '重新激活',
      '更新您的付款信息', '更新你的付款信息', '点击验证', '异常登录'
    ],
    link: [
      '点击此链接', '点击链接', '点击这里', '立即点击', '打开此链接', '下载此',
      '访问链接', '点此查看', '点击领取'
    ],
    prize: [
      '恭喜', '中奖', '您已中奖', '你已中奖', '领取奖品', '免费礼品', '幸运儿',
      '您已被选中', '你已被选中', '领取奖励', '领取优惠券', '免费领取'
    ],
    threat: [
      '逮捕', '拘留', '监禁', '起诉', '法律诉讼', '后果', '传唤', '通缉'
    ],
    sensitive: [
      '密码', '取款密码', '银行账号', '银行卡号', '信用卡号', '社保号', '身份证号',
      '验证码', '动态验证码', '支付密码', '生日', '真实姓名'
    ]
  },

  fi: {
    urgency: [
      'kiireellinen', 'kiireesti', 'heti', 'välittömästi', 'valittomasti',
      'toimi nyt', 'älä odota', 'ala odota', '24 tunnin kuluessa',
      'viimeinen mahdollisuus', 'kiire', 'toimi heti', 'nyt'
    ],
    payment: [
      'pankkisiirto', 'lahjakortti', 'lähetyksen', 'bitcoin', 'kryptovaluutta',
      'western union', 'moneygram', 'lähetä rahaa', 'maksutiedot', 'maksaminen',
      'pankkitunnukset', 'tilinumero'
    ],
    authority: [
      'poliisi', 'verotoimisto', 'kela', 'vakuutus', 'syyttäjä', 'oikeuslaitos',
      'tuomari', 'turvallisuusvirasto', 'poliisihallitus', 'vankila'
    ],
    verify: [
      'vahvista tilisi', 'vahvista henkilöllisyytesi', 'vahvista tunnuksesi',
      'päivitä maksutiedot', 'tilisi on suljettu', 'tilisi on lukittu',
      'aktivoi tilisi uudelleen', 'epätavallinen toiminto tililläsi'
    ],
    link: [
      'avaa tämä linkki', 'napsauta tästä', 'paina tämä linkki', 'lataa tämä',
      'napsauta linkkiä', 'seuraa linkkiä', 'avaa linkki'
    ],
    prize: [
      'onnea', 'voitit', 'olet voittanut', 'lunasta palkintosi', 'ilmaislahja',
      'voittaja', 'sinut on valittu', 'lunasta arvopostisi', 'lunasta palkintosi'
    ],
    threat: [
      'pidätetty', 'pidatetty', 'vangittu', 'vankila', 'oikeudenkäynti',
      'oikeudenkaynti', 'seuraamuksia', 'uhka'
    ],
    sensitive: [
      'salasanasi', 'salasana', 'pinnumerkki', 'henkilötunnus',
      'luottokorttisi', 'kortin numero', 'pankkitilisi', 'tilinumero',
      'vahvistuskoodi', 'kertakäyttökoodi', 'syntymäaika', 'koko nimesi'
    ]
  }
};

// Words that mean "someone is asking you for something".
// The `sensitive` signal only fires when one of these shares a sentence
// with a sensitive phrase. Without this, "your social security number is
// not required for this appointment" reads as a scam, because it contains
// the words "social security number".
const SCAM_DEMANDS = {
  en: ['send', 'give', 'tell', 'provide', 'share', 'enter', 'confirm', 'type', 'email', 'reply', 'request', 'requires', 'asking for', 'ask for'],
  es: ['envía', 'envia', 'enviar', 'manda', 'mandar', 'proporciona', 'proporcionar', 'comparte', 'compartir', 'confirma', 'confirmar', 'ingresa', 'introduce', 'responde', 'solicita'],
  fr: ['envoyez', 'envoyer', 'envoie', 'donnez', 'donner', 'fournissez', 'partagez', 'confirmez', 'confirmer', 'saisissez', 'tapez', 'répondez', 'demandez'],
  de: ['senden', 'schicken', 'geben', 'mitteilen', 'teilen', 'bestätigen', 'bestaetigen', 'eingeben', 'eingib', 'antworten', 'benötigen', 'benoetigen', 'fordern'],
  pt: ['envie', 'enviar', 'mande', 'mandar', 'forneça', 'forneca', 'compartilhe', 'confirme', 'confirmar', 'digite', 'insira', 'responda', 'solicite'],
  zh: ['发送', '提供', '告诉', '输入', '确认', '需要', '要求', '填写', '告诉您', '告诉你的'],
  fi: ['lähetä', 'laheta', 'anna', 'kerro', 'jaa', 'vahvista', 'kirjoita', 'syötä', 'vastaa', 'tarvitset']
};

// Two signals are about two things appearing near each other: "Mum" and
// "hospital", "Amazon" and "refund". Matching them as a pair with a
// distance limit is more precise than one long regex per language, and it
// keeps the data readable.
const SCAM_PAIRS = {
  en: {
    familyEmergency: {
      who: ['grandma', 'grandpa', 'mum', 'mom', 'dad', 'mother', 'father', 'son', 'daughter', 'brother', 'sister', 'aunt', 'uncle', 'nana', 'nan', 'granddaughter', 'grandson'],
      what: ['emergency', 'accident', 'hospital', 'arrest', 'jail', 'trapped', 'stranded', 'hospitalised', 'hospitalized', 'in trouble']
    },
    fakeCompany: {
      who: ['amazon', 'apple', 'icloud', 'microsoft', 'netflix', 'geico', 'paypal', 'venmo', 'bank of america', 'wells fargo', 'revenue service', 'hmrc', 'nhs'],
      what: ['refund', 'charge', 'unauthorised', 'unauthorized', 'suspicious', 'locked', 'declined', 'frozen', 'terminated', 'overdue']
    }
  },
  es: {
    familyEmergency: {
      who: ['abuela', 'abuelo', 'mamá', 'mama', 'papá', 'papa', 'madre', 'padre', 'hijo', 'hija', 'hermano', 'hermana', 'tía', 'tio', 'sobrina', 'sobrino'],
      what: ['emergencia', 'accidente', 'hospital', 'arrestada', 'arrestado', 'encarcelado', 'encarcelada', 'atrapado', 'atrapada', 'en problemas']
    },
    fakeCompany: {
      who: ['amazon', 'apple', 'icloud', 'microsoft', 'netflix', 'paypal', 'venmo', 'banco', 'hacienda', 'servicio de ingresos'],
      what: ['reembolso', 'cargo', 'no autorizado', 'sospechoso', 'sospechosa', 'bloqueado', 'bloqueada', 'congelado', 'congelada', 'vencido']
    }
  },
  fr: {
    familyEmergency: {
      who: ['mamie', 'papi', 'maman', 'père', 'pere', 'mère', 'mere', 'fils', 'fille', 'frère', 'frere', 'sœur', 'soeur', 'tante', 'oncle', 'neveu', 'nièce'],
      what: ['urgence', 'accident', 'hôpital', 'hopital', 'arrestation', 'emprisonné', 'emprisonnee', 'piégé', 'piegee', 'en difficulté']
    },
    fakeCompany: {
      who: ['amazon', 'apple', 'icloud', 'microsoft', 'netflix', 'paypal', 'impôts', 'impots', 'banque', 'service des impôts'],
      what: ['remboursement', 'prélèvement', 'prelevement', 'non autorisé', 'non autorise', 'suspect', 'suspicion', 'bloqué', 'bloque', 'gelé', 'gele']
    }
  },
  de: {
    familyEmergency: {
      who: ['oma', 'opa', 'mama', 'mum', 'mutter', 'vater', 'papa', 'sohn', 'tochter', 'bruder', 'schwester', 'tante', 'onkel', 'neffe', 'nichte'],
      what: ['notfall', 'unfall', 'krankenhaus', 'verhaftet', 'gefängnis', 'gefengnis', 'festgenagelt', 'in schwierigkeiten']
    },
    fakeCompany: {
      who: ['amazon', 'apple', 'icloud', 'microsoft', 'netflix', 'paypal', 'finanzamt', 'bank'],
      what: ['rückerstattung', 'ruckerstattung', 'buchung', 'unbefugt', 'unauffällig', 'gesperrt', 'eingefroren', 'überfällig', 'ueberfaellig']
    }
  },
  pt: {
    familyEmergency: {
      who: ['vovó', 'vovo', 'mãe', 'mae', 'pai', 'mãe', 'filho', 'filha', 'irmão', 'irmao', 'irmã', 'irma', 'tia', 'tio', 'sobrinho', 'sobrinha'],
      what: ['emergência', 'emergencia', 'acidente', 'hospital', 'preso', 'presa', 'atolado', 'atolada', 'passando aperto']
    },
    fakeCompany: {
      who: ['amazon', 'apple', 'icloud', 'microsoft', 'netflix', 'paypal', 'banco', 'receita federal'],
      what: ['reembolso', 'estorno', 'cobrança', 'cobranca', 'não autorizado', 'nao autorizado', 'suspeito', 'suspeita', 'bloqueado', 'bloqueada', 'congelado', 'vencida']
    }
  },
  zh: {
    familyEmergency: {
      who: ['妈妈', '媽媽', '爸爸', '奶奶', '爺爺', '外婆', '外公', '哥哥', '姐姐', '弟弟', '妹妹', '叔叔', '阿姨', '姑姑'],
      what: ['紧急', '緊急', '事故', '住院', '被捕', '进医院', '遇到麻烦', '遇上麻烦']
    },
    fakeCompany: {
      who: ['亚马逊', '苹果', '微软', '网飞', '支付宝', '微信支付', '银行', '税务局'],
      what: ['退款', '扣款', '未经授权', '可疑', '已冻结', '已停用', '已过期', '欠费']
    }
  },
  fi: {
    familyEmergency: {
      who: ['mummo', 'ukko', 'äiti', 'äitini', 'isä', 'isäni', 'poika', 'tytär', 'veli', 'sisar', 'täti', 'setä', 'serkku'],
      what: ['hätä', 'hata', 'onnettomuus', 'sairaala', 'pidätetty', 'vankila', 'lukittu', 'vaikeassa tilanteessa']
    },
    fakeCompany: {
      who: ['amazon', 'apple', 'icloud', 'microsoft', 'netflix', 'paypal', 'pankki', 'verotoimisto'],
      what: ['hyvitys', 'veloitus', 'lapsittomuus', 'epäselvä', 'epaselva', 'suljettu', 'jäädytetty', 'jaadytetty', 'erääntynyt', 'eraantynyt']
    }
  }
};

// Expose for app.js, the same way i18n.js exposes TRANSLATIONS.
if (typeof window !== 'undefined') {
  window.SCAM_LANGS = SCAM_LANGS;
  window.SCAM_WORDS = SCAM_WORDS;
  window.SCAM_DEMANDS = SCAM_DEMANDS;
  window.SCAM_PAIRS = SCAM_PAIRS;
}
