/**
 * ==============================================================================
 * ADM Platform - Asset & Settlement Frontend Controller
 * File: wallet.js
 * Dependent on: config.js (window.APP_CONFIG)
 * Backend Controller: wallet.py (API: /api/wallet/*)
 * ==============================================================================
 */

const walletI18n = {
    en: {
        dir: 'ltr',
        langName: 'English',
        adminPanel: 'Admin Panel',
        navHome: 'Dashboard',
        navInvest: 'Performance',
        navTeam: 'Team',
        navWallet: 'Wallet',
        navProfile: 'Profile',
        walletOverviewTitle: 'Asset & Settlement Management',
        walletOverviewSub: 'Manage allocations, yield settlements, and released base balances.',
        totalActiveCapital: 'Total Active Base',
        lockedPrincipal: 'Allocated Base:',
        unlockedPrincipal: 'Matured Base Balance',
        withdrawableProfit: 'Available',
        tenPercentMetBadge: '10% Condition Met',
        tenPercentNotMetBadge: 'Under 10% Minimum',
        processingTimeNotice: 'Settlement requests are processed within 1 to 12 business hours.',
        ruleTenPercentText: 'Minimum 10% accumulation requirement for settlement',
        actionDepositTab: 'Deposit',
        actionWithdrawTab: 'Withdraw',
        selectActionPrompt: 'Please select either Deposit or Withdraw above to proceed.',
        depositModalTitle: 'Allocate Funds (USDT)',
        chooseNetwork: 'Select Transfer Network:',
        netTrxArrival: 'Arrival time: ~2 mins',
        netBnbArrival: 'Arrival time: ~1 min',
        netMinDeposit: 'Min. deposit: 1 USDT',
        walletAddressLabel: 'Platform Deposit Address:',
        addressPendingNotice: 'Secure deposit gateway will be connected soon.',
        copyBtn: 'Copy',
        qrPlaceholder: 'Scan Deposit QR',
        depositWarningText: 'Note: This entry is registered as a new independent Lot with an active 90-day retention cycle. After the cycle, the base balance is completely available.',
        withdrawModalTitle: 'Account Settlement (USDT)',
        withdrawProfitTab: 'Settle Yield',
        withdrawPrincipalTab: 'Settle Matured Base',
        withdrawAmountLabel: 'Amount (USDT):',
        destAddressLabel: 'Destination Wallet Address (USDT - TRC20/BEP20):',
        profitHoldDuration: 'Holding Duration:',
        daysUnit: 'Days',
        commissionFeeRate: 'Processing Fee Rate:',
        commissionAmount: 'Fee Deduction:',
        netReceive: 'Net Amount You Receive:',
        confirmWithdrawBtn: 'Confirm Settlement',
        matrixTitle: 'Processing Fee Schedule:',
        principalFeeNote: 'Matured base balance settlement carries a fixed 5% processing fee after 90 days.',
        tiers: [
            { label: 'Under 10 days:', val: 'Disallowed (Error)', isErr: true },
            { label: 'Between 10 to 15 days:', val: '5% Fee' },
            { label: 'Between 15 to 25 days:', val: '3% Fee' },
            { label: 'Between 25 to 35 days:', val: '1% Fee' },
            { label: 'Between 35 to 50 days:', val: '0% (Free)', isGreen: true },
            { label: 'Over 50 days:', val: '0% + 3% Bonus', isGreen: true }
        ],
        txHistoryTitle: 'Transaction History',
        txHistorySub: 'Complete records of allocations, yield settlements, and processed balances.',
        filterAllTypes: 'All Transaction Types',
        filterDeposit: 'Allocation (USDT)',
        filterWithdrawProfit: 'Yield Settlement',
        filterWithdrawPrincipal: 'Base Settlement',
        filterAllStatuses: 'All Statuses',
        filterCompleted: 'Completed',
        filterPending: 'Pending',
        filterRejected: 'Rejected',
        searchTxPlaceholder: 'Search TXID or Address...',
        thTxId: 'TX ID',
        thType: 'Operation Type',
        thAmount: 'Amount (USDT)',
        thNetwork: 'Network',
        thStatus: 'Status',
        thDate: 'Date & Time',
        noTxFound: 'No transactions found matching your criteria.',
        statusCompleted: 'Completed',
        statusPending: 'Pending',
        statusRejected: 'Rejected',
        typeDeposit: 'Allocation',
        typeWithdrawProfit: 'Yield Settlement',
        typeWithdrawPrincipal: 'Base Settlement',
        copiedNotice: 'Copied to clipboard!',
        withdrawSuccess: 'Settlement request submitted successfully.',
        prevPage: 'Previous',
        nextPage: 'Next',
        pageInfo: 'Page {cur} of {total}',
        tierBlockedUnder10: 'Under 10 days (Disallowed)',
        feeTierFixedPrincipal: '5% (Fixed Base)',
        errConnection: 'Network connection error with backend server.',
        errInvalidAmount: 'Please enter a valid amount.',
        errInsufficientBalance: 'Amount exceeds available balance.'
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
        walletOverviewTitle: 'Gestion des Actifs et Règlements',
        walletOverviewSub: 'Gérez vos allocations, règlements de rendements et soldes disponibles.',
        totalActiveCapital: 'Base Active Totale',
        lockedPrincipal: 'Base allouée :',
        unlockedPrincipal: 'Solde de base libéré',
        withdrawableProfit: 'Disponible',
        tenPercentMetBadge: 'Condition de 10% respectée',
        tenPercentNotMetBadge: 'Moins de 10% requis',
        processingTimeNotice: 'Traitement sous 1 à 12 heures ouvrables.',
        ruleTenPercentText: "Condition de 10% d'accumulation requise pour le règlement",
        actionDepositTab: 'Dépôt',
        actionWithdrawTab: 'Retrait',
        selectActionPrompt: 'Veuillez sélectionner Dépôt ou Retrait ci-dessus pour continuer.',
        depositModalTitle: 'Allocation de fonds (USDT)',
        chooseNetwork: 'Choisir le réseau :',
        netTrxArrival: "Temps d'arrivée : ~2 min",
        netBnbArrival: "Temps d'arrivée : ~1 min",
        netMinDeposit: 'Dépôt min. : 1 USDT',
        walletAddressLabel: 'Adresse de dépôt :',
        addressPendingNotice: 'La passerelle de dépôt sera bientôt active.',
        copyBtn: 'Copier',
        qrPlaceholder: 'QR Code Dépôt',
        depositWarningText: 'Remarque : Cette opération constitue un nouveau Lot soumis à un cycle de 90 jours. Après cette période, le solde de base est totalement disponible.',
        withdrawModalTitle: 'Règlement du compte (USDT)',
        withdrawProfitTab: 'Régler le rendement',
        withdrawPrincipalTab: 'Régler le solde libéré',
        withdrawAmountLabel: 'Montant (USDT) :',
        destAddressLabel: 'Adresse de destination (TRC20/BEP20) :',
        profitHoldDuration: 'Durée de rétention :',
        daysUnit: 'Jours',
        commissionFeeRate: 'Taux de frais de traitement :',
        commissionAmount: 'Frais déduits :',
        netReceive: 'Montant net reçu :',
        confirmWithdrawBtn: 'Confirmer le règlement',
        matrixTitle: 'Barème des frais de traitement :',
        principalFeeNote: 'Le règlement du solde de base libéré après 90 jours comporte des frais fixes de 5%.',
        tiers: [
            { label: 'Moins de 10 jours :', val: 'Interdit (Erreur)', isErr: true },
            { label: 'Entre 10 et 15 jours :', val: '5% Frais' },
            { label: 'Entre 15 et 25 jours :', val: '3% Frais' },
            { label: 'Entre 25 et 35 jours :', val: '1% Frais' },
            { label: 'Entre 35 et 50 jours :', val: '0% (Gratuit)', isGreen: true },
            { label: 'Plus de 50 jours :', val: '0% + 3% Bonus', isGreen: true }
        ],
        txHistoryTitle: 'Historique des transactions',
        txHistorySub: 'Historique complet des allocations, règlements et libérations.',
        filterAllTypes: 'Tous les types',
        filterDeposit: 'Allocation (USDT)',
        filterWithdrawProfit: 'Règlement Rendement',
        filterWithdrawPrincipal: 'Règlement Base',
        filterAllStatuses: 'Tous les statuts',
        filterCompleted: 'Terminé',
        filterPending: 'En attente',
        filterRejected: 'Rejeté',
        searchTxPlaceholder: 'Rechercher TXID ou adresse...',
        thTxId: 'ID Transaction',
        thType: 'Type d’opération',
        thAmount: 'Montant (USDT)',
        thNetwork: 'Réseau',
        thStatus: 'Statut',
        thDate: 'Date et Heure',
        noTxFound: 'Aucune transaction trouvée.',
        statusCompleted: 'Terminé',
        statusPending: 'En attente',
        statusRejected: 'Rejeté',
        typeDeposit: 'Allocation',
        typeWithdrawProfit: 'Règlement Rendement',
        typeWithdrawPrincipal: 'Règlement Base',
        copiedNotice: 'Copié !',
        withdrawSuccess: 'Demande de règlement transmise.',
        prevPage: 'Précédent',
        nextPage: 'Suivant',
        pageInfo: 'Page {cur} sur {total}',
        tierBlockedUnder10: 'Moins de 10 jours (Interdit)',
        feeTierFixedPrincipal: '5% (Base libérée)',
        errConnection: 'Erreur de connexion au serveur.',
        errInvalidAmount: 'Veuillez saisir un montant valide.',
        errInsufficientBalance: 'Le montant dépasse votre solde disponible.'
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
        walletOverviewTitle: 'Управление Активами и Расчетами',
        walletOverviewSub: 'Управление распределениями, расчетом доходности и базовым балансом.',
        totalActiveCapital: 'Всего активной базы',
        lockedPrincipal: 'Выделенная база:',
        unlockedPrincipal: 'Освобожденный базовый баланс',
        withdrawableProfit: 'Доступно',
        tenPercentMetBadge: 'Условие 10% выполнено',
        tenPercentNotMetBadge: 'Менее 10% накопления',
        processingTimeNotice: 'Обработка от 1 до 12 рабочих часов.',
        ruleTenPercentText: 'Условие накопления минимум 10% для расчета',
        actionDepositTab: 'Пополнить',
        actionWithdrawTab: 'Вывод',
        selectActionPrompt: 'Пожалуйста, выберите операцию пополнения или вывода выше.',
        depositModalTitle: 'Пополнение счета (USDT)',
        chooseNetwork: 'Выберите сеть:',
        netTrxArrival: 'Время зачисления: ~2 мин',
        netBnbArrival: 'Время зачисления: ~1 мин',
        netMinDeposit: 'Мин. депозит: 1 USDT',
        walletAddressLabel: 'Адрес для депозита:',
        addressPendingNotice: 'Шлюз кошелька будет подключен в ближайшее время.',
        copyBtn: 'Копировать',
        qrPlaceholder: 'QR код депозита',
        depositWarningText: 'Внимание: Эта операция регистрируется как отдельный лот с циклом удержания 90 дней. По истечении срока базовый баланс полностью доступен.',
        withdrawModalTitle: 'Заявка на расчет (USDT)',
        withdrawProfitTab: 'Расчет доходности',
        withdrawPrincipalTab: 'Расчет основного баланса',
        withdrawAmountLabel: 'Сумма (USDT):',
        destAddressLabel: 'Адрес кошелька (TRC20/BEP20):',
        profitHoldDuration: 'Период удержания:',
        daysUnit: 'Дней',
        commissionFeeRate: 'Комиссия за обработку:',
        commissionAmount: 'Сумма комиссии:',
        netReceive: 'Сумма к получению:',
        confirmWithdrawBtn: 'Подтвердить расчет',
        matrixTitle: 'Шкала комиссий за обработку:',
        principalFeeNote: 'Расчет освобожденного базового баланса после 90 дней имеет фиксированную комиссию 5%.',
        tiers: [
            { label: 'Менее 10 дней:', val: 'Запрещено (Ошибка)', isErr: true },
            { label: 'От 10 до 15 дней:', val: '5% Комиссия' },
            { label: 'От 15 до 25 дней:', val: '3% Комиссия' },
            { label: 'От 25 до 35 дней:', val: '1% Комиссия' },
            { label: 'От 35 до 50 дней:', val: '0% (Бесплатно)', isGreen: true },
            { label: 'Более 50 дней:', val: '0% + 3% Бонус', isGreen: true }
        ],
        txHistoryTitle: 'История транзакций',
        txHistorySub: 'Полный журнал операций распределения, расчета доходности и баланса.',
        filterAllTypes: 'Все типы операций',
        filterDeposit: 'Распределение (USDT)',
        filterWithdrawProfit: 'Расчет доходности',
        filterWithdrawPrincipal: 'Расчет базы',
        filterAllStatuses: 'Все статусы',
        filterCompleted: 'Выполнено',
        filterPending: 'В обработке',
        filterRejected: 'Отклонено',
        searchTxPlaceholder: 'Поиск TXID или адреса...',
        thTxId: 'TX ID',
        thType: 'Тип операции',
        thAmount: 'Сумма (USDT)',
        thNetwork: 'Сеть',
        thStatus: 'Статус',
        thDate: 'Дата и время',
        noTxFound: 'Транзакции не найдены.',
        statusCompleted: 'Выполнено',
        statusPending: 'В процессе',
        statusRejected: 'Отклонено',
        typeDeposit: 'Распределение',
        typeWithdrawProfit: 'Расчет доходности',
        typeWithdrawPrincipal: 'Расчет базы',
        copiedNotice: 'Скопировано!',
        withdrawSuccess: 'Заявка на расчет отправлена.',
        prevPage: 'Назад',
        nextPage: 'Вперед',
        pageInfo: 'Стр. {cur} из {total}',
        tierBlockedUnder10: 'Менее 10 дней (Запрещено)',
        feeTierFixedPrincipal: '5% (Фикс. база)',
        errConnection: 'Ошибка подключения к серверу.',
        errInvalidAmount: 'Пожалуйста, введите корректную сумму.',
        errInsufficientBalance: 'Сумма превышает доступный баланс.'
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
        walletOverviewTitle: 'إدارة الأصول والتسويات',
        walletOverviewSub: 'إدارة عمليات التخصيص، تسوية العوائد والأرصدة المحررة.',
        totalActiveCapital: 'إجمالي الرصيد النشط',
        lockedPrincipal: 'الرصيد المخصص:',
        unlockedPrincipal: 'الرصيد الأساسي المحرر',
        withdrawableProfit: 'رصيد متاح',
        tenPercentMetBadge: 'شرط 10% مكتمل',
        tenPercentNotMetBadge: 'أقل من 10% كحد أدنى',
        processingTimeNotice: 'تتم معالجة الطلبات خلال 1 إلى 12 ساعة عمل.',
        ruleTenPercentText: 'شرط بلوغ 10% كحد أدنى للتسوية',
        actionDepositTab: 'إيداع',
        actionWithdrawTab: 'سحب',
        selectActionPrompt: 'يرجى تحديد خيار الإيداع أو السحب أعلاه للمتابعة.',
        depositModalTitle: 'تخصيص رصيد (USDT)',
        chooseNetwork: 'اختر الشبكة:',
        netTrxArrival: 'وقت الوصول: ~2 دقيقة',
        netBnbArrival: 'وقت الوصول: ~1 دقيقة',
        netMinDeposit: 'الحد الأدنى للإيداع: 1 USDT',
        walletAddressLabel: 'عنوان الإيداع:',
        addressPendingNotice: 'سيتم ربط بوابة المحفظة قريباً.',
        copyBtn: 'نسخ',
        qrPlaceholder: 'رمز QR للإيداع',
        depositWarningText: 'تنبيه: يُسجل هذا التخصيص كدفعة مستقلة (Lot) مع دورة تشغيلية لمدة 90 يومًا. بعد انتهاء الدورة، يصبح الرصيد متاحاً بالكامل.',
        withdrawModalTitle: 'تسوية الحساب (USDT)',
        withdrawProfitTab: 'تسوية العائد',
        withdrawPrincipalTab: 'تسوية الرصيد المحرر',
        withdrawAmountLabel: 'المبلغ (USDT):',
        destAddressLabel: 'عنوان المحفظة المستلمة:',
        profitHoldDuration: 'مدة الاحتفاظ:',
        daysUnit: 'يوم',
        commissionFeeRate: 'نسبة رسوم المعالجة:',
        commissionAmount: 'مبلغ الرسوم:',
        netReceive: 'المبلغ الصافي المستلم:',
        confirmWithdrawBtn: 'تأكيد التسوية',
        matrixTitle: 'جدول رسوم المعالجة:',
        principalFeeNote: 'تخضع تسوية الرصيد الأساسي المحرر بعد 90 يوماً لرسوم ثابتة قدرها 5%.',
        tiers: [
            { label: 'أقل من 10 أيام:', val: 'غير مسموح (خطأ)', isErr: true },
            { label: 'بين 10 و 15 يوماً:', val: '5% رسوم' },
            { label: 'بين 15 و 25 يوماً:', val: '3% رسوم' },
            { label: 'بين 25 و 35 يوماً:', val: '1% رسوم' },
            { label: 'بين 35 و 50 يوماً:', val: '0% (مجاناً)', isGreen: true },
            { label: 'أكثر من 50 يوماً:', val: '0% + 3% مكافأة', isGreen: true }
        ],
        txHistoryTitle: 'سجل المعاملات',
        txHistorySub: 'سجل شامل لعمليات التخصيص، تسوية العوائد والرصيد الأساسي.',
        filterAllTypes: 'جميع أنواع المعاملات',
        filterDeposit: 'تخصيص (USDT)',
        filterWithdrawProfit: 'تسوية عوائد',
        filterWithdrawPrincipal: 'تسوية رصيد',
        filterAllStatuses: 'جميع الحالات',
        filterCompleted: 'مكتمل',
        filterPending: 'قيد الانتظار',
        filterRejected: 'مرفوض',
        searchTxPlaceholder: 'بحث برقم المعاملة أو العنوان...',
        thTxId: 'رقم المعاملة (TXID)',
        thType: 'نوع العملية',
        thAmount: 'المبلغ (USDT)',
        thNetwork: 'الشبكة',
        thStatus: 'الحالة',
        thDate: 'التاريخ والوقت',
        noTxFound: 'لم يتم العثور على أي معاملات.',
        statusCompleted: 'مكتمل',
        statusPending: 'قيد الانتظار',
        statusRejected: 'مرفوض',
        typeDeposit: 'تخصيص',
        typeWithdrawProfit: 'تسوية عوائد',
        typeWithdrawPrincipal: 'تسوية رصيد',
        copiedNotice: 'تم النسخ بنجاح!',
        withdrawSuccess: 'تم إرسال طلب التسوية بنجاح.',
        prevPage: 'السابق',
        nextPage: 'التالي',
        pageInfo: 'صفحة {cur} من {total}',
        tierBlockedUnder10: 'أقل من 10 أيام (غير مسموح)',
        feeTierFixedPrincipal: '5% (الرصيد المحرر)',
        errConnection: 'خطأ في الاتصال بالخادم.',
        errInvalidAmount: 'يرجى إدخال مبلغ صحيح.',
        errInsufficientBalance: 'المبلغ المدخل يتجاوز الرصيد المتاح.'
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
        walletOverviewTitle: 'مدیریت دارایی‌ها و تسویه‌ها',
        walletOverviewSub: 'مدیریت تراکنش‌های تخصیص، تسویه بازدهی و آزادسازی موجودی پایه',
        totalActiveCapital: 'کل موجودی پایه فعال',
        lockedPrincipal: 'موجودی پایه تخصیص‌یافته:',
        unlockedPrincipal: 'موجودی پایه آزادشده',
        withdrawableProfit: 'قابل تسویه',
        tenPercentMetBadge: 'شرط ۱۰٪ محقق شده',
        tenPercentNotMetBadge: 'کمتر از ۱۰٪ نصاب',
        processingTimeNotice: 'زمان بررسی و پردازش درخواست‌های تسویه بین ۱ الی ۱۲ ساعت کاری می‌باشد.',
        ruleTenPercentText: 'شرط حداقل ۱۰٪ انباشت جهت ثبت تسویه',
        actionDepositTab: 'واریز',
        actionWithdrawTab: 'برداشت',
        selectActionPrompt: 'لطفاً برای انجام عملیات، یکی از گزینه‌های واریز یا برداشت را انتخاب نمایید.',
        depositModalTitle: 'شارژ حساب / تخصیص جدید (USDT)',
        chooseNetwork: 'انتخاب شبکه انتقال:',
        netTrxArrival: 'زمان رسیدن: ~۲ دقیقه',
        netBnbArrival: 'زمان رسیدن: ~۱ دقیقه',
        netMinDeposit: 'حداقل واریز: 1 USDT',
        walletAddressLabel: 'آدرس اختصاصی واریز:',
        addressPendingNotice: 'درگاه اختصاصی کیف‌پول به زودی فعال و متصل می‌گردد.',
        copyBtn: 'کپی آدرس',
        qrPlaceholder: 'QR Code واریز',
        depositWarningText: 'توجه: این تخصیص به عنوان یک لات (Lot) جدید ثبت شده و چرخه ۹۰‌روزه اختصاصی آن فعال می‌گردد. پس از پایان دوره، موجودی پایه کاملاً آزاد و در دسترس خواهد بود.',
        withdrawModalTitle: 'تسویه حساب (USDT)',
        withdrawProfitTab: 'تسویه بازدهی',
        withdrawPrincipalTab: 'تسویه موجودی پایه آزادشده',
        withdrawAmountLabel: 'مبلغ تسویه (USDT):',
        destAddressLabel: 'آدرس کیف‌پول مقصد (USDT - TRC20/BEP20):',
        profitHoldDuration: 'مدت زمان چرخه فعال:',
        daysUnit: 'روز',
        commissionFeeRate: 'کارمزد پردازش:',
        commissionAmount: 'مبلغ پردازش:',
        netReceive: 'مبلغ خالص دریافتی شما:',
        confirmWithdrawBtn: 'تایید و ثبت تسویه',
        matrixTitle: 'قوانین پردازش سیستم:',
        principalFeeNote: 'کارمزد تسویه موجودی پایه آزادشده بعد از ۹۰ روز به صورت ثابت ۵٪ می‌باشد.',
        tiers: [
            { label: 'کمتر از ۱۰ روز:', val: 'غیرمجاز (خطا)', isErr: true },
            { label: 'بین ۱۰ تا ۱۵ روز:', val: '۵٪ کارمزد' },
            { label: 'بین ۱۵ تا ۲۵ روز:', val: '۳٪ کارمزد' },
            { label: 'بین ۲۵ تا ۳۵ روز:', val: '۱٪ کارمزد' },
            { label: 'بین ۳۵ تا ۵۰ روز:', val: '۰٪ (رایگان)', isGreen: true },
            { label: 'بیش از ۵۰ روز:', val: '۰٪ + ۳٪ پاداش', isGreen: true }
        ],
        txHistoryTitle: 'تاریخچه تراکنش‌های سیستم',
        txHistorySub: 'فهرست کامل تخصیص‌ها، تسویه بازدهی و سوابق عملیاتی',
        filterAllTypes: 'همه انواع تراکنش',
        filterDeposit: 'تخصیص (USDT)',
        filterWithdrawProfit: 'تسویه بازدهی',
        filterWithdrawPrincipal: 'تسویه موجودی پایه',
        filterAllStatuses: 'همه وضعیت‌ها',
        filterCompleted: 'تکمیل شده',
        filterPending: 'در حال بررسی',
        filterRejected: 'رد شده',
        searchTxPlaceholder: 'جستجوی شناسه تراکنش (TXID)...',
        thTxId: 'شناسه تراکنش',
        thType: 'نوع عملیات',
        thAmount: 'مبلغ (USDT)',
        thNetwork: 'شبکه',
        thStatus: 'وضعیت',
        thDate: 'تاریخ و ساعت',
        noTxFound: 'هیچ تراکنشی مطابق با فیلترهای انتخابی یافت نشد.',
        statusCompleted: 'تکمیل شده',
        statusPending: 'در حال بررسی',
        statusRejected: 'رد شده',
        typeDeposit: 'تخصیص جدید',
        typeWithdrawProfit: 'تسویه بازدهی',
        typeWithdrawPrincipal: 'تسویه موجودی پایه',
        copiedNotice: 'در حافظه کپی شد!',
        withdrawSuccess: 'درخواست تسویه شما با موفقیت ثبت شد.',
        prevPage: 'قبلی',
        nextPage: 'بعدی',
        pageInfo: 'صفحه {cur} از {total}',
        tierBlockedUnder10: 'کمتر از ۱۰ روز (غیرمجاز)',
        feeTierFixedPrincipal: '۵٪ (ثابت موجودی پایه)',
        errConnection: 'خطا در برقراری ارتباط با سرور.',
        errInvalidAmount: 'لطفاً یک مبلغ معتبر وارد کنید.',
        errInsufficientBalance: 'مبلغ وارد شده بیشتر از موجودی قابل تسویه است.'
    }
};

function resolveApiUrl(endpoint) {
    if (window.APP_CONFIG && typeof window.APP_CONFIG.getApiUrl === 'function') {
        return window.APP_CONFIG.getApiUrl(endpoint);
    }
    return endpoint;
}

const STORAGE_LANG_KEY = 'platform_lang';
let currentLanguage = localStorage.getItem(STORAGE_LANG_KEY) || 'en';
if (!walletI18n[currentLanguage]) currentLanguage = 'en';

let walletUser = {
    role: 'user',
    activeCapital: 0.00,
    lockedPrincipal: 0.00,
    unlockedPrincipal: 0.00,
    withdrawableProfit: 0.00,
    daysSinceLastAction: 0
};

let transactionData = [];

let currentActiveTab = null;
let currentWithdrawType = 'profit';
let selectedFilterType = 'all';
let selectedFilterStatus = 'all';
let currentPage = 1;
const itemsPerPage = 5;

const toastNotification = document.getElementById('toastNotification');
const langDropdown = document.getElementById('langDropdown');
const langTriggerBtn = document.getElementById('langTriggerBtn');
const currentLangLabel = document.getElementById('currentLangLabel');
const langMenu = document.getElementById('langMenu');
const adminPanelBtn = document.getElementById('adminPanelBtn');

const tabSwitchDeposit = document.getElementById('tabSwitchDeposit');
const tabSwitchWithdraw = document.getElementById('tabSwitchWithdraw');
const panelPlaceholder = document.getElementById('panelPlaceholder');
const panelDeposit = document.getElementById('panelDeposit');
const panelWithdraw = document.getElementById('panelWithdraw');

const withdrawModalProfit = document.getElementById('withdrawModalProfit');
const withdrawModalUnlocked = document.getElementById('withdrawModalUnlocked');
const tabWithdrawProfit = document.getElementById('tabWithdrawProfit');
const tabWithdrawPrincipal = document.getElementById('tabWithdrawPrincipal');
const withdrawAmountInput = document.getElementById('withdrawAmountInput');
const withdrawAddressInput = document.getElementById('withdrawAddressInput');
const setMaxAmountBtn = document.getElementById('setMaxAmountBtn');
const modalFeeValue = document.getElementById('modalFeeValue');
const feeTierValue = document.getElementById('feeTierValue');
const modalNetReceive = document.getElementById('modalNetReceive');
const tenPercentRuleDot = document.getElementById('tenPercentRuleDot');
const confirmWithdrawBtn = document.getElementById('confirmWithdrawBtn');

const filterTypeDropdown = document.getElementById('filterTypeDropdown');
const filterTypeTriggerBtn = document.getElementById('filterTypeTriggerBtn');
const selectedTypeLabel = document.getElementById('selectedTypeLabel');
const filterTypeMenu = document.getElementById('filterTypeMenu');

const filterStatusDropdown = document.getElementById('filterStatusDropdown');
const filterStatusTriggerBtn = document.getElementById('filterStatusTriggerBtn');
const selectedStatusLabel = document.getElementById('selectedStatusLabel');
const filterStatusMenu = document.getElementById('filterStatusMenu');

const txSearchInput = document.getElementById('txSearchInput');
const txHistoryTbody = document.getElementById('txHistoryTbody');
const noTxMessage = document.getElementById('noTxMessage');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const paginationInfo = document.getElementById('paginationInfo');

function normalizeEnglishDecimal(raw) {
    if (raw === null || raw === undefined) return '';
    const mapDigits = {
        '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4',
        '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
        '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4',
        '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9',
        '٫': '.', ',': '.'
    };
    let str = String(raw).replace(/[۰-۹٠-٩٫,]/g, ch => mapDigits[ch] || ch);
    str = str.replace(/[^0-9.]/g, '');
    const parts = str.split('.');
    if (parts.length > 2) {
        str = parts[0] + '.' + parts.slice(1).join('');
    }
    return str;
}

function showToast(message, isError = false) {
    if (!toastNotification) return;
    toastNotification.textContent = message;
    toastNotification.className = isError ? 'toast-alert error show' : 'toast-alert show';
    setTimeout(() => {
        toastNotification.className = 'toast-alert';
    }, 3500);
}
window.showToast = showToast;

function renderWithdrawRulesMatrix() {
    const matrixList = document.getElementById('withdrawMatrixList');
    const dict = walletI18n[currentLanguage] || walletI18n.en;

    if (matrixList && Array.isArray(dict.tiers)) {
        matrixList.innerHTML = '';
        dict.tiers.forEach(tier => {
            const li = document.createElement('li');
            let valBadge = `<strong>${tier.val}</strong>`;
            if (tier.isErr) valBadge = `<span class="badge-red">${tier.val}</span>`;
            else if (tier.isGreen) valBadge = `<strong class="text-green">${tier.val}</strong>`;

            li.innerHTML = `<span>${tier.label}</span> ${valBadge}`;
            matrixList.appendChild(li);
        });
    }

    const txtHoldDays = document.getElementById('txtHoldDays');
    if (txtHoldDays) {
        txtHoldDays.textContent = `${walletUser.daysSinceLastAction} ${dict.daysUnit}`;
    }
}

function updateWalletBalances() {
    const statActive = document.getElementById('statActiveCapital');
    const statLocked = document.getElementById('statLockedPrincipal');
    const statUnlocked = document.getElementById('statUnlockedPrincipal');
    const statProfit = document.getElementById('statWithdrawableProfit');

    if (statActive) statActive.textContent = Number(walletUser.activeCapital).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (statLocked) statLocked.textContent = `$${Number(walletUser.lockedPrincipal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (statUnlocked) statUnlocked.textContent = `$${Number(walletUser.unlockedPrincipal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (statProfit) statProfit.textContent = Number(walletUser.withdrawableProfit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    if (withdrawModalProfit) withdrawModalProfit.textContent = Number(walletUser.withdrawableProfit).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (withdrawModalUnlocked) withdrawModalUnlocked.textContent = Number(walletUser.unlockedPrincipal).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const dict = walletI18n[currentLanguage] || walletI18n.en;
    const isTenPercentMet = walletUser.activeCapital >= 50 && (walletUser.withdrawableProfit >= (walletUser.activeCapital * 0.10));
    const profitBadge = document.getElementById('profitRuleBadge');
    const overviewDot = document.getElementById('overviewRuleDot');

    if (profitBadge) {
        profitBadge.textContent = isTenPercentMet ? dict.tenPercentMetBadge : dict.tenPercentNotMetBadge;
        profitBadge.className = isTenPercentMet ? 'status-pill ready' : 'status-pill error';
    }
    if (overviewDot) {
        overviewDot.className = isTenPercentMet ? 'rule-dot ready' : 'rule-dot';
    }
}

function updateFilterDropdownLabels() {
    const dict = walletI18n[currentLanguage] || walletI18n.en;
    const typeKeyMap = {
        'all': 'filterAllTypes',
        'deposit': 'filterDeposit',
        'withdraw_profit': 'filterWithdrawProfit',
        'withdraw_principal': 'filterWithdrawPrincipal'
    };
    const statusKeyMap = {
        'all': 'filterAllStatuses',
        'completed': 'filterCompleted',
        'pending': 'filterPending',
        'rejected': 'filterRejected'
    };

    if (typeKeyMap[selectedFilterType] && dict[typeKeyMap[selectedFilterType]]) {
        if (selectedTypeLabel) selectedTypeLabel.textContent = dict[typeKeyMap[selectedFilterType]];
    }
    if (statusKeyMap[selectedFilterStatus] && dict[statusKeyMap[selectedFilterStatus]]) {
        if (selectedStatusLabel) selectedStatusLabel.textContent = dict[statusKeyMap[selectedFilterStatus]];
    }
}

function setLanguage(lang) {
    if (!walletI18n[lang]) lang = 'en';
    currentLanguage = lang;
    localStorage.setItem(STORAGE_LANG_KEY, lang);
    const dict = walletI18n[lang];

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
    updateFilterDropdownLabels();
    renderWithdrawRulesMatrix();
    updateWalletBalances();
    calculateWithdrawal();
    renderTransactionsTable();
}

if (langTriggerBtn) {
    langTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (filterTypeDropdown) filterTypeDropdown.classList.remove('open');
        if (filterStatusDropdown) filterStatusDropdown.classList.remove('open');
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

if (filterTypeTriggerBtn) {
    filterTypeTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (langDropdown) langDropdown.classList.remove('open');
        if (filterStatusDropdown) filterStatusDropdown.classList.remove('open');
        if (filterTypeDropdown) filterTypeDropdown.classList.toggle('open');
    });
}

if (filterTypeMenu) {
    filterTypeMenu.querySelectorAll('.dropdown-menu-item').forEach(item => {
        item.addEventListener('click', function () {
            selectedFilterType = this.getAttribute('data-value');
            filterTypeMenu.querySelectorAll('.dropdown-menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            updateFilterDropdownLabels();
            if (filterTypeDropdown) filterTypeDropdown.classList.remove('open');
            currentPage = 1;
            renderTransactionsTable();
        });
    });
}

if (filterStatusTriggerBtn) {
    filterStatusTriggerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (langDropdown) langDropdown.classList.remove('open');
        if (filterTypeDropdown) filterTypeDropdown.classList.remove('open');
        if (filterStatusDropdown) filterStatusDropdown.classList.toggle('open');
    });
}

if (filterStatusMenu) {
    filterStatusMenu.querySelectorAll('.dropdown-menu-item').forEach(item => {
        item.addEventListener('click', function () {
            selectedFilterStatus = this.getAttribute('data-value');
            filterStatusMenu.querySelectorAll('.dropdown-menu-item').forEach(i => i.classList.remove('active'));
            this.classList.add('active');
            updateFilterDropdownLabels();
            if (filterStatusDropdown) filterStatusDropdown.classList.remove('open');
            currentPage = 1;
            renderTransactionsTable();
        });
    });
}

document.addEventListener('click', (e) => {
    if (langDropdown && !langDropdown.contains(e.target)) langDropdown.classList.remove('open');
    if (filterTypeDropdown && !filterTypeDropdown.contains(e.target)) filterTypeDropdown.classList.remove('open');
    if (filterStatusDropdown && !filterStatusDropdown.contains(e.target)) filterStatusDropdown.classList.remove('open');
});

let hdWalletData = null;
let currentDepositNetwork = 'TRC20';

function renderDepositWalletUI() {
    const addrEl = document.getElementById('depositAddressDisplay');
    const copyBtn = document.getElementById('copyDepositAddrBtn');
    const qrImg = document.getElementById('depositQrImg');
    const qrFallback = document.getElementById('depositQrFallbackSvg');
    if (!addrEl) return;

    if (!hdWalletData) {
        addrEl.textContent = 'Loading...';
        if (copyBtn) copyBtn.disabled = true;
        return;
    }

    const isBep = (currentDepositNetwork === 'BEP20');
    const activeAddr = isBep ? hdWalletData.bep20_address : hdWalletData.trc20_address;
    const activeQr = isBep ? hdWalletData.bep20_qr : hdWalletData.trc20_qr;

    addrEl.textContent = activeAddr || '';
    if (copyBtn) copyBtn.disabled = !activeAddr;
    if (qrImg && activeQr) {
        qrImg.src = activeQr;
        qrImg.style.display = 'block';
        if (qrFallback) qrFallback.style.display = 'none';
    }
}

async function loadDepositWalletData() {
    if (hdWalletData) {
        renderDepositWalletUI();
        return;
    }
    let sessionUser = {};
    try {
        sessionUser = JSON.parse(sessionStorage.getItem('current_user') || localStorage.getItem('current_user') || '{}');
    } catch (e) {
        sessionUser = {};
    }
    const currentUserId = sessionUser.userId || sessionUser.id || localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || '';
    if (!currentUserId) return;

    const url = `${resolveApiUrl('/api/wallet/deposit_address')}?user_id=${encodeURIComponent(currentUserId)}`;
    try {
        const res = await fetch(url, {
            method: 'GET',
            headers: { 'X-User-Id': String(currentUserId) },
            credentials: 'include'
        });
        const result = await res.json();
        if (res.ok && result.success && result.data) {
            hdWalletData = result.data;
            renderDepositWalletUI();
        } else {
            const addrEl = document.getElementById('depositAddressDisplay');
            if (addrEl) addrEl.textContent = result.message || 'Error loading address';
        }
    } catch (e) {
        const addrEl = document.getElementById('depositAddressDisplay');
        if (addrEl) addrEl.textContent = 'Connection error';
    }
}

function copyDepositAddress() {
    if (!hdWalletData) return;
    const activeAddr = (currentDepositNetwork === 'BEP20') ? hdWalletData.bep20_address : hdWalletData.trc20_address;
    if (!activeAddr) return;
    const dict = walletI18n[currentLanguage] || walletI18n.en;
    const done = () => showToast(dict.copiedNotice || 'Copied!', false);
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(activeAddr).then(done).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = activeAddr;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            done();
        });
    } else {
        const ta = document.createElement('textarea');
        ta.value = activeAddr;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
    }
}

const copyDepositAddrBtn = document.getElementById('copyDepositAddrBtn');
if (copyDepositAddrBtn) {
    copyDepositAddrBtn.addEventListener('click', copyDepositAddress);
}

function showDepositTab() {
    currentActiveTab = 'deposit';
    if (tabSwitchDeposit) tabSwitchDeposit.classList.add('active');
    if (tabSwitchWithdraw) tabSwitchWithdraw.classList.remove('active');
    if (panelPlaceholder) panelPlaceholder.classList.add('hidden');
    if (panelDeposit) panelDeposit.classList.remove('hidden');
    if (panelWithdraw) panelWithdraw.classList.add('hidden');
    loadDepositWalletData();
}

function showWithdrawTab() {
    currentActiveTab = 'withdraw';
    if (tabSwitchWithdraw) tabSwitchWithdraw.classList.add('active');
    if (tabSwitchDeposit) tabSwitchDeposit.classList.remove('active');
    if (panelPlaceholder) panelPlaceholder.classList.add('hidden');
    if (panelWithdraw) panelWithdraw.classList.remove('hidden');
    if (panelDeposit) panelDeposit.classList.add('hidden');
    calculateWithdrawal();
}

if (tabSwitchDeposit) tabSwitchDeposit.addEventListener('click', showDepositTab);
if (tabSwitchWithdraw) tabSwitchWithdraw.addEventListener('click', showWithdrawTab);

document.querySelectorAll('.network-card').forEach(card => {
    card.addEventListener('click', function () {
        document.querySelectorAll('.network-card').forEach(c => c.classList.remove('active'));
        this.classList.add('active');
        currentDepositNetwork = this.getAttribute('data-network') || 'TRC20';
        renderDepositWalletUI();
    });
});

if (tabWithdrawProfit) {
    tabWithdrawProfit.addEventListener('click', () => {
        currentWithdrawType = 'profit';
        tabWithdrawProfit.classList.add('active');
        if (tabWithdrawPrincipal) tabWithdrawPrincipal.classList.remove('active');
        if (withdrawAmountInput) withdrawAmountInput.value = '';
        calculateWithdrawal();
    });
}

if (tabWithdrawPrincipal) {
    tabWithdrawPrincipal.addEventListener('click', () => {
        currentWithdrawType = 'principal';
        tabWithdrawPrincipal.classList.add('active');
        if (tabWithdrawProfit) tabWithdrawProfit.classList.remove('active');
        if (withdrawAmountInput) withdrawAmountInput.value = '';
        calculateWithdrawal();
    });
}

if (setMaxAmountBtn) {
    setMaxAmountBtn.addEventListener('click', () => {
        if (withdrawAmountInput) {
            const maxVal = currentWithdrawType === 'profit' ? walletUser.withdrawableProfit : walletUser.unlockedPrincipal;
            withdrawAmountInput.value = normalizeEnglishDecimal(maxVal);
        }
        calculateWithdrawal();
    });
}

if (withdrawAmountInput) {
    withdrawAmountInput.addEventListener('input', () => {
        const cleaned = normalizeEnglishDecimal(withdrawAmountInput.value);
        if (withdrawAmountInput.value !== cleaned) {
            withdrawAmountInput.value = cleaned;
        }
        calculateWithdrawal();
    });
}

if (withdrawAddressInput) withdrawAddressInput.addEventListener('input', calculateWithdrawal);

function calculateWithdrawal() {
    if (!withdrawAmountInput || !withdrawAddressInput) return;
    const amount = parseFloat(normalizeEnglishDecimal(withdrawAmountInput.value)) || 0;
    const address = withdrawAddressInput.value.trim();
    let feeAmount = 0;
    let bonusAmount = 0;
    let net = 0;
    let isValid = false;

    const isTenPercentMet = walletUser.activeCapital >= 50 && (walletUser.withdrawableProfit >= (walletUser.activeCapital * 0.10));
    if (tenPercentRuleDot) {
        tenPercentRuleDot.className = isTenPercentMet ? 'status-indicator ready' : 'status-indicator';
    }

    const dict = walletI18n[currentLanguage] || walletI18n.en;

    if (currentWithdrawType === 'profit') {
        const days = walletUser.daysSinceLastAction;
        let feePercent = 0;
        let bonusPercent = 0;
        let isAllowed = true;

        if (days < 10) {
            isAllowed = false;
            feePercent = 0;
        } else if (days >= 10 && days < 15) {
            feePercent = 5;
        } else if (days >= 15 && days < 25) {
            feePercent = 3;
        } else if (days >= 25 && days < 35) {
            feePercent = 1;
        } else if (days >= 35 && days <= 50) {
            feePercent = 0;
        } else if (days > 50) {
            feePercent = 0;
            bonusPercent = 3;
        }

        feeAmount = (amount * feePercent) / 100;
        bonusAmount = (amount * bonusPercent) / 100;
        net = Math.max(0, amount - feeAmount + bonusAmount);

        if (feeTierValue) {
            feeTierValue.classList.remove('text-green', 'text-red', 'text-yellow');
            if (!isAllowed) {
                feeTierValue.textContent = dict.tierBlockedUnder10;
                feeTierValue.classList.add('text-red');
            } else if (bonusPercent > 0) {
                feeTierValue.textContent = `+${bonusPercent}%`;
                feeTierValue.classList.add('text-green');
            } else if (feePercent > 0) {
                feeTierValue.textContent = `-${feePercent}%`;
                feeTierValue.classList.add('text-red');
            } else {
                feeTierValue.textContent = '0%';
            }
        }

        if (modalFeeValue) {
            modalFeeValue.classList.remove('text-green', 'text-red');
            if (bonusPercent > 0) {
                modalFeeValue.textContent = `+$${bonusAmount.toFixed(2)}`;
                modalFeeValue.classList.add('text-green');
            } else if (feePercent > 0) {
                modalFeeValue.textContent = `-$${feeAmount.toFixed(2)}`;
                modalFeeValue.classList.add('text-red');
            } else {
                modalFeeValue.textContent = '$0.00';
            }
        }

        if (isAllowed && isTenPercentMet && amount > 0 && amount <= walletUser.withdrawableProfit && address.length > 5) {
            isValid = true;
        }
    } else {
        if (feeTierValue) {
            feeTierValue.classList.remove('text-green', 'text-red', 'text-yellow');
            feeTierValue.textContent = dict.feeTierFixedPrincipal;
            feeTierValue.classList.add('text-yellow');
        }

        if (amount > 0) {
            feeAmount = amount * 0.05;
            net = Math.max(0, amount - feeAmount);
        }

        if (modalFeeValue) {
            modalFeeValue.classList.remove('text-green', 'text-red');
            if (feeAmount > 0) {
                modalFeeValue.textContent = `-$${feeAmount.toFixed(2)}`;
                modalFeeValue.classList.add('text-red');
            } else {
                modalFeeValue.textContent = '$0.00';
            }
        }

        if (amount > 0 && amount <= walletUser.unlockedPrincipal && address.length > 5) {
            isValid = true;
        }
    }

    if (modalNetReceive) modalNetReceive.textContent = `$${net.toFixed(2)}`;
    if (confirmWithdrawBtn) confirmWithdrawBtn.disabled = !isValid;
}

if (confirmWithdrawBtn) {
    confirmWithdrawBtn.addEventListener('click', async () => {
        const amount = parseFloat(normalizeEnglishDecimal(withdrawAmountInput.value));
        const destAddr = withdrawAddressInput.value.trim();
        const net = destAddr.startsWith('0x') ? 'BEP20' : 'TRC20';
        const dict = walletI18n[currentLanguage] || walletI18n.en;

        if (!amount || isNaN(amount) || amount <= 0) {
            showToast(dict.errInvalidAmount, true);
            return;
        }

        const maxAvailable = currentWithdrawType === 'profit' ? walletUser.withdrawableProfit : walletUser.unlockedPrincipal;
        if (amount > maxAvailable) {
            showToast(dict.errInsufficientBalance, true);
            return;
        }

        let sessionUser = {};
        try {
            sessionUser = JSON.parse(sessionStorage.getItem('current_user') || localStorage.getItem('current_user') || '{}');
        } catch (e) {
            sessionUser = {};
        }
        const currentUserId = sessionUser.userId || sessionUser.id || localStorage.getItem('user_id') || '';

        const withdrawApiUrl = resolveApiUrl('/api/wallet/withdraw');

        try {
            const res = await fetch(withdrawApiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    userId: currentUserId,
                    type: currentWithdrawType,
                    amount: amount,
                    address: destAddr,
                    network: net
                })
            });

            const data = await res.json();

            if (res.ok && (data.status === 'success' || data.success)) {
                showToast(data.message || dict.withdrawSuccess, false);

                // کسر قطعی و لحظه‌ای مبلغ تسویه‌شده از موجودی در رابط کاربری
                if (currentWithdrawType === 'profit') {
                    walletUser.withdrawableProfit = Math.max(0, walletUser.withdrawableProfit - amount);
                } else {
                    walletUser.unlockedPrincipal = Math.max(0, walletUser.unlockedPrincipal - amount);
                }
                updateWalletBalances();

                withdrawAmountInput.value = '';
                withdrawAddressInput.value = '';
                await fetchWalletOverview();
            } else {
                showToast(data.message || dict.errConnection, true);
            }
        } catch (e) {
            showToast(dict.errConnection, true);
        }
    });
}

function getFilteredTransactions() {
    const type = selectedFilterType;
    const status = selectedFilterStatus;
    const search = txSearchInput ? txSearchInput.value.trim().toLowerCase() : '';

    return transactionData.filter(tx => {
        const matchesType = (type === 'all') || (tx.type === type);
        const matchesStatus = (status === 'all') || (tx.status === status);
        const matchesSearch = !search || String(tx.id).toLowerCase().includes(search);
        return matchesType && matchesStatus && matchesSearch;
    });
}

function renderTransactionsTable() {
    if (!txHistoryTbody) return;
    const dict = walletI18n[currentLanguage] || walletI18n.en;
    const filtered = getFilteredTransactions();
    const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;

    if (currentPage > totalPages) currentPage = totalPages;

    const startIndex = (currentPage - 1) * itemsPerPage;
    const pageItems = filtered.slice(startIndex, startIndex + itemsPerPage);

    txHistoryTbody.innerHTML = '';

    if (pageItems.length === 0) {
        if (noTxMessage) noTxMessage.classList.remove('hidden');
    } else {
        if (noTxMessage) noTxMessage.classList.add('hidden');
        pageItems.forEach(tx => {
            const tr = document.createElement('tr');

            let typeLabel = '';
            let amountClass = 'tx-amount';
            let amountSign = '';

            if (tx.type === 'deposit') {
                typeLabel = dict.typeDeposit;
                amountClass += ' pos';
                amountSign = '+';
            } else if (tx.type === 'withdraw_profit') {
                typeLabel = dict.typeWithdrawProfit;
                amountClass += ' neg';
                amountSign = '-';
            } else {
                typeLabel = dict.typeWithdrawPrincipal;
                amountClass += ' neg';
                amountSign = '-';
            }

            let statusLabel = dict.statusCompleted;
            if (tx.status === 'pending') statusLabel = dict.statusPending;
            if (tx.status === 'rejected') statusLabel = dict.statusRejected;

            tr.innerHTML = `
                <td>
                    <span class="tx-id-badge">
                        ${tx.id}
                        <svg class="tx-copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" onclick="copyTxId('${tx.id}')">
                            <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                        </svg>
                    </span>
                </td>
                <td><span class="tx-type-tag">${typeLabel}</span></td>
                <td><span class="${amountClass}">${amountSign}$${Number(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></td>
                <td><span class="network-chip">${tx.network}</span></td>
                <td><span class="status-badge ${tx.status}">${statusLabel}</span></td>
                <td class="tx-date-cell">${tx.date}</td>
            `;
            txHistoryTbody.appendChild(tr);
        });
    }

    if (paginationInfo) paginationInfo.textContent = dict.pageInfo ? dict.pageInfo.replace('{cur}', currentPage).replace('{total}', totalPages) : `Page ${currentPage}`;
    if (prevPageBtn) prevPageBtn.disabled = currentPage <= 1;
    if (nextPageBtn) nextPageBtn.disabled = currentPage >= totalPages;
}

window.copyTxId = function (txId) {
    navigator.clipboard.writeText(txId).then(() => {
        const dict = walletI18n[currentLanguage] || walletI18n.en;
        showToast(dict.copiedNotice, false);
    });
};

if (txSearchInput) {
    txSearchInput.addEventListener('input', () => { currentPage = 1; renderTransactionsTable(); });
}

if (prevPageBtn) {
    prevPageBtn.addEventListener('click', () => {
        if (currentPage > 1) {
            currentPage--;
            renderTransactionsTable();
        }
    });
}

if (nextPageBtn) {
    nextPageBtn.addEventListener('click', () => {
        const totalPages = Math.ceil(getFilteredTransactions().length / itemsPerPage) || 1;
        if (currentPage < totalPages) {
            currentPage++;
            renderTransactionsTable();
        }
    });
}

document.querySelectorAll('.bottom-nav .nav-item').forEach(link => {
    link.addEventListener('click', function (e) {
        const target = this.getAttribute('data-target');
        if (target === 'wallet') {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            return;
        }
        window.location.href = `${target}.html`;
    }, true);
});

async function fetchWalletOverview() {
    let sessionUser = {};
    try {
        sessionUser = JSON.parse(sessionStorage.getItem('current_user') || localStorage.getItem('current_user') || '{}');
    } catch (e) {
        sessionUser = {};
    }
    const currentUserId = sessionUser.userId || sessionUser.id || localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || '';

    if (!currentUserId) {
        window.location.href = 'index.html';
        return;
    }

    const baseApi = resolveApiUrl('/api/wallet/overview');
    const queryUrl = `${baseApi}?user_id=${encodeURIComponent(currentUserId)}`;

    try {
        const res = await fetch(queryUrl, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'X-User-Id': String(currentUserId)
            },
            credentials: 'include'
        });

        if (res.status === 401) {
            window.location.href = 'index.html';
            return;
        }

        if (res.ok) {
            const data = await res.json();
            if (data.data) {
                const d = data.data;
                walletUser.activeCapital = d.active_capital || 0;
                walletUser.lockedPrincipal = d.locked_principal || 0;
                walletUser.unlockedPrincipal = d.unlocked_principal || 0;
                walletUser.withdrawableProfit = d.withdrawable_profit || 0;
                walletUser.daysSinceLastAction = d.days_since_last_action || 0;

                if (Array.isArray(d.transactions)) {
                    transactionData = d.transactions;
                }
            }
        }
    } catch (e) {
        console.warn('Wallet fetch notice:', e);
    }

    renderWithdrawRulesMatrix();
    updateWalletBalances();
    calculateWithdrawal();
    renderTransactionsTable();
}

async function initWalletPage() {
    setLanguage(currentLanguage);

    const urlParams = new URLSearchParams(window.location.search);
    const actionParam = urlParams.get('action');
    if (actionParam === 'withdraw') {
        showWithdrawTab();
    } else if (actionParam === 'deposit') {
        showDepositTab();
    } else {
        currentActiveTab = null;
        if (tabSwitchDeposit) tabSwitchDeposit.classList.remove('active');
        if (tabSwitchWithdraw) tabSwitchWithdraw.classList.remove('active');
        if (panelDeposit) panelDeposit.classList.add('hidden');
        if (panelWithdraw) panelWithdraw.classList.add('hidden');
        if (panelPlaceholder) panelPlaceholder.classList.remove('hidden');
    }

    try {
        const statusUrl = resolveApiUrl('/api/user_status');
        const userRes = await fetch(statusUrl, {
            method: 'GET',
            credentials: 'include'
        });
        if (userRes.ok) {
            const data = await userRes.json();
            const u = data.user || data.data;
            if (u) {
                walletUser.role = u.role || 'user';
                if (walletUser.role === 'admin' && adminPanelBtn) {
                    adminPanelBtn.classList.remove('hidden');
                    adminPanelBtn.addEventListener('click', () => {
                        window.location.href = 'admin.html';
                    });
                }
            }
        }
    } catch (e) {
        console.warn('Admin check notice:', e);
    }

    await fetchWalletOverview();
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWalletPage);
} else {
    initWalletPage();
}

window.addEventListener('pageshow', () => {
    setLanguage(currentLanguage);
    fetchWalletOverview();
});