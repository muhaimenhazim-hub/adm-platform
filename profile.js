/**
 * ==============================================================================
 * ADM Investment Platform - Profile, Security & Helpdesk Frontend Controller
 * File: profile.js
 * Dependent on: config.js (window.APP_CONFIG)
 * Backend Controller: profile.py (API: /api/profile/*)
 * ==============================================================================
 */

// تابع استاندارد دریافت اندپوینت از کانفیگ مرکزی
function resolveApiUrl(endpoint) {
    if (window.APP_CONFIG && typeof window.APP_CONFIG.getApiUrl === 'function') {
        return window.APP_CONFIG.getApiUrl(endpoint);
    }
    return endpoint;
}

// دیکشنری ۵ زبانه کامل پلتفرم همراه با کلیدهای اختصاصی خطا، پشتیبانی و نصب اپلیکیشن
const profileI18n = {
    en: {
        dir: 'ltr',
        langName: 'English',
        adminPanel: 'Admin Panel',
        navHome: 'Dashboard',
        navInvest: 'Performance',
        navTeam: 'Team',
        navWallet: 'Wallet',
        navProfile: 'Profile',
        profileTitle: 'Profile & Security Center',
        profileSub: 'Manage your account credentials, identity verification, and support tickets.',
        emailLabel: 'Email / Phone:',
        referralCodeLabel: 'Referral Code:',
        memberSinceLabel: 'Member Since:',
        kycVerifiedBadge: 'KYC Verified',
        kycPendingBadge: 'KYC Pending Review',
        kycUnverifiedBadge: 'KYC Unverified',
        kycYieldRuleText: 'System Rule: Unverified accounts do not receive daily yield.',
        downloadAppBtn: 'Download App',
        installGuideTitle: 'Install ADM App',
        installGuideIosDesc: 'To install on iPhone/iPad, tap Share in Safari and select Add to Home Screen.',
        installStep1Ios: 'Tap the Share icon (square with upward arrow).',
        installStep2Ios: "Select 'Add to Home Screen' and tap 'Add'.",
        installGuideAndroidDesc: "To install on Android, open your browser menu (⋮) and tap 'Install app' or 'Add to Home screen'.",
        installStep1Android: 'Tap the browser menu icon (⋮) at the top corner.',
        installStep2Android: "Tap 'Install app' or 'Add to Home screen' to finish.",
        installGuideGotIt: 'Got it',
        appAlreadyInstalled: 'ADM App is already installed on your device!',
        appInstalledSuccess: 'ADM App installed successfully!',
        tabSecurity: 'Security Center',
        tabKyc: 'KYC Verification',
        tabSupport: 'Help & Tickets',
        uploadPhoto: 'Choose from Gallery',
        takePhoto: 'Take Photo with Camera',
        removePhoto: 'Remove Profile Photo',
        avatarRemoved: 'Profile photo removed successfully.',
        changePasswordTitle: 'Change Account Password',
        currentPasswordLabel: 'Current Password:',
        newPasswordLabel: 'New Password (min. 8 chars):',
        confirmPasswordLabel: 'Confirm New Password:',
        passwordStrengthLabel: 'Password Strength:',
        strengthWeak: 'Weak',
        strengthMedium: 'Medium',
        strengthStrong: 'Strong',
        savePasswordBtn: 'Update Password',
        sessionsTitle: 'Active Login Sessions',
        sessionsSub: 'Devices currently authorized to access this account.',
        terminateAllSessionsBtn: 'Terminate Other Sessions',
        currentSessionTag: 'This Device (Online)',
        session1Meta: 'IP: 185.192.44.12 • Frankfurt, Germany • Just now',
        session2Meta: 'IP: 91.240.118.5 • Dubai, UAE • 2 hours ago',
        kycTitle: 'Identity Verification (KYC Level 2)',
        kycSub: 'Submit documents to increase daily withdrawal limits.',
        fullNameLabel: 'Full Name:',
        fullNamePlaceholder: 'Enter your full name...',
        birthDateLabel: 'Date of Birth:',
        docTypeLabel: 'Document Type:',
        passport: 'International Passport',
        nationalId: 'National Identity Card',
        drivingLicense: "Driver's License",
        docNumberLabel: 'Document Number:',
        uploadDocFront: 'Front of Identity Document',
        uploadDocBack: 'Back of Identity Document',
        clickToUpload: 'Click to upload image',
        submitKycBtn: 'Submit Documents for Review',
        supportTitle: 'Submit a New Support Ticket',
        supportSub: '24/7 technical and financial support within 2 hours.',
        ticketSubjectLabel: 'Ticket Subject:',
        ticketSubjectPlaceholder: 'Enter ticket title...',
        ticketCategoryLabel: 'Department:',
        catFinancial: 'Financial, Deposits & Withdrawals',
        catSecurity: 'Account Security & Settings',
        catKyc: 'Identity Verification (KYC)',
        catGeneral: 'General Inquiries & Network',
        ticketMsgLabel: 'Detailed Message:',
        ticketMsgPlaceholder: 'Describe your issue in detail...',
        sendTicketBtn: 'Submit Ticket',
        recentTicketsTitle: 'Your Recent Support Tickets',
        thTicketId: 'Ticket ID',
        thSubject: 'Subject',
        thDepartment: 'Department',
        thStatus: 'Status',
        thDate: 'Date',
        thChatAction: 'Chat',
        openChatBtn: 'View & Reply',
        newReplyBadge: 'New Reply',
        autoPurgeNotice: 'Messages older than 5 days are automatically cleared for optimization and security.',
        replyPlaceholder: 'Write your response...',
        sendReplyBtn: 'Send',
        loadingChat: 'Loading conversation...',
        noMessages: 'No messages found.',
        replySuccess: 'Reply sent successfully.',
        ticketStatusAnswered: 'Answered',
        ticketStatusClosed: 'Closed',
        ticketStatusPending: 'In Review',
        logoutBtn: 'Log Out of Account',
        logoutConfirmTitle: 'Log Out of Account',
        logoutConfirmDesc: 'Are you sure you want to log out of your account?',
        logoutCancelBtn: 'Cancel',
        logoutConfirmBtn: 'Confirm Log Out',
        copiedNotice: 'Copied to clipboard!',
        passMismatch: 'New passwords do not match!',
        passSuccess: 'Password changed successfully.',
        sessionsTerminated: 'All other sessions have been terminated.',
        kycSuccess: 'Documents submitted successfully. Verification in progress.',
        ticketSuccess: 'Ticket submitted successfully.',
        avatarSuccess: 'Avatar image updated.',
        officialSupportName: 'ADM Official Support',
        errConnection: 'Network connection error with backend server.',
        errDocNumRequired: 'Please complete all identity verification fields.',
        errGeneral: 'An error occurred. Please try again.',
        errLoadChat: 'Failed to load conversation messages.'
    },
    fr: {
        dir: 'ltr',
        langName: 'Français',
        adminPanel: 'Panneau Admin',
        navHome: 'Accueil',
        navInvest: 'Performance',
        navTeam: 'Équipe',
        navWallet: 'Portefeuille',
        navProfile: 'Profil',
        profileTitle: 'Profil et Centre de Sécurité',
        profileSub: 'Gérez vos identifiants, vérification d’identité et tickets de support.',
        emailLabel: 'Email / Téléphone :',
        referralCodeLabel: 'Code de parrainage :',
        memberSinceLabel: 'Membre depuis :',
        kycVerifiedBadge: 'KYC Vérifié',
        kycPendingBadge: 'KYC En attente',
        kycUnverifiedBadge: 'KYC Non vérifié',
        kycYieldRuleText: 'Règle du système : Les comptes non vérifiés ne reçoivent pas de rendement quotidien.',
        downloadAppBtn: "Télécharger l'application",
        installGuideTitle: "Installer l'application ADM",
        installGuideIosDesc: "Pour installer sur iPhone/iPad, touchez Partager dans Safari puis Sur l'écran d'accueil.",
        installStep1Ios: "Touchez l'icône Partager (carré avec flèche vers le haut).",
        installStep2Ios: "Sélectionnez « Sur l'écran d'accueil » puis « Ajouter ».",
        installGuideAndroidDesc: "Pour installer sur Android, ouvrez le menu du navigateur (⋮) et touchez « Installer l'application ».",
        installStep1Android: "Touchez le menu du navigateur (⋮) en haut de l'écran.",
        installStep2Android: "Touchez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
        installGuideGotIt: 'Compris',
        appAlreadyInstalled: "L'application ADM est déjà installée sur votre appareil !",
        appInstalledSuccess: 'Application ADM installée avec succès !',
        tabSecurity: 'Sécurité et Connexion',
        tabKyc: 'Vérification KYC',
        tabSupport: 'Support et Tickets',
        uploadPhoto: 'Choisir depuis la galerie',
        takePhoto: 'Prendre une photo',
        removePhoto: 'Supprimer la photo',
        avatarRemoved: 'Photo de profil supprimée avec succès.',
        changePasswordTitle: 'Modifier le mot de passe',
        currentPasswordLabel: 'Mot de passe actuel :',
        newPasswordLabel: 'Nouveau mot de passe (min. 8 car.) :',
        confirmPasswordLabel: 'Confirmer le mot de passe :',
        passwordStrengthLabel: 'Force du mot de passe :',
        strengthWeak: 'Faible',
        strengthMedium: 'Moyen',
        strengthStrong: 'Fort',
        savePasswordBtn: 'Mettre à jour le mot de passe',
        sessionsTitle: 'Sessions actives',
        sessionsSub: 'Appareils actuellement connectés à ce compte.',
        terminateAllSessionsBtn: 'Fermer les autres sessions',
        currentSessionTag: 'Cet appareil (En ligne)',
        session1Meta: 'IP : 185.192.44.12 • Francfort, Allemagne • À l\'instant',
        session2Meta: 'IP : 91.240.118.5 • Dubaï, EAU • Il y a 2 heures',
        kycTitle: 'Vérification d’identité (KYC Niveau 2)',
        kycSub: 'Fournissez vos documents pour augmenter vos limites de retrait.',
        fullNameLabel: 'Nom et prénom :',
        fullNamePlaceholder: 'Entrez votre nom complet...',
        birthDateLabel: 'Date de naissance :',
        docTypeLabel: 'Type de document :',
        passport: 'Passeport International',
        nationalId: 'Carte Nationale d’Identité',
        drivingLicense: 'Permis de conduire',
        docNumberLabel: 'Numéro du document :',
        uploadDocFront: 'Recto du document',
        uploadDocBack: 'Verso du document',
        clickToUpload: 'Cliquer pour télécharger',
        submitKycBtn: 'Soumettre pour vérification',
        supportTitle: 'Ouvrir un nouveau ticket',
        supportSub: 'Assistance 24/7 sous 2 heures ouvrables.',
        ticketSubjectLabel: 'Objet du ticket :',
        ticketSubjectPlaceholder: 'Titre du ticket...',
        ticketCategoryLabel: 'Département :',
        catFinancial: 'Finances, Dépôts et Retraits',
        catSecurity: 'Sécurité du compte',
        catKyc: 'Vérification d’identité (KYC)',
        catGeneral: 'Questions générales',
        ticketMsgLabel: 'Message détaillé :',
        ticketMsgPlaceholder: 'Décrivez votre problème en détail...',
        sendTicketBtn: 'Envoyer le ticket',
        recentTicketsTitle: 'Vos tickets récents',
        thTicketId: 'ID Ticket',
        thSubject: 'Objet',
        thDepartment: 'Département',
        thStatus: 'Statut',
        thDate: 'Date',
        thChatAction: 'Discussion',
        openChatBtn: 'Voir et répondre',
        newReplyBadge: 'Nouvelle réponse',
        autoPurgeNotice: 'Les messages de plus de 5 jours sont automatiquement purgés pour des raisons de sécurité.',
        replyPlaceholder: 'Écrivez votre réponse...',
        sendReplyBtn: 'Envoyer',
        loadingChat: 'Chargement de la conversation...',
        noMessages: 'Aucun message trouvé.',
        replySuccess: 'Réponse transmise avec succès.',
        ticketStatusAnswered: 'Répondu',
        ticketStatusClosed: 'Fermé',
        ticketStatusPending: 'En cours',
        logoutBtn: 'Se déconnecter',
        logoutConfirmTitle: 'Déconnexion du compte',
        logoutConfirmDesc: 'Êtes-vous sûr de vouloir vous déconnecter de votre compte ?',
        logoutCancelBtn: 'Annuler',
        logoutConfirmBtn: 'Confirmer',
        copiedNotice: 'Copié dans le presse-papiers !',
        passMismatch: 'Les mots de passe ne correspondent pas !',
        passSuccess: 'Mot de passe mis à jour avec succès.',
        sessionsTerminated: 'Toutes les autres sessions ont été fermées.',
        kycSuccess: 'Documents transmis. Vérification automatique en cours.',
        ticketSuccess: 'Ticket envoyé avec succès.',
        avatarSuccess: 'Photo d’avatar mise à jour.',
        officialSupportName: 'Support officiel ADM',
        errConnection: 'Erreur de connexion au serveur.',
        errDocNumRequired: 'Veuillez remplir tous les champs requis.',
        errGeneral: 'Une erreur est survenue. Veuillez réessayer.',
        errLoadChat: 'Échec du chargement des messages.'
    },
    ru: {
        dir: 'ltr',
        langName: 'Русский',
        adminPanel: 'Панель админа',
        navHome: 'Главная',
        navInvest: 'Показатели',
        navTeam: 'Команда',
        navWallet: 'Кошелек',
        navProfile: 'Профиль',
        profileTitle: 'Профиль и Центр безопасности',
        profileSub: 'Управление безопасностью, верификацией и тикетами поддержки.',
        emailLabel: 'Email / Телефон:',
        referralCodeLabel: 'Реферальный код:',
        memberSinceLabel: 'Дата регистрации:',
        kycVerifiedBadge: 'Верифицирован (KYC)',
        kycPendingBadge: 'KYC На проверке',
        kycUnverifiedBadge: 'Не верифицирован',
        kycYieldRuleText: 'Правило системы: Неверифицированные аккаунты не получают ежедневную прибыль.',
        downloadAppBtn: 'Скачать приложение',
        installGuideTitle: 'Установить приложение ADM',
        installGuideIosDesc: 'Для установки на iPhone/iPad нажмите Поделиться в Safari и выберите На экран «Домой».',
        installStep1Ios: 'Нажмите значок Поделиться (квадрат со стрелкой вверх).',
        installStep2Ios: 'Выберите «На экран Домой» и нажмите «Добавить».',
        installGuideAndroidDesc: 'Для установки на Android откройте меню браузера (⋮) и нажмите «Установить приложение».',
        installStep1Android: 'Нажмите значок меню браузера (⋮) в верхнем углу.',
        installStep2Android: 'Нажмите «Установить приложение» или «Добавить на главный экран».',
        installGuideGotIt: 'Понятно',
        appAlreadyInstalled: 'Приложение ADM уже установлено на вашем устройстве!',
        appInstalledSuccess: 'Приложение ADM успешно установлено!',
        tabSecurity: 'Безопасность',
        tabKyc: 'Верификация (KYC)',
        tabSupport: 'Поддержка и тикеты',
        uploadPhoto: 'Выбрать из галереи',
        takePhoto: 'Сделать фото камерой',
        removePhoto: 'Удалить фото профиля',
        avatarRemoved: 'Фото профиля успешно удалено.',
        changePasswordTitle: 'Смена пароля аккаунта',
        currentPasswordLabel: 'Текущий пароль:',
        newPasswordLabel: 'Новый пароль (мин. 8 симв.):',
        confirmPasswordLabel: 'Подтвердите пароль:',
        passwordStrengthLabel: 'Сложность пароля:',
        strengthWeak: 'Слабый',
        strengthMedium: 'Средний',
        strengthStrong: 'Надежный',
        savePasswordBtn: 'Обновить пароль',
        sessionsTitle: 'Активные сессии',
        sessionsSub: 'Устройства, авторизованные в аккаунте.',
        terminateAllSessionsBtn: 'Завершить другие сеансы',
        currentSessionTag: 'Это устройство (Онлайн)',
        session1Meta: 'IP: 185.192.44.12 • Франкфурт, Германия • Только что',
        session2Meta: 'IP: 91.240.118.5 • Дубай, ОАЭ • 2 часа назад',
        kycTitle: 'Верификация личности (KYC Уровень 2)',
        kycSub: 'Отправьте документы для повышения лимитов на вывод.',
        fullNameLabel: 'ФИО (Имя и Фамилия):',
        fullNamePlaceholder: 'Введите полное имя...',
        birthDateLabel: 'Дата рождения:',
        docTypeLabel: 'Тип документа:',
        passport: 'Заграничный паспорт',
        nationalId: 'ID карта / Паспорт',
        drivingLicense: 'Водительское удостоверение',
        docNumberLabel: 'Номер документа:',
        uploadDocFront: 'Лицевая сторона документа',
        uploadDocBack: 'Обратная сторона документа',
        clickToUpload: 'Нажмите для загрузки',
        submitKycBtn: 'Отправить на проверку',
        supportTitle: 'Создать новый тикет',
        supportSub: 'Круглосуточная поддержка 24/7 в течение 2 часов.',
        ticketSubjectLabel: 'Тема тикета:',
        ticketSubjectPlaceholder: 'Введите тему...',
        ticketCategoryLabel: 'Отдел:',
        catFinancial: 'Финансы, ввод и вывод',
        catSecurity: 'Безопасность аккаунта',
        catKyc: 'Верификация (KYC)',
        catGeneral: 'Общие вопросы',
        ticketMsgLabel: 'Текст обращения:',
        ticketMsgPlaceholder: 'Подробно опишите проблему...',
        sendTicketBtn: 'Отправить тикет',
        recentTicketsTitle: 'Ваши недавние обращения',
        thTicketId: 'ID Тикета',
        thSubject: 'Тема',
        thDepartment: 'Отдел',
        thStatus: 'Статус',
        thDate: 'Дата',
        thChatAction: 'Чат',
        openChatBtn: 'Просмотр и ответ',
        newReplyBadge: 'Новый ответ',
        autoPurgeNotice: 'Сообщения старше 5 дней автоматически удаляются для оптимизации.',
        replyPlaceholder: 'Напишите ваш ответ...',
        sendReplyBtn: 'Отправить',
        loadingChat: 'Загрузка переписки...',
        noMessages: 'Сообщений пока нет.',
        replySuccess: 'Ответ успешно отправлен.',
        ticketStatusAnswered: 'Отвечено',
        ticketStatusClosed: 'Закрыт',
        ticketStatusPending: 'В обработке',
        logoutBtn: 'Выйти из аккаунта',
        logoutConfirmTitle: 'Выход из аккаунта',
        logoutConfirmDesc: 'Вы уверены, что хотите выйти из своего аккаунта?',
        logoutCancelBtn: 'Отмена',
        logoutConfirmBtn: 'Подтвердить',
        copiedNotice: 'Скопировано в буфер обмена!',
        passMismatch: 'Пароли не совпадают!',
        passSuccess: 'Пароль успешно обновлен.',
        sessionsTerminated: 'Все остальные сеансы завершены.',
        kycSuccess: 'Документы отправлены. Выполняется автоматическая проверка.',
        ticketSuccess: 'Тикет успешно создан.',
        avatarSuccess: 'Аватар успешно обновлен.',
        officialSupportName: 'Официальная поддержка ADM',
        errConnection: 'Ошибка подключения к серверу.',
        errDocNumRequired: 'Пожалуйста, заполните все поля.',
        errGeneral: 'Произошла ошибка. Пожалуйста, попробуйте еще раз.',
        errLoadChat: 'Не удалось загрузить сообщения.'
    },
    ar: {
        dir: 'rtl',
        langName: 'العربية',
        adminPanel: 'لوحة الإدارة',
        navHome: 'الرئيسية',
        navInvest: 'المؤشرات',
        navTeam: 'الفريق',
        navWallet: 'المحفظة',
        navProfile: 'الملف',
        profileTitle: 'الملف الشخصي ومركز الأمان',
        profileSub: 'إدارة أمان الحساب، التحقق من الهوية وتذاكر الدعم.',
        emailLabel: 'البريد / الهاتف:',
        referralCodeLabel: 'رمز الإحالة:',
        memberSinceLabel: 'تاريخ الانضمام:',
        kycVerifiedBadge: 'تم التحقق من الهوية',
        kycPendingBadge: 'قيد مراجعة الهوية',
        kycUnverifiedBadge: 'غير موثق',
        kycYieldRuleText: 'قانون المنصة: الحسابات غير الموثقة لا تحصل على الأرباح اليومية.',
        downloadAppBtn: 'تحميل التطبيق',
        installGuideTitle: 'تثبيت تطبيق ADM',
        installGuideIosDesc: 'للتثبيت على iPhone/iPad، اضغط على زر المشاركة في Safari واختر إضافة إلى الشاشة الرئيسية.',
        installStep1Ios: 'اضغط على أيقونة المشاركة (مربع بسهم للأعلى).',
        installStep2Ios: 'اختر «إضافة إلى الشاشة الرئيسية» ثم اضغط «إضافة».',
        installGuideAndroidDesc: 'للتثبيت على أندرويد، افتح قائمة المتصفح (⋮) واختر «تثبيت التطبيق».',
        installStep1Android: 'اضغط على قائمة المتصفح (⋮) في الزاوية العلوية.',
        installStep2Android: 'اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».',
        installGuideGotIt: 'حسناً',
        appAlreadyInstalled: 'تطبيق ADM مثبت بالفعل على جهازك!',
        appInstalledSuccess: 'تم تثبيت تطبيق ADM بنجاح!',
        tabSecurity: 'مركز الأمان والدخول',
        tabKyc: 'التحقق من الهوية (KYC)',
        tabSupport: 'الدعم والتذاكر',
        uploadPhoto: 'اختيار من المعرض',
        takePhoto: 'التقاط صورة بالكاميرا',
        removePhoto: 'حذف الصورة الشخصية',
        avatarRemoved: 'تم حذف الصورة الشخصية بنجاح.',
        changePasswordTitle: 'تغيير كلمة مرور الحساب',
        currentPasswordLabel: 'كلمة المرور الحالية:',
        newPasswordLabel: 'كلمة المرور الجديدة (8 أحرف على الأقل):',
        confirmPasswordLabel: 'تأكيد كلمة المرور:',
        passwordStrengthLabel: 'قوة كلمة المرور:',
        strengthWeak: 'ضعيفة',
        strengthMedium: 'متوسطة',
        strengthStrong: 'قوية',
        savePasswordBtn: 'تحديث كلمة المرور',
        sessionsTitle: 'الجلسات والأجهزة النشطة',
        sessionsSub: 'الأجهزة المصرح لها بالوصول لهذا الحساب.',
        terminateAllSessionsBtn: 'تسجيل الخروج من بقية الأجهزة',
        currentSessionTag: 'هذا الجهاز (متصل)',
        session1Meta: 'IP: 185.192.44.12 • فرانكفورت، ألمانيا • الآن',
        session2Meta: 'IP: 91.240.118.5 • دبي، الإمارات • منذ ساعتين',
        kycTitle: 'التحقق من الهوية (KYC المستوى 2)',
        kycSub: 'ارفع مستنداتك لرفع الحد اليومي للسحوبات.',
        fullNameLabel: 'الاسم واللقب:',
        fullNamePlaceholder: 'أدخل الاسم الكامل...',
        birthDateLabel: 'تاريخ الميلاد:',
        docTypeLabel: 'نوع الوثيقة:',
        passport: 'جواز سفر دولي',
        nationalId: 'بطاقة الهوية الوطنية',
        drivingLicense: 'رخصة القيادة',
        docNumberLabel: 'رقم الوثيقة:',
        uploadDocFront: 'الوجه الأمامي للوثيقة',
        uploadDocBack: 'الوجه الخلفي للوثيقة',
        clickToUpload: 'انقر لاختيار الصورة',
        submitKycBtn: 'إرسال المستندات للمراجعة',
        supportTitle: 'فتح تذكرة دعم فني جديدة',
        supportSub: 'دعم فني ومالي 24/7 في غضون ساعتي عمل.',
        ticketSubjectLabel: 'موضوع التذكرة:',
        ticketSubjectPlaceholder: 'أدخل عنوان التذكرة...',
        ticketCategoryLabel: 'القسم المختص:',
        catFinancial: 'المالية، الإيداع والسحب',
        catSecurity: 'أمان الحساب',
        catKyc: 'التحقق من الهوية (KYC)',
        catGeneral: 'استفسارات عامة',
        ticketMsgLabel: 'نص الرسالة:',
        ticketMsgPlaceholder: 'اكتب تفاصيل طلبك بالتفصيل...',
        sendTicketBtn: 'إرسال التذكرة',
        recentTicketsTitle: 'تذاكر الدعم الأخيرة',
        thTicketId: 'رقم التذكرة',
        thSubject: 'الموضوع',
        thDepartment: 'القسم',
        thStatus: 'الحالة',
        thDate: 'التاريخ',
        thChatAction: 'المحادثة',
        openChatBtn: 'عرض والرد',
        newReplyBadge: 'رد جديد',
        autoPurgeNotice: 'تُحذف الرسائل الأقدم من 5 أيام تلقائيًا لتحسين الأمان والنظام.',
        replyPlaceholder: 'اكتب ردك هنا...',
        sendReplyBtn: 'إرسال',
        loadingChat: 'جارٍ تحميل المحادثة...',
        noMessages: 'لا توجد رسائل.',
        replySuccess: 'تم إرسال الرد بنجاح.',
        ticketStatusAnswered: 'تم الرد',
        ticketStatusClosed: 'مغلقة',
        ticketStatusPending: 'قيد المراجعة',
        logoutBtn: 'تسجيل الخروج من الحساب',
        logoutConfirmTitle: 'تسجيل الخروج من الحساب',
        logoutConfirmDesc: 'هل أنت متأكد أنك تريد تسجيل الخروج من حسابك؟',
        logoutCancelBtn: 'إلغاء',
        logoutConfirmBtn: 'تأكيد الخروج',
        copiedNotice: 'تم النسخ بنجاح!',
        passMismatch: 'كلمتا المرور غير متطابقتين!',
        passSuccess: 'تم تغيير كلمة المرور بنجاح.',
        sessionsTerminated: 'تم إنهاء جميع الجلسات الأخرى.',
        kycSuccess: 'تم إرسال المستندات بنجاح. التحقق قيد المعالجة.',
        ticketSuccess: 'تم إرسال التذكرة بنجاح.',
        avatarSuccess: 'تم تحديث الصورة الشخصية.',
        officialSupportName: 'فريق دعم ADM الرسمي',
        errConnection: 'خطأ في الاتصال بالخادم.',
        errDocNumRequired: 'يرجى ملء جميع الحقول المطلوبة.',
        errGeneral: 'حدث خطأ. يرجى المحاولة مرة أخرى.',
        errLoadChat: 'فشل تحميل الرسائل.'
    },
    fa: {
        dir: 'rtl',
        langName: 'فارسی',
        adminPanel: 'پنل مدیریت',
        navHome: 'داشبورد',
        navInvest: 'شاخص‌ها',
        navTeam: 'تیم و شبکه',
        navWallet: 'کیف‌پول',
        navProfile: 'پروفایل',
        profileTitle: 'پروفایل و تنظیمات امنیتی',
        profileSub: 'مدیریت حساب کاربری، امنیت ورود، احراز هویت و پشتیبانی تیکت‌ها',
        emailLabel: 'ایمیل / شماره:',
        referralCodeLabel: 'کد معرف اختصاصی:',
        memberSinceLabel: 'عضویت از:',
        kycVerifiedBadge: 'احراز هویت شده',
        kycPendingBadge: 'در حال بررسی هویت',
        kycUnverifiedBadge: 'احراز هویت نشده',
        kycYieldRuleText: 'قانون سیستم: حساب‌هایی که احراز هویت نشده باشند سود روزانه دریافت نمی‌کنند.',
        downloadAppBtn: 'دانلود اپلیکیشن',
        installGuideTitle: 'نصب اپلیکیشن ADM',
        installGuideIosDesc: 'برای نصب روی آیفون، دکمه Share (اشتراک‌گذاری) را در پایین مرورگر Safari بزنید و گزینه Add to Home Screen را انتخاب کنید.',
        installStep1Ios: 'روی آیکون Share (مربع و فلش رو به بالا) کلیک کنید.',
        installStep2Ios: 'گزینه Add to Home Screen را بزنید و Add را تایید کنید.',
        installGuideAndroidDesc: 'برای نصب روی اندروید، منوی سه‌نقطه مرورگر (⋮) را باز کنید و گزینه Install app (نصب برنامه) را بزنید.',
        installStep1Android: 'روی علامت سه‌نقطه بالای مرورگر کروم (⋮) کلیک کنید.',
        installStep2Android: 'گزینه Install app (نصب برنامه) را انتخاب و تایید کنید.',
        installGuideGotIt: 'متوجه شدم',
        appAlreadyInstalled: 'اپلیکیشن ADM هم‌اکنون روی دستگاه شما نصب است!',
        appInstalledSuccess: 'اپلیکیشن ADM با موفقیت نصب شد!',
        tabSecurity: 'مرکز امنیت و ورود',
        tabKyc: 'مدیریت احراز هویت',
        tabSupport: 'پشتیبانی و تیکت‌ها',
        uploadPhoto: 'انتخاب از گالری',
        takePhoto: 'گرفتن عکس با دوربین',
        removePhoto: 'حذف عکس پروفایل',
        avatarRemoved: 'عکس پروفایل با موفقیت حذف شد.',
        changePasswordTitle: 'تغییر رمز عبور حساب کاربری',
        currentPasswordLabel: 'رمز عبور فعلی:',
        newPasswordLabel: 'رمز عبور جدید (حداقل ۸ کاراکتر):',
        confirmPasswordLabel: 'تکرار رمز عبور جدید:',
        passwordStrengthLabel: 'قدرت رمز عبور:',
        strengthWeak: 'ضعیف',
        strengthMedium: 'متوسط',
        strengthStrong: 'قوی',
        savePasswordBtn: 'به‌روزرسانی رمز عبور',
        sessionsTitle: 'نشست‌های فعال و دستگاه‌های متصل',
        sessionsSub: 'دستگاه‌هایی که در حال حاضر به این حساب دسترسی دارند',
        terminateAllSessionsBtn: 'خروج از سایر دستگاه‌ها',
        currentSessionTag: 'همین دستگاه (آنلاین)',
        session1Meta: 'IP: 185.192.44.12 • فرانکفورت، آلمان • هم‌اکنون',
        session2Meta: 'IP: 91.240.118.5 • دبی، امارات • ۲ ساعت پیش',
        kycTitle: 'ارسال و اعتبارسنجی مدارک شناسایی (KYC Level 2)',
        kycSub: 'جهت افزایش سقف برداشت روزانه و تضمین امنیت حساب',
        fullNameLabel: 'نام و نام خانوادگی:',
        fullNamePlaceholder: 'نام و نام خانوادگی کامل...',
        birthDateLabel: 'تاریخ تولد:',
        docTypeLabel: 'نوع مدرک شناسایی:',
        passport: 'گذرنامه بین‌المللی (Passport)',
        nationalId: 'کارت ملی هوشمند',
        drivingLicense: 'گواهینامه رانندگی',
        docNumberLabel: 'شماره مدرک شناسایی:',
        uploadDocFront: 'تصویر روی مدرک شناسایی',
        uploadDocBack: 'تصویر پشت مدرک شناسایی',
        clickToUpload: 'برای انتخاب تصویر کلیک کنید',
        submitKycBtn: 'ثبت و ارسال مدارک جهت بررسی',
        supportTitle: 'ارسال تیکت جدید به واحد پشتیبانی',
        supportSub: 'پاسخ‌گویی تیم پشتیبانی ۲۴/۷ و در کمتر از ۲ ساعت کاری',
        ticketSubjectLabel: 'موضوع تیکت:',
        ticketSubjectPlaceholder: 'عنوان مشکل یا سوال...',
        ticketCategoryLabel: 'دپارتمان مربوطه:',
        catFinancial: 'مسائل مالی، واریز و برداشت',
        catSecurity: 'امنیت حساب و تنظیمات',
        catKyc: 'احراز هویت (KYC)',
        catGeneral: 'سوالات عمومی و شبکه رفرال',
        ticketMsgLabel: 'شرح پیام شما:',
        ticketMsgPlaceholder: 'توضیحات کامل درخواست خود را بنویسید...',
        sendTicketBtn: 'ارسال تیکت',
        recentTicketsTitle: 'تیکت‌های اخیر شما',
        thTicketId: 'شناسه تیکت',
        thSubject: 'موضوع',
        thDepartment: 'دپارتمان',
        thStatus: 'وضعیت',
        thDate: 'تاریخ',
        thChatAction: 'گفت‌وگو',
        openChatBtn: 'مشاهده و پاسخ',
        newReplyBadge: 'پاسخ جدید',
        autoPurgeNotice: 'پیام‌های قدیمی‌تر از ۵ روز به صورت خودکار جهت بهینه‌سازی و امنیت پاک‌سازی می‌شوند.',
        replyPlaceholder: 'پاسخ خود را بنویسید...',
        sendReplyBtn: 'ارسال',
        loadingChat: 'در حال بارگذاری پیام‌ها...',
        noMessages: 'پیامی در این تیکت یافت نشد.',
        replySuccess: 'پاسخ شما با موفقیت ثبت شد.',
        ticketStatusAnswered: 'پاسخ داده شده',
        ticketStatusClosed: 'بسته شده',
        ticketStatusPending: 'در حال بررسی',
        logoutBtn: 'خروج از حساب کاربری (Log Out)',
        logoutConfirmTitle: 'خروج از حساب کاربری',
        logoutConfirmDesc: 'آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟',
        logoutCancelBtn: 'لغو',
        logoutConfirmBtn: 'تایید و خروج',
        copiedNotice: 'در حافظه کپی شد!',
        passMismatch: 'رمز عبور جدید با تکرار آن یکسان نیست!',
        passSuccess: 'کلمه عبور شما با موفقیت تغییر یافت.',
        sessionsTerminated: 'تمامی نشست‌های متصل دیگر با موفقیت مسدود شدند.',
        kycSuccess: 'مدارک ارسال شد و فرآیند بررسی خودکار آغاز گردید.',
        ticketSuccess: 'تیکت شما با موفقیت ثبت شد.',
        avatarSuccess: 'تصویر آواتار به‌روز شد.',
        officialSupportName: 'تیم پشتیبانی رسمی ADM',
        errConnection: 'خطا در برقراری ارتباط با سرور.',
        errDocNumRequired: 'لطفاً تمامی فیلدهای هویتی را تکمیل نمایید.',
        errGeneral: 'خطایی رخ داده است. لطفاً مجدداً تلاش کنید.',
        errLoadChat: 'خطا در دریافت پیام‌های گفت‌وگو.'
    }
};

const STORAGE_LANG_KEY = 'platform_lang';
let currentLanguage = localStorage.getItem(STORAGE_LANG_KEY) || 'en';
if (!profileI18n[currentLanguage]) currentLanguage = 'en';

function sanitizeContactText(val) {
    if (!val) return '---';
    const s = String(val).trim();
    if (s.endsWith('@adm.local')) return s.slice(0, -10) || '---';
    return s;
}

const savedSession = JSON.parse(sessionStorage.getItem('current_user') || '{}');
let currentUser = {
    userId: savedSession.userId || savedSession.id || localStorage.getItem('user_id') || '',
    username: savedSession.username || localStorage.getItem('user_name') || 'Investor',
    email: sanitizeContactText(savedSession.email || localStorage.getItem('user_email') || '---'),
    avatarUrl: '',
    referralCode: savedSession.referral_code || savedSession.referralCode || localStorage.getItem('user_ref_code') || '---',
    role: savedSession.role || localStorage.getItem('user_role') || 'user',
    createdAt: localStorage.getItem('user_created_at') || '---',
    kycStatus: savedSession.kyc_status || 'unverified',
    tickets: []
};

let selectedDocType = 'passport';
let selectedTicketCategory = 'financial';
let frontImageBase64 = '';
let backImageBase64 = '';

// المان‌های DOM
const toastNotification = document.getElementById('toastNotification');
const langDropdown = document.getElementById('langDropdown');
const langTriggerBtn = document.getElementById('langTriggerBtn');
const currentLangLabel = document.getElementById('currentLangLabel');
const langMenu = document.getElementById('langMenu');
const adminPanelBtn = document.getElementById('adminPanelBtn');

const tabButtons = document.querySelectorAll('.p-tab-btn');
const tabContents = document.querySelectorAll('.profile-tab-content');
const supportTabNotifBadge = document.getElementById('supportTabNotifBadge');

const displayUsername = document.getElementById('displayUsername');
const displayEmail = document.getElementById('displayEmail');
const displayReferralCode = document.getElementById('displayReferralCode');
const displayCreatedAt = document.getElementById('displayCreatedAt');
const displayKycBadge = document.getElementById('displayKycBadge');
const avatarInitials = document.getElementById('avatarInitials');
const avatarImage = document.getElementById('avatarImage');
const avatarMenuTriggerBtn = document.getElementById('avatarMenuTriggerBtn');
const avatarActionMenu = document.getElementById('avatarActionMenu');
const btnUploadGallery = document.getElementById('btnUploadGallery');
const btnCaptureCamera = document.getElementById('btnCaptureCamera');
const btnRemoveAvatar = document.getElementById('btnRemoveAvatar');
const avatarUploadInput = document.getElementById('avatarUploadInput');
const avatarCameraInput = document.getElementById('avatarCameraInput');

const docTypeDropdown = document.getElementById('docTypeDropdown');
const docTypeTriggerBtn = document.getElementById('docTypeTriggerBtn');
const selectedDocTypeLabel = document.getElementById('selectedDocTypeLabel');
const docTypeMenu = document.getElementById('docTypeMenu');

const ticketCatDropdown = document.getElementById('ticketCatDropdown');
const ticketCatTriggerBtn = document.getElementById('ticketCatTriggerBtn');
const selectedTicketCatLabel = document.getElementById('selectedTicketCatLabel');
const ticketCatMenu = document.getElementById('ticketCatMenu');

const changePasswordForm = document.getElementById('changePasswordForm');
const currentPassInput = document.getElementById('currentPassInput');
const newPassInput = document.getElementById('newPassInput');
const confirmPassInput = document.getElementById('confirmPassInput');
const passStrengthBar = document.getElementById('passStrengthBar');
const passStrengthLabel = document.getElementById('passStrengthLabel');

const terminateSessionsBtn = document.getElementById('terminateSessionsBtn');
const sessionsListWrap = document.getElementById('sessionsListWrap');

const kycSubmitForm = document.getElementById('kycSubmitForm');
const kycFullNameInput = document.getElementById('kycFullNameInput');
const kycBirthDateInput = document.getElementById('kycBirthDateInput');
const kycDocNumberInput = document.getElementById('kycDocNumberInput');
const fileDocFront = document.getElementById('fileDocFront');
const fileDocBack = document.getElementById('fileDocBack');
const previewDocFront = document.getElementById('previewDocFront');
const previewDocBack = document.getElementById('previewDocBack');
const labelDocFront = document.getElementById('labelDocFront');
const labelDocBack = document.getElementById('labelDocBack');
const removeDocFrontBtn = document.getElementById('removeDocFrontBtn');
const removeDocBackBtn = document.getElementById('removeDocBackBtn');

const newTicketForm = document.getElementById('newTicketForm');
const ticketSubjectInput = document.getElementById('ticketSubjectInput');
const ticketMessageInput = document.getElementById('ticketMessageInput');
const ticketsTbody = document.getElementById('ticketsTbody');

const directLogoutBtn = document.getElementById('directLogoutBtn');
const logoutConfirmModal = document.getElementById('logoutConfirmModal');
const cancelLogoutBtn = document.getElementById('cancelLogoutBtn');
const confirmLogoutBtn = document.getElementById('confirmLogoutBtn');

// المان‌های نصب اپلیکیشن (PWA)
const btnInstallApp = document.getElementById('btnInstallApp');
const appInstallGuideModal = document.getElementById('appInstallGuideModal');
const appInstallGuideDesc = document.getElementById('appInstallGuideDesc');
const appGuideStep1 = document.getElementById('appGuideStep1');
const appGuideStep2 = document.getElementById('appGuideStep2');
const closeAppGuideBtn = document.getElementById('closeAppGuideBtn');

// المان‌های گفت‌وگوی چت تیکت
const ticketChatModal = document.getElementById('ticketChatModal');
const closeChatModalBtn = document.getElementById('closeChatModalBtn');
const chatModalTicketCode = document.getElementById('chatModalTicketCode');
const chatModalTicketStatus = document.getElementById('chatModalTicketStatus');
const chatModalTicketSubject = document.getElementById('chatModalTicketSubject');
const chatModalTicketDept = document.getElementById('chatModalTicketDept');
const chatMessagesContainer = document.getElementById('chatMessagesContainer');
const chatReplyForm = document.getElementById('chatReplyForm');
const activeChatTicketId = document.getElementById('activeChatTicketId');
const chatReplyMessageInput = document.getElementById('chatReplyMessageInput');
const btnSendChatReply = document.getElementById('btnSendChatReply');

function showToast(message, isError = false) {
    if (!toastNotification) return;
    toastNotification.textContent = message;
    toastNotification.className = isError ? 'toast-alert error show' : 'toast-alert show';
    setTimeout(() => {
        toastNotification.className = 'toast-alert';
    }, 3600);
}
window.showToast = showToast;

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function closeProfileTab(tabName) {
    const btn = document.querySelector(`.p-tab-btn[data-tab="${tabName}"]`);
    const content = document.getElementById(`tab-${tabName}`);
    if (btn) btn.classList.remove('active');
    if (content) content.classList.remove('active');
}

function clearDocFrontImage() {
    frontImageBase64 = '';
    if (fileDocFront) fileDocFront.value = '';
    if (previewDocFront) {
        previewDocFront.src = '';
        previewDocFront.classList.add('hidden');
    }
    if (labelDocFront) labelDocFront.classList.remove('hidden');
    if (removeDocFrontBtn) removeDocFrontBtn.classList.add('hidden');
}

function clearDocBackImage() {
    backImageBase64 = '';
    if (fileDocBack) fileDocBack.value = '';
    if (previewDocBack) {
        previewDocBack.src = '';
        previewDocBack.classList.add('hidden');
    }
    if (labelDocBack) labelDocBack.classList.remove('hidden');
    if (removeDocBackBtn) removeDocBackBtn.classList.add('hidden');
}

/**
 * دریافت اطلاعات زنده پروفایل از دیتابیس
 */
async function fetchProfileData() {
    let sessionUser = {};
    try {
        sessionUser = JSON.parse(sessionStorage.getItem('current_user') || localStorage.getItem('current_user') || '{}');
    } catch (e) {
        sessionUser = {};
    }
    const currentUserId = sessionUser.userId || sessionUser.id || localStorage.getItem('user_id') || '';
    const baseApi = resolveApiUrl('/api/profile/overview');
    const queryUrl = currentUserId ? `${baseApi}?user_id=${encodeURIComponent(currentUserId)}` : baseApi;

    try {
        const res = await fetch(queryUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': String(currentUserId)
            },
            credentials: 'include'
        });

        if (res.ok) {
            const json = await res.json();
            if (json.status === 'success' && json.data) {
                const d = json.data;
                currentUser.userId = d.userId || currentUserId;
                currentUser.username = d.username || 'Investor';
                currentUser.email = sanitizeContactText(d.email || d.phone || '---');
                currentUser.avatarUrl = d.avatarUrl || '';
                currentUser.referralCode = d.referralCode || d.referral_code || '---';
                currentUser.role = d.role || 'user';
                currentUser.createdAt = (d.createdAt && d.createdAt !== 'None' && d.createdAt !== 'null') ? d.createdAt : (currentUser.createdAt !== '---' ? currentUser.createdAt : '2026-09-26');
                currentUser.kycStatus = d.kycStatus || 'unverified';
                currentUser.tickets = d.tickets || [];

                localStorage.removeItem('user_avatar');
                if (currentUser.userId) {
                    if (currentUser.avatarUrl) {
                        localStorage.setItem(`user_avatar_${currentUser.userId}`, currentUser.avatarUrl);
                    } else {
                        localStorage.removeItem(`user_avatar_${currentUser.userId}`);
                    }
                }
                localStorage.setItem('user_role', currentUser.role);
                localStorage.setItem('user_name', currentUser.username);
                localStorage.setItem('user_ref_code', currentUser.referralCode);
                localStorage.setItem('user_created_at', currentUser.createdAt);
                if (currentUser.email && currentUser.email !== '---') {
                    localStorage.setItem('user_email', currentUser.email);
                }

                renderProfileInfo();
            }
        } else {
            renderProfileInfo();
        }
    } catch (e) {
        console.warn('fetchProfileData notice:', e);
        renderProfileInfo();
    }
}

/**
 * نمایش مشخصات کاربر در کارت بالای صفحه
 */
function renderProfileInfo() {
    const dict = profileI18n[currentLanguage] || profileI18n.en;

    if (displayUsername) displayUsername.textContent = currentUser.username || localStorage.getItem('user_name') || 'Investor';
    if (displayEmail) displayEmail.textContent = sanitizeContactText(currentUser.email || localStorage.getItem('user_email') || '---');
    if (displayReferralCode) displayReferralCode.textContent = currentUser.referralCode || localStorage.getItem('user_ref_code') || '---';
    if (displayCreatedAt) displayCreatedAt.textContent = currentUser.createdAt || localStorage.getItem('user_created_at') || '---';

    localStorage.removeItem('user_avatar');
    const avatarKey = currentUser.userId ? `user_avatar_${currentUser.userId}` : '';
    const savedAvatar = currentUser.avatarUrl || (avatarKey ? localStorage.getItem(avatarKey) : '');
    if (savedAvatar && avatarImage) {
        avatarImage.src = savedAvatar;
        avatarImage.classList.remove('hidden');
        if (avatarInitials) avatarInitials.classList.add('hidden');
    } else if (avatarInitials) {
        const uname = currentUser.username || localStorage.getItem('user_name') || 'ADM';
        avatarInitials.textContent = uname.substring(0, 2).toUpperCase();
        avatarInitials.classList.remove('hidden');
        if (avatarImage) {
            avatarImage.src = '';
            avatarImage.classList.add('hidden');
        }
    }

    if (adminPanelBtn) {
        const role = currentUser.role || localStorage.getItem('user_role');
        if (role === 'admin') {
            adminPanelBtn.classList.remove('hidden');
            adminPanelBtn.onclick = () => window.location.href = 'admin.html';
        } else {
            adminPanelBtn.classList.add('hidden');
        }
    }

    if (displayKycBadge) {
        displayKycBadge.className = 'kyc-badge';
        if (currentUser.kycStatus === 'verified') {
            displayKycBadge.classList.add('verified');
            displayKycBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg> <span>${dict.kycVerifiedBadge}</span>`;
        } else if (currentUser.kycStatus === 'pending') {
            displayKycBadge.classList.add('pending');
            displayKycBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> <span>${dict.kycPendingBadge}</span>`;
        } else {
            displayKycBadge.classList.add('unverified');
            displayKycBadge.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> <span>${dict.kycUnverifiedBadge}</span>`;
        }
    }

    renderTicketsTable();
}

function getReadTicketReplies() {
    try {
        return JSON.parse(localStorage.getItem('adm_read_tickets') || '[]');
    } catch (e) {
        return [];
    }
}

function getTicketReadKey(tk) {
    if (!tk) return '';
    return tk.updatedAt ? `${tk.id}__${tk.updatedAt}` : String(tk.id || '');
}

function markTicketReplyAsRead(readKey) {
    if (!readKey) return;
    try {
        const readList = getReadTicketReplies();
        if (!readList.includes(readKey)) {
            readList.push(readKey);
            localStorage.setItem('adm_read_tickets', JSON.stringify(readList));
        }
    } catch (e) {}
}

function resetTicketReplyReadState(ticketCode) {
    if (!ticketCode) return;
    try {
        let readList = getReadTicketReplies();
        readList = readList.filter(c => c !== ticketCode && !String(c).startsWith(`${ticketCode}__`));
        localStorage.setItem('adm_read_tickets', JSON.stringify(readList));
    } catch (e) {}
}

function isTicketReplyUnread(tk) {
    if (!tk || tk.status !== 'answered') return false;
    const readList = getReadTicketReplies();
    const key = getTicketReadKey(tk);
    return !readList.includes(key);
}

function renderTicketsTable() {
    const dict = profileI18n[currentLanguage] || profileI18n.en;
    let unreadCount = 0;

    if (currentUser.tickets && currentUser.tickets.length > 0) {
        currentUser.tickets.forEach(tk => {
            if (isTicketReplyUnread(tk)) unreadCount++;
        });
    }

    if (supportTabNotifBadge) {
        if (unreadCount > 0) {
            supportTabNotifBadge.textContent = unreadCount;
            supportTabNotifBadge.classList.remove('hidden');
        } else {
            supportTabNotifBadge.textContent = '0';
            supportTabNotifBadge.classList.add('hidden');
        }
    }

    if (!ticketsTbody) return;
    ticketsTbody.innerHTML = '';

    if (!currentUser.tickets || currentUser.tickets.length === 0) {
        ticketsTbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding:24px; color:var(--text-secondary);">---</td></tr>`;
        return;
    }

    currentUser.tickets.forEach(tk => {
        const tr = document.createElement('tr');
        let statusClass = 'pending';
        let statusLabel = dict.ticketStatusPending;

        const isAnswered = (tk.status === 'answered');
        const isUnread = isTicketReplyUnread(tk);

        if (isAnswered) {
            statusClass = 'completed';
            statusLabel = dict.ticketStatusAnswered;
        } else if (tk.status === 'closed') {
            statusClass = 'closed';
            statusLabel = dict.ticketStatusClosed;
        }

        const safeCode = escapeHtml(tk.id);
        const safeSubject = escapeHtml(tk.subject);
        const safeDept = escapeHtml(tk.department);
        const safeStatus = escapeHtml(tk.status);
        const safeReadKey = escapeHtml(getTicketReadKey(tk));

        const replyBadgeHtml = isUnread
            ? `<span class="adm-reply-badge">● ${dict.newReplyBadge || 'پاسخ جدید'}</span>`
            : '';

        tr.innerHTML = `
            <td><strong>${safeCode}</strong></td>
            <td>${safeSubject}</td>
            <td>${safeDept}</td>
            <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
            <td>${tk.date}</td>
            <td>
                <button type="button" class="btn-open-chat ${isUnread ? 'has-admin-reply' : ''}" onclick="openTicketChat('${safeCode}', '${safeSubject}', '${safeDept}', '${safeStatus}', '${safeReadKey}')">
                    ${replyBadgeHtml}
                    <span>${dict.openChatBtn}</span>
                </button>
            </td>
        `;
        ticketsTbody.appendChild(tr);
    });
}

window.openTicketChat = async function (ticketCode, subject, department, status, readKey) {
    if (!ticketChatModal) return;
    const dict = profileI18n[currentLanguage] || profileI18n.en;

    markTicketReplyAsRead(readKey || ticketCode);
    renderTicketsTable();

    if (chatModalTicketCode) chatModalTicketCode.textContent = ticketCode;
    if (chatModalTicketSubject) chatModalTicketSubject.textContent = subject;
    if (chatModalTicketDept) chatModalTicketDept.textContent = department;
    if (activeChatTicketId) activeChatTicketId.value = ticketCode;

    if (chatModalTicketStatus) {
        chatModalTicketStatus.className = `chat-status-pill ${status}`;
        let stLabel = dict.ticketStatusPending;
        if (status === 'answered') stLabel = dict.ticketStatusAnswered;
        else if (status === 'closed') stLabel = dict.ticketStatusClosed;
        chatModalTicketStatus.textContent = stLabel;
    }

    ticketChatModal.classList.remove('hidden');
    await loadTicketMessages(ticketCode);
};

async function loadTicketMessages(ticketCode) {
    const dict = profileI18n[currentLanguage] || profileI18n.en;
    if (!chatMessagesContainer) return;
    chatMessagesContainer.innerHTML = `<div style="text-align:center; padding:30px 10px; color:#848E9C; font-size:12.5px;">${dict.loadingChat}</div>`;

    const chatApi = resolveApiUrl('/api/profile/ticket_messages');

    try {
        const res = await fetch(chatApi, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
                userId: currentUser.userId,
                ticketCode: ticketCode
            })
        });

        if (res.ok) {
            const data = await res.json();
            if (data.status === 'success' && data.messages && data.messages.length > 0) {
                chatMessagesContainer.innerHTML = '';
                data.messages.forEach(msg => {
                    const isUser = (msg.sender_role === 'user' || msg.is_admin === 0 || msg.is_admin === false);
                    const bubble = document.createElement('div');
                    bubble.className = `chat-bubble ${isUser ? 'user-msg' : 'admin-msg'}`;

                    const senderTitle = isUser
                        ? (currentUser.username || 'You')
                        : dict.officialSupportName;

                    bubble.innerHTML = `
                        <div class="bubble-text">${escapeHtml(msg.message)}</div>
                        <div class="bubble-meta-row">
                            <span class="chat-sender-badge">${senderTitle}</span>
                            <span>${msg.date || ''}</span>
                        </div>
                    `;
                    chatMessagesContainer.appendChild(bubble);
                });
                chatMessagesContainer.scrollTop = chatMessagesContainer.scrollHeight;
            } else {
                chatMessagesContainer.innerHTML = `<div style="text-align:center; padding:30px 10px; color:#848E9C; font-size:12.5px;">${dict.noMessages}</div>`;
            }
        } else {
            chatMessagesContainer.innerHTML = `<div style="text-align:center; padding:30px 10px; color:#F6465D; font-size:12.5px;">${dict.errLoadChat}</div>`;
        }
    } catch (e) {
        chatMessagesContainer.innerHTML = `<div style="text-align:center; padding:30px 10px; color:#F6465D; font-size:12.5px;">${dict.errConnection}</div>`;
    }
}

if (closeChatModalBtn) {
    closeChatModalBtn.addEventListener('click', () => {
        if (ticketChatModal) ticketChatModal.classList.add('hidden');
    });
}

if (ticketChatModal) {
    ticketChatModal.addEventListener('click', (e) => {
        if (e.target === ticketChatModal) {
            ticketChatModal.classList.add('hidden');
        }
    });
}

if (chatReplyForm) {
    chatReplyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const dict = profileI18n[currentLanguage] || profileI18n.en;
        const ticketCode = activeChatTicketId ? activeChatTicketId.value.trim() : '';
        const msgText = chatReplyMessageInput ? chatReplyMessageInput.value.trim() : '';

        if (!ticketCode || !msgText) return;

        const replyApi = resolveApiUrl('/api/profile/reply_ticket');

        try {
            if (btnSendChatReply) btnSendChatReply.disabled = true;

            const res = await fetch(replyApi, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    userId: currentUser.userId,
                    ticketCode: ticketCode,
                    message: msgText
                })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                if (chatReplyMessageInput) chatReplyMessageInput.value = '';
                resetTicketReplyReadState(ticketCode);
                showToast(dict.replySuccess, false);
                await loadTicketMessages(ticketCode);
                await fetchProfileData();
            } else {
                showToast(data.message || dict.errGeneral, true);
            }
        } catch (err) {
            showToast(dict.errConnection, true);
        } finally {
            if (btnSendChatReply) btnSendChatReply.disabled = false;
        }
    });
}

function updateDropdownLabels() {
    const dict = profileI18n[currentLanguage] || profileI18n.en;
    const docMap = {
        'passport': 'passport',
        'national_id': 'nationalId',
        'driving_license': 'drivingLicense'
    };
    const catMap = {
        'financial': 'catFinancial',
        'security': 'catSecurity',
        'kyc': 'catKyc',
        'general': 'catGeneral'
    };

    if (selectedDocTypeLabel && dict[docMap[selectedDocType]]) {
        selectedDocTypeLabel.textContent = dict[docMap[selectedDocType]];
    }
    if (selectedTicketCatLabel && dict[catMap[selectedTicketCategory]]) {
        selectedTicketCatLabel.textContent = dict[catMap[selectedTicketCategory]];
    }
}

function setLanguage(lang) {
    if (!profileI18n[lang]) lang = 'en';
    currentLanguage = lang;
    localStorage.setItem(STORAGE_LANG_KEY, lang);
    const dict = profileI18n[lang];

    const isRtl = (lang === 'fa' || lang === 'ar');
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    if (currentLangLabel) currentLangLabel.textContent = dict.langName;

    if (langMenu) {
        langMenu.querySelectorAll('.lang-item').forEach(i => {
            i.classList.toggle('active', i.getAttribute('data-value') === lang);
        });
    }

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
            el.textContent = dict[key];
        }
    });

    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (dict[key]) {
            el.placeholder = dict[key];
        }
    });

    if (langDropdown) langDropdown.classList.remove('open');
    updateDropdownLabels();
    renderProfileInfo();
}

if (langTriggerBtn) {
    langTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (docTypeDropdown) docTypeDropdown.classList.remove('open');
        if (ticketCatDropdown) ticketCatDropdown.classList.remove('open');
        if (avatarActionMenu) avatarActionMenu.classList.remove('show');
        if (langDropdown) langDropdown.classList.toggle('open');
    });
}

if (langMenu) {
    langMenu.querySelectorAll('.lang-item').forEach(item => {
        item.addEventListener('click', function () {
            setLanguage(this.getAttribute('data-value'));
        });
    });
}

if (docTypeTriggerBtn) {
    docTypeTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (langDropdown) langDropdown.classList.remove('open');
        if (ticketCatDropdown) ticketCatDropdown.classList.remove('open');
        if (avatarActionMenu) avatarActionMenu.classList.remove('show');
        docTypeDropdown.classList.toggle('open');
    });

    docTypeMenu.querySelectorAll('.dropdown-menu-item').forEach(item => {
        item.addEventListener('click', function () {
            selectedDocType = this.getAttribute('data-value');
            docTypeMenu.querySelectorAll('.dropdown-menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            updateDropdownLabels();
            docTypeDropdown.classList.remove('open');
        });
    });
}

if (ticketCatTriggerBtn) {
    ticketCatTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (langDropdown) langDropdown.classList.remove('open');
        if (docTypeDropdown) docTypeDropdown.classList.remove('open');
        if (avatarActionMenu) avatarActionMenu.classList.remove('show');
        ticketCatDropdown.classList.toggle('open');
    });

    ticketCatMenu.querySelectorAll('.dropdown-menu-item').forEach(item => {
        item.addEventListener('click', function () {
            selectedTicketCategory = this.getAttribute('data-value');
            ticketCatMenu.querySelectorAll('.dropdown-menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            updateDropdownLabels();
            ticketCatDropdown.classList.remove('open');
        });
    });
}

if (avatarMenuTriggerBtn && avatarActionMenu) {
    avatarMenuTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (langDropdown) langDropdown.classList.remove('open');
        if (docTypeDropdown) docTypeDropdown.classList.remove('open');
        if (ticketCatDropdown) ticketCatDropdown.classList.remove('open');
        avatarActionMenu.classList.toggle('show');
    });

    if (btnUploadGallery) {
        btnUploadGallery.addEventListener('click', () => {
            avatarActionMenu.classList.remove('show');
            if (avatarUploadInput) avatarUploadInput.click();
        });
    }

    if (btnCaptureCamera) {
        btnCaptureCamera.addEventListener('click', () => {
            avatarActionMenu.classList.remove('show');
            if (avatarCameraInput) avatarCameraInput.click();
        });
    }

    if (btnRemoveAvatar) {
        btnRemoveAvatar.addEventListener('click', async () => {
            avatarActionMenu.classList.remove('show');
            const dict = profileI18n[currentLanguage] || profileI18n.en;
            try {
                const res = await fetch(resolveApiUrl('/api/profile/update_avatar'), {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    body: JSON.stringify({ remove: true })
                });
                if (!res.ok) {
                    showToast(dict.errGeneral, true);
                    return;
                }
            } catch (err) {
                showToast(dict.errConnection, true);
                return;
            }
            currentUser.avatarUrl = '';
            localStorage.removeItem('user_avatar');
            if (currentUser.userId) localStorage.removeItem(`user_avatar_${currentUser.userId}`);
            if (avatarImage) {
                avatarImage.src = '';
                avatarImage.classList.add('hidden');
            }
            if (avatarInitials) {
                avatarInitials.classList.remove('hidden');
            }
            showToast(dict.avatarRemoved, false);
        });
    }
}

document.addEventListener('click', (e) => {
    if (langDropdown && !langDropdown.contains(e.target)) langDropdown.classList.remove('open');
    if (docTypeDropdown && !docTypeDropdown.contains(e.target)) docTypeDropdown.classList.remove('open');
    if (ticketCatDropdown && !ticketCatDropdown.contains(e.target)) ticketCatDropdown.classList.remove('open');
    if (avatarActionMenu && !avatarActionMenu.contains(e.target) && e.target !== avatarMenuTriggerBtn) {
        avatarActionMenu.classList.remove('show');
    }
});

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabTarget = btn.getAttribute('data-tab');
        const targetContent = document.getElementById(`tab-${tabTarget}`);
        const isCurrentlyActive = btn.classList.contains('active');

        if (isCurrentlyActive) {
            btn.classList.remove('active');
            if (targetContent) targetContent.classList.remove('active');
            return;
        }

        tabButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        btn.classList.add('active');
        if (targetContent) targetContent.classList.add('active');
    });
});

if (newPassInput) {
    newPassInput.addEventListener('input', () => {
        const val = newPassInput.value;
        const dict = profileI18n[currentLanguage] || profileI18n.en;
        let score = 0;

        if (val.length >= 8) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;

        if (score <= 1) {
            passStrengthBar.style.width = '25%';
            passStrengthBar.style.background = 'var(--danger-red)';
            passStrengthLabel.textContent = dict.strengthWeak;
            passStrengthLabel.className = 'text-danger';
        } else if (score === 2 || score === 3) {
            passStrengthBar.style.width = '60%';
            passStrengthBar.style.background = 'var(--brand-yellow)';
            passStrengthLabel.textContent = dict.strengthMedium;
            passStrengthLabel.className = 'text-yellow';
        } else {
            passStrengthBar.style.width = '100%';
            passStrengthBar.style.background = 'var(--profit-green)';
            passStrengthLabel.textContent = dict.strengthStrong;
            passStrengthLabel.className = 'text-green';
        }
    });
}

window.togglePassVisibility = function (inputId, btnEl) {
    const input = document.getElementById(inputId);
    if (!input) return;
    if (input.type === 'password') {
        input.type = 'text';
        btnEl.style.color = 'var(--brand-yellow)';
    } else {
        input.type = 'password';
        btnEl.style.color = 'var(--text-secondary)';
    }
};

if (changePasswordForm) {
    changePasswordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const dict = profileI18n[currentLanguage] || profileI18n.en;

        if (newPassInput.value !== confirmPassInput.value) {
            showToast(dict.passMismatch, true);
            return;
        }

        const passApi = resolveApiUrl('/api/profile/change_password');

        try {
            const res = await fetch(passApi, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    userId: currentUser.userId,
                    currentPassword: currentPassInput.value,
                    newPassword: newPassInput.value
                })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                showToast(dict.passSuccess, false);
                changePasswordForm.reset();
                passStrengthBar.style.width = '25%';
                passStrengthBar.style.background = 'var(--danger-red)';
                passStrengthLabel.textContent = dict.strengthWeak;
                passStrengthLabel.className = 'text-danger';
                closeProfileTab('security');
            } else {
                showToast(data.message || dict.errGeneral, true);
            }
        } catch (err) {
            showToast(dict.errConnection, true);
        }
    });
}

const copyRefCodeBtn = document.getElementById('copyRefCodeBtn');
if (copyRefCodeBtn) {
    copyRefCodeBtn.addEventListener('click', () => {
        const ref = displayReferralCode ? displayReferralCode.textContent.trim() : currentUser.referralCode;
        navigator.clipboard.writeText(ref).then(() => {
            const dict = profileI18n[currentLanguage] || profileI18n.en;
            showToast(dict.copiedNotice, false);
        });
    });
}

if (terminateSessionsBtn) {
    terminateSessionsBtn.addEventListener('click', async () => {
        const dict = profileI18n[currentLanguage] || profileI18n.en;
        const termApi = resolveApiUrl('/api/profile/terminate_sessions');

        try {
            const res = await fetch(termApi, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ userId: currentUser.userId })
            });

            if (res.ok) {
                const currentDeviceEl = sessionsListWrap.querySelector('.session-item');
                sessionsListWrap.innerHTML = '';
                if (currentDeviceEl) sessionsListWrap.appendChild(currentDeviceEl);
                showToast(dict.sessionsTerminated, false);
                closeProfileTab('security');
            }
        } catch (err) {
            showToast(dict.sessionsTerminated, false);
            closeProfileTab('security');
        }
    });
}

function compressImage(file, maxWidth = 1000, quality = 0.72) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(compressedDataUrl);
            };
        };
    });
}

if (fileDocFront) {
    fileDocFront.addEventListener('change', async function () {
        if (this.files && this.files[0]) {
            frontImageBase64 = await compressImage(this.files[0]);
            previewDocFront.src = frontImageBase64;
            previewDocFront.classList.remove('hidden');
            if (labelDocFront) labelDocFront.classList.add('hidden');
            if (removeDocFrontBtn) removeDocFrontBtn.classList.remove('hidden');
        }
    });
}

if (fileDocBack) {
    fileDocBack.addEventListener('change', async function () {
        if (this.files && this.files[0]) {
            backImageBase64 = await compressImage(this.files[0]);
            previewDocBack.src = backImageBase64;
            previewDocBack.classList.remove('hidden');
            if (labelDocBack) labelDocBack.classList.add('hidden');
            if (removeDocBackBtn) removeDocBackBtn.classList.remove('hidden');
        }
    });
}

if (removeDocFrontBtn) {
    removeDocFrontBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearDocFrontImage();
    });
}

if (removeDocBackBtn) {
    removeDocBackBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearDocBackImage();
    });
}

if (kycSubmitForm) {
    kycSubmitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const dict = profileI18n[currentLanguage] || profileI18n.en;

        const fullName = kycFullNameInput ? kycFullNameInput.value.trim() : '';
        const birthDate = kycBirthDateInput ? kycBirthDateInput.value.trim() : '';
        const docNum = kycDocNumberInput ? kycDocNumberInput.value.trim() : '';

        if (!fullName || !birthDate || !docNum) {
            showToast(dict.errDocNumRequired, true);
            return;
        }

        const kycApi = resolveApiUrl('/api/profile/submit_kyc');

        try {
            const res = await fetch(kycApi, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    userId: currentUser.userId,
                    fullName: fullName,
                    birthDate: birthDate,
                    docType: selectedDocType,
                    docNumber: docNum,
                    frontImage: frontImageBase64,
                    backImage: backImageBase64
                })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                showToast(dict.kycSuccess, false);
                currentUser.kycStatus = 'pending';
                kycSubmitForm.reset();
                clearDocFrontImage();
                clearDocBackImage();
                renderProfileInfo();
                closeProfileTab('kyc');
            } else {
                showToast(data.message || dict.errGeneral, true);
            }
        } catch (err) {
            showToast(dict.errConnection, true);
        }
    });
}

if (newTicketForm) {
    newTicketForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const dict = profileI18n[currentLanguage] || profileI18n.en;
        const subject = ticketSubjectInput.value.trim();
        const department = selectedTicketCatLabel.textContent;
        const msg = ticketMessageInput.value.trim();

        if (!subject || !msg) return;

        const ticketApi = resolveApiUrl('/api/profile/submit_ticket');

        try {
            const res = await fetch(ticketApi, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    userId: currentUser.userId,
                    subject: subject,
                    department: department,
                    message: msg
                })
            });

            const data = await res.json();
            if (res.ok && data.status === 'success') {
                showToast(dict.ticketSuccess, false);
                newTicketForm.reset();
                selectedTicketCategory = 'financial';
                if (ticketCatMenu) {
                    ticketCatMenu.querySelectorAll('.dropdown-menu-item').forEach(i => {
                        i.classList.toggle('active', i.getAttribute('data-value') === 'financial');
                    });
                }
                updateDropdownLabels();
                if (data.ticket) {
                    currentUser.tickets.unshift(data.ticket);
                    renderTicketsTable();
                }
                closeProfileTab('support');
            } else {
                showToast(data.message || dict.errGeneral, true);
            }
        } catch (err) {
            showToast(dict.errConnection, true);
        }
    });
}

async function handleAvatarFileSelect(file) {
    if (!file) return;
    const dict = profileI18n[currentLanguage] || profileI18n.en;
    const compressed = await compressImage(file, 250, 0.85);
    try {
        const res = await fetch(resolveApiUrl('/api/profile/update_avatar'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ avatar: compressed })
        });
        const data = await res.json();
        if (!res.ok || data.status !== 'success') {
            showToast(data.message || dict.errGeneral, true);
            return;
        }
        const finalUrl = data.avatarUrl || compressed;
        currentUser.avatarUrl = finalUrl;
        localStorage.removeItem('user_avatar');
        if (currentUser.userId) {
            localStorage.setItem(`user_avatar_${currentUser.userId}`, finalUrl);
        }
        if (avatarImage) {
            avatarImage.src = finalUrl;
            avatarImage.classList.remove('hidden');
        }
        if (avatarInitials) avatarInitials.classList.add('hidden');
        showToast(dict.avatarSuccess, false);
    } catch (err) {
        showToast(dict.errConnection, true);
    }
}

if (avatarUploadInput) {
    avatarUploadInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
            handleAvatarFileSelect(this.files[0]);
        }
    });
}

if (avatarCameraInput) {
    avatarCameraInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
            handleAvatarFileSelect(this.files[0]);
        }
    });
}

if (directLogoutBtn) {
    directLogoutBtn.addEventListener('click', () => {
        if (logoutConfirmModal) {
            logoutConfirmModal.classList.remove('hidden');
        }
    });
}

if (cancelLogoutBtn) {
    cancelLogoutBtn.addEventListener('click', () => {
        if (logoutConfirmModal) {
            logoutConfirmModal.classList.add('hidden');
        }
    });
}

if (logoutConfirmModal) {
    logoutConfirmModal.addEventListener('click', (e) => {
        if (e.target === logoutConfirmModal) {
            logoutConfirmModal.classList.add('hidden');
        }
    });
}

if (confirmLogoutBtn) {
    confirmLogoutBtn.addEventListener('click', async () => {
        confirmLogoutBtn.disabled = true;
        try {
            const logoutApi = resolveApiUrl('/api/logout');
            await fetch(logoutApi, { method: 'POST', credentials: 'include' });
        } catch (e) {}
        sessionStorage.clear();
        localStorage.removeItem('current_user');
        localStorage.removeItem('user_id');
        localStorage.removeItem('user_uid');
        localStorage.removeItem('user_role');
        localStorage.removeItem('user_ref_code');
        localStorage.removeItem('user_created_at');
        localStorage.removeItem('user_name');
        localStorage.removeItem('user_email');
        localStorage.removeItem('user_avatar');
        localStorage.removeItem('cache_active_cap');
        localStorage.removeItem('cache_withdrawable_profit');
        localStorage.removeItem('cache_lifetime_profit');
        localStorage.removeItem('cache_unlocked_cap');
        localStorage.removeItem('cache_days_held');
        localStorage.removeItem('cache_daily_rate');
        localStorage.removeItem('cache_today_profit');
        localStorage.removeItem('cache_is_released');
        window.location.href = 'index.html';
    });
}

// ==========================================================================
// منطق نصب اپلیکیشن موبایل (PWA برای اندروید و آیفون)
// ==========================================================================
let deferredInstallPrompt = null;

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {});
    });
}

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
});

window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const dict = profileI18n[currentLanguage] || profileI18n.en;
    showToast(dict.appInstalledSuccess, false);
});

function isRunningStandaloneApp() {
    return (
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
    );
}

function isIosDevice() {
    const ua = window.navigator.userAgent || '';
    const isAppleTouch = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return isAppleTouch && !window.MSStream;
}

if (btnInstallApp) {
    btnInstallApp.addEventListener('click', async () => {
        const dict = profileI18n[currentLanguage] || profileI18n.en;

        if (isRunningStandaloneApp()) {
            showToast(dict.appAlreadyInstalled, false);
            return;
        }

        if (deferredInstallPrompt) {
            try {
                deferredInstallPrompt.prompt();
                const choiceResult = await deferredInstallPrompt.userChoice;
                deferredInstallPrompt = null;
                if (choiceResult && choiceResult.outcome === 'accepted') {
                    showToast(dict.appInstalledSuccess, false);
                }
                return;
            } catch (err) {
                deferredInstallPrompt = null;
            }
        }

        const ios = isIosDevice();
        if (appInstallGuideDesc) {
            appInstallGuideDesc.textContent = ios ? dict.installGuideIosDesc : dict.installGuideAndroidDesc;
        }
        if (appGuideStep1) {
            appGuideStep1.textContent = ios ? dict.installStep1Ios : dict.installStep1Android;
        }
        if (appGuideStep2) {
            appGuideStep2.textContent = ios ? dict.installStep2Ios : dict.installStep2Android;
        }
        if (appInstallGuideModal) {
            appInstallGuideModal.classList.remove('hidden');
        }
    });
}

if (closeAppGuideBtn) {
    closeAppGuideBtn.addEventListener('click', () => {
        if (appInstallGuideModal) appInstallGuideModal.classList.add('hidden');
    });
}

if (appInstallGuideModal) {
    appInstallGuideModal.addEventListener('click', (e) => {
        if (e.target === appInstallGuideModal) {
            appInstallGuideModal.classList.add('hidden');
        }
    });
}

document.querySelectorAll('.bottom-nav .nav-item').forEach(link => {
    link.addEventListener('click', function (e) {
        const target = this.getAttribute('data-target');
        if (target === 'profile') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        window.location.href = `${target}.html`;
    }, true);
});

function injectChatModalStyles() {
    const styleId = 'adm-ticket-chat-enhanced-styles';
    if (document.getElementById(styleId)) return;

    const styleEl = document.createElement('style');
    styleEl.id = styleId;
    styleEl.textContent = `
        .btn-open-chat {
            background: #F0B90B !important;
            color: #0B0E11 !important;
            border: none !important;
            font-weight: 700 !important;
            font-size: 12.5px !important;
            padding: 7px 14px !important;
            border-radius: 6px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            justify-content: center !important;
            gap: 6px !important;
            transition: all 0.2s ease !important;
            white-space: nowrap !important;
            text-decoration: none !important;
            box-shadow: 0 2px 8px rgba(240, 185, 11, 0.25) !important;
        }
        .btn-open-chat:hover {
            background: #FCD535 !important;
            transform: translateY(-1px) !important;
            box-shadow: 0 4px 12px rgba(240, 185, 11, 0.4) !important;
        }

        .btn-open-chat.has-admin-reply {
            background: #0ECB81 !important;
            color: #0B0E11 !important;
            box-shadow: 0 0 14px rgba(14, 203, 129, 0.45) !important;
            animation: pulse-answered-btn 2s infinite ease-in-out !important;
        }
        .btn-open-chat.has-admin-reply:hover {
            background: #00f096 !important;
        }

        @keyframes pulse-answered-btn {
            0%, 100% {
                box-shadow: 0 0 8px rgba(14, 203, 129, 0.35);
                transform: scale(1);
            }
            50% {
                box-shadow: 0 0 18px rgba(14, 203, 129, 0.7);
                transform: scale(1.03);
            }
        }

        .adm-reply-badge {
            background: #0B0E11 !important;
            color: #0ECB81 !important;
            font-size: 10px !important;
            font-weight: 800 !important;
            padding: 2px 6px !important;
            border-radius: 10px !important;
            display: inline-flex !important;
            align-items: center !important;
            letter-spacing: 0.3px !important;
        }

        .chat-modal-overlay {
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            width: 100vw !important;
            height: 100vh !important;
            background: rgba(11, 14, 17, 0.88) !important;
            backdrop-filter: blur(6px) !important;
            -webkit-backdrop-filter: blur(6px) !important;
            z-index: 999999 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            padding: 16px !important;
            box-sizing: border-box !important;
        }
        .chat-modal-overlay.hidden {
            display: none !important;
        }

        .chat-modal-card {
            background: #181A20 !important;
            border: 1px solid #2B313A !important;
            border-radius: 16px !important;
            width: 100% !important;
            max-width: 480px !important;
            max-height: 85vh !important;
            display: flex !important;
            flex-direction: column !important;
            overflow: hidden !important;
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.8) !important;
            position: relative !important;
        }

        .chat-modal-header {
            display: flex !important;
            justify-content: space-between !important;
            align-items: flex-start !important;
            padding: 16px 18px !important;
            border-bottom: 1px solid #2B313A !important;
            background: #1E2329 !important;
        }
        .chat-modal-header .chat-header-info {
            display: flex !important;
            flex-direction: column !important;
            gap: 4px !important;
        }
        .chat-modal-header .chat-header-tags {
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
        }
        .chat-modal-header .ticket-code-tag {
            background: #2B313A !important;
            color: #F0B90B !important;
            font-size: 11px !important;
            font-weight: 700 !important;
            padding: 2px 8px !important;
            border-radius: 4px !important;
        }
        .chat-modal-header .chat-status-pill {
            font-size: 11px !important;
            padding: 2px 8px !important;
            border-radius: 4px !important;
            font-weight: 600 !important;
        }
        .chat-modal-header .chat-status-pill.answered {
            background: rgba(14, 203, 129, 0.15) !important;
            color: #0ECB81 !important;
            border: 1px solid rgba(14, 203, 129, 0.3) !important;
        }
        .chat-modal-header .chat-status-pill.pending {
            background: rgba(240, 185, 11, 0.15) !important;
            color: #F0B90B !important;
            border: 1px solid rgba(240, 185, 11, 0.3) !important;
        }
        .chat-modal-header .chat-status-pill.closed {
            background: #2B313A !important;
            color: #848E9C !important;
        }
        .chat-modal-header .chat-modal-subject {
            font-size: 15px !important;
            font-weight: 700 !important;
            color: #EAECEF !important;
            margin: 4px 0 2px 0 !important;
        }
        .chat-modal-header .chat-modal-dept {
            font-size: 11.5px !important;
            color: #848E9C !important;
        }
        .chat-modal-header .chat-modal-close {
            background: transparent !important;
            border: none !important;
            color: #848E9C !important;
            font-size: 26px !important;
            line-height: 1 !important;
            cursor: pointer !important;
            padding: 0 4px !important;
            transition: color 0.2s !important;
        }
        .chat-modal-header .chat-modal-close:hover {
            color: #F6465D !important;
        }

        .chat-modal-body {
            flex: 1 !important;
            overflow-y: auto !important;
            padding: 14px 16px !important;
            display: flex !important;
            flex-direction: column !important;
            background: #121418 !important;
            min-height: 220px !important;
            max-height: 48vh !important;
        }

        .chat-auto-purge-notice {
            display: flex !important;
            align-items: center !important;
            gap: 8px !important;
            padding: 8px 12px !important;
            background: rgba(240, 185, 11, 0.08) !important;
            border: 1px solid rgba(240, 185, 11, 0.2) !important;
            border-radius: 8px !important;
            font-size: 11.5px !important;
            color: #F0B90B !important;
            margin-bottom: 12px !important;
            line-height: 1.4 !important;
            flex-shrink: 0 !important;
        }
        .chat-auto-purge-notice svg {
            width: 16px !important;
            height: 16px !important;
            min-width: 16px !important;
            max-width: 16px !important;
            min-height: 16px !important;
            max-height: 16px !important;
            stroke: #F0B90B !important;
            flex-shrink: 0 !important;
            display: inline-block !important;
        }

        .chat-messages-container {
            display: flex !important;
            flex-direction: column !important;
            gap: 12px !important;
            flex: 1 !important;
            overflow-y: auto !important;
        }

        .chat-bubble.user-msg {
            align-self: flex-end !important;
            background: #2B313A !important;
            color: #EAECEF !important;
            border-radius: 14px 14px 2px 14px !important;
            padding: 10px 14px !important;
            max-width: 82% !important;
            font-size: 13.5px !important;
            box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2) !important;
        }

        .chat-bubble.admin-msg {
            align-self: flex-start !important;
            background: rgba(240, 185, 11, 0.15) !important;
            border: 1px solid rgba(240, 185, 11, 0.35) !important;
            color: #FCD535 !important;
            border-radius: 14px 14px 14px 2px !important;
            padding: 10px 14px !important;
            max-width: 85% !important;
            font-size: 13.5px !important;
            box-shadow: 0 2px 8px rgba(240, 185, 11, 0.15) !important;
        }

        .chat-bubble .bubble-text {
            word-break: break-word !important;
            line-height: 1.5 !important;
            font-size: 13px !important;
        }
        .chat-bubble .bubble-meta-row {
            display: flex !important;
            justify-content: space-between !important;
            align-items: center !important;
            gap: 10px !important;
            margin-top: 6px !important;
            font-size: 10.5px !important;
            color: #848E9C !important;
        }
        .chat-bubble.admin-msg .chat-sender-badge {
            color: #F0B90B !important;
            font-weight: 700 !important;
        }

        .chat-modal-footer {
            padding: 12px 16px !important;
            border-top: 1px solid #2B313A !important;
            background: #1E2329 !important;
            flex-shrink: 0 !important;
        }
        .chat-input-wrapper {
            display: flex !important;
            gap: 10px !important;
            align-items: center !important;
        }
        #chatReplyMessageInput {
            flex: 1 !important;
            background: #121418 !important;
            border: 1px solid #2B313A !important;
            border-radius: 8px !important;
            color: #EAECEF !important;
            padding: 10px 12px !important;
            font-size: 13px !important;
            resize: none !important;
            font-family: inherit !important;
            outline: none !important;
        }
        #chatReplyMessageInput:focus {
            border-color: #F0B90B !important;
        }
        .btn-send-reply {
            background: #F0B90B !important;
            color: #0B0E11 !important;
            border: none !important;
            font-weight: 700 !important;
            border-radius: 8px !important;
            padding: 10px 18px !important;
            cursor: pointer !important;
            display: inline-flex !important;
            align-items: center !important;
            gap: 6px !important;
            font-size: 13px !important;
            transition: all 0.2s !important;
            height: 42px !important;
            white-space: nowrap !important;
        }
        .btn-send-reply:hover {
            background: #FCD535 !important;
            transform: translateY(-1px) !important;
        }
    `;
    document.head.appendChild(styleEl);
}

let profilePollTimer = null;

async function initProfilePage() {
    injectChatModalStyles();
    setLanguage(currentLanguage);
    await fetchProfileData();

    if (!profilePollTimer) {
        profilePollTimer = setInterval(() => {
            fetchProfileData();
        }, 20000);
    }
}

try { injectChatModalStyles(); } catch (e) {}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfilePage);
} else {
    initProfilePage();
}

window.addEventListener('pageshow', () => {
    setLanguage(currentLanguage);
    fetchProfileData();
});