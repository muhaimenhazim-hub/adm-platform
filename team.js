/**
 * ==============================================================================
 * ADM Platform - Team & Network Module
 * File: team.js (Connected to /api/team/data - 100% Real Live Database Data)
 * ==============================================================================
 */

(function () {
  'use strict';

  function resolveApiUrl(endpoint) {
    if (window.APP_CONFIG && typeof window.APP_CONFIG.getApiUrl === 'function') {
      return window.APP_CONFIG.getApiUrl(endpoint);
    }
    return endpoint;
  }

  const translations = {
    fa: {
      admin_panel: "پنل ادمین",
      total_network_earnings: "مجموع پاداش کل شبکه",
      from_last_month: "نسبت به ماه قبل",
      today_referral_income: "پاداش امروز از شبکه",
      total_team_members: "تعداد کل اعضای تیم",
      active_team_members: "تعداد اعضای فعال تیم",
      rules_title: "قوانین و محاسبات مالی پاداش و کارمزد شبکه",
      direct_deposit_bonus_title: "پاداش معرفی اولیه (۳ سطح - فقط تخصیص اول)",
      direct_deposit_bonus_desc: "این پاداش تنها در زمان نخستین تخصیص عضو جدید تعلق می‌گیرد (عملیات بعدی فاقد پاداش معرفی هستند):",
      daily_profit_comm_title: "کارمزد روزانه از عملکرد تیم (۵ سطح)",
      daily_profit_comm_desc: "بر مبنای شاخص عملکرد خالص ثبت‌شده اعضای شبکه در سیستم محاسبه می‌گردد:",
      generations_breakdown_title: "آمار تفکیکی ۵ سطح زیرمجموعه",
      gen_1: "سطح اول",
      gen_2: "سطح دوم",
      gen_3: "سطح سوم",
      gen_4: "سطح چهارم",
      gen_5: "سطح پنجم",
      lvl_1_tag: "L1 (سطح ۱)",
      lvl_2_tag: "L2 (سطح ۲)",
      lvl_3_tag: "L3 (سطح ۳)",
      gen_l1_opt: "سطح L1",
      gen_l2_opt: "سطح L2",
      gen_l3_opt: "سطح L3",
      gen_l4_opt: "سطح L4",
      gen_l5_opt: "سطح L5",
      gen_total_members: "کل اعضای این سطح:",
      gen_active_members: "اعضای فعال (سرمایه‌گذاری‌کرده):",
      gen_inactive_members: "اعضای غیرفعال (سرمایه‌گذاری‌نکرده):",
      col_gen_member_name: "نام عضو تیم",
      col_gen_member_contact: "ایمیل یا شماره",
      col_gen_reg_time: "زمان ثبت‌نام",
      col_gen_invest_time: "زمان سرمایه‌گذاری",
      col_gen_active_cap: "سرمایه‌گذاری فعال (USDT)",
      no_gen_members: "هیچ عضوی در این سطح یافت نشد.",
      network_tx_title: "ریز تراکنش‌ها و تاریخچه پاداش‌های شبکه",
      live_sync: "همگام‌سازی لحظه‌ای",
      search_member_placeholder: "جستجو با نام، ایمیل یا موبایل...",
      all_generations: "همه سطوح (L1 - L5)",
      all_types: "همه انواع پاداش",
      type_direct: "پاداش تخصیص اولیه",
      type_daily: "کارمزد عملکرد شبکه",
      col_member_info: "عضو تیم (نام / ایمیل / موبایل)",
      col_gen: "سطح",
      col_type: "نوع پاداش",
      col_capital_calc: "موجودی عضو / مبنای محاسبه",
      col_rate_earned: "درصد اعمال‌شده",
      col_amount: "مبلغ دریافتی (USDT)",
      col_date: "تاریخ و ساعت",
      nav_home: "داشبورد",
      nav_invest: "شاخص‌ها",
      nav_team: "تیم و شبکه",
      nav_wallet: "کیف‌پول",
      nav_profile: "پروفایل",
      cap_triggered_tag: "قانون سقف اعمال شد",
      profit_prefix: "شاخص:",
      no_results: "هیچ رکوردی در شبکه یافت نشد.",
      error_network: "خطا در برقراری ارتباط با سرور پلتفرم.",
      error_occurred: "خطایی رخ داده است. لطفاً مجدداً تلاش نمایید.",
      invite_link_title: "لینک دعوت اختصاصی شما",
      copy_invite_link: "کپی لینک",
      invite_copied: "لینک دعوت شما با موفقیت کپی شد!",
      invite_share_text: "با لینک دعوت اختصاصی من در پلتفرم ADM عضو شوید:",
      invite_copied_open_social: "لینک دعوت کپی شد! می‌توانید در {app} به اشتراک بگذارید.",
      invite_loading_wait: "در حال دریافت لینک دعوت اختصاصی شما...",
      ledger_toggle_show: "مشاهده",
      ledger_toggle_hide: "بستن"
    },

    en: {
      admin_panel: "Admin Panel",
      total_network_earnings: "Total Network Rewards",
      from_last_month: "vs last month",
      today_referral_income: "Today's Referral Income",
      total_team_members: "Total Team Members",
      active_team_members: "Active Team Members",
      rules_title: "Financial Rules & Referral Calculation Standards",
      direct_deposit_bonus_title: "Initial Allocation Bonus (3 Levels - First Allocation Only)",
      direct_deposit_bonus_desc: "Granted once upon the new member's initial allocation:",
      daily_profit_comm_title: "Performance Commission (5 Levels - Periodic)",
      daily_profit_comm_desc: "Calculated periodically based on verified net metrics across downline levels:",
      generations_breakdown_title: "5 Levels Breakdown & Analytics",
      gen_1: "Level 1",
      gen_2: "Level 2",
      gen_3: "Level 3",
      gen_4: "Level 4",
      gen_5: "Level 5",
      lvl_1_tag: "L1 (Level 1)",
      lvl_2_tag: "L2 (Level 2)",
      lvl_3_tag: "L3 (Level 3)",
      gen_l1_opt: "Level L1",
      gen_l2_opt: "Level L2",
      gen_l3_opt: "Level L3",
      gen_l4_opt: "Level L4",
      gen_l5_opt: "Level L5",
      gen_total_members: "Total Members:",
      gen_active_members: "Active (Invested):",
      gen_inactive_members: "Inactive (Not Invested):",
      col_gen_member_name: "Member Name",
      col_gen_member_contact: "Email or Phone",
      col_gen_reg_time: "Registration Time",
      col_gen_invest_time: "Investment Time",
      col_gen_active_cap: "Active Investment (USDT)",
      no_gen_members: "No members found in this level.",
      network_tx_title: "Network Transactions & Reward Ledger",
      live_sync: "Live Synchronized",
      search_member_placeholder: "Search by Name, Email or Phone...",
      all_generations: "All Levels (L1 - L5)",
      all_types: "All Reward Types",
      type_direct: "Initial Allocation Bonus",
      type_daily: "Performance Commission",
      col_member_info: "Team Member (Name / Email / Phone)",
      col_gen: "Level",
      col_type: "Reward Type",
      col_capital_calc: "Member Balance / Basis",
      col_rate_earned: "Applied Rate",
      col_amount: "Amount Earned (USDT)",
      col_date: "Date & Time",
      nav_home: "Dashboard",
      nav_invest: "Performance",
      nav_team: "Team",
      nav_wallet: "Wallet",
      nav_profile: "Profile",
      cap_triggered_tag: "Cap Applied",
      profit_prefix: "Rate:",
      no_results: "No team records found.",
      error_network: "Network connection error with backend server.",
      error_occurred: "An error occurred. Please try again.",
      invite_link_title: "Your Personal Invitation Link",
      copy_invite_link: "Copy Link",
      invite_copied: "Your invitation link has been copied!",
      invite_share_text: "Join me on ADM Platform using my personal invitation link:",
      invite_copied_open_social: "Invite link copied! Ready to share on {app}.",
      invite_loading_wait: "Loading your personal invitation link...",
      ledger_toggle_show: "Show",
      ledger_toggle_hide: "Hide"
    },

    fr: {
      admin_panel: "Panneau d'admin",
      total_network_earnings: "Gains totaux du réseau",
      from_last_month: "par rapport au mois dernier",
      today_referral_income: "Revenus du réseau aujourd'hui",
      total_team_members: "Membres totaux de l'équipe",
      active_team_members: "Membres actifs de l'équipe",
      rules_title: "Règles financières et normes de calcul",
      direct_deposit_bonus_title: "Bonus d'allocation initiale (3 Niveaux)",
      direct_deposit_bonus_desc: "Accordé lors de la première allocation du nouveau membre :",
      daily_profit_comm_title: "Commission de performance (5 Niveaux)",
      daily_profit_comm_desc: "Calculée périodiquement selon les indicateurs du réseau :",
      generations_breakdown_title: "Analyse détaillée des 5 niveaux",
      gen_1: "Niveau 1",
      gen_2: "Niveau 2",
      gen_3: "Niveau 3",
      gen_4: "Niveau 4",
      gen_5: "Niveau 5",
      lvl_1_tag: "L1 (Niv 1)",
      lvl_2_tag: "L2 (Niv 2)",
      lvl_3_tag: "L3 (Niv 3)",
      gen_l1_opt: "Niveau L1",
      gen_l2_opt: "Niveau L2",
      gen_l3_opt: "Niveau L3",
      gen_l4_opt: "Niveau L4",
      gen_l5_opt: "Niveau L5",
      gen_total_members: "Total des membres :",
      gen_active_members: "Actifs (Investi) :",
      gen_inactive_members: "Inactifs (Non investi) :",
      col_gen_member_name: "Nom du membre",
      col_gen_member_contact: "E-mail ou téléphone",
      col_gen_reg_time: "Date d'inscription",
      col_gen_invest_time: "Date d'investissement",
      col_gen_active_cap: "Investissement actif (USDT)",
      no_gen_members: "Aucun membre trouvé à ce niveau.",
      network_tx_title: "Grand livre des transactions du réseau",
      live_sync: "Synchronisé en direct",
      search_member_placeholder: "Nom, e-mail ou téléphone...",
      all_generations: "Tous les niveaux (L1 - L5)",
      all_types: "Tous les types",
      type_direct: "Bonus d'allocation initiale",
      type_daily: "Commission de performance",
      col_member_info: "Membre (Nom / E-mail / Téléphone)",
      col_gen: "Niveau",
      col_type: "Type de récompense",
      col_capital_calc: "Solde / Base de calcul",
      col_rate_earned: "Taux appliqué",
      col_amount: "Montant reçu (USDT)",
      col_date: "Date et heure",
      nav_home: "Tableau de bord",
      nav_invest: "Performance",
      nav_team: "Équipe",
      nav_wallet: "Portefeuille",
      nav_profile: "Profil",
      cap_triggered_tag: "Plafond appliqué",
      profit_prefix: "Taux :",
      no_results: "Aucun enregistrement trouvé.",
      error_network: "Erreur de connexion au serveur.",
      error_occurred: "Une erreur est survenue. Veuillez réessayer.",
      invite_link_title: "Votre lien d'invitation personnel",
      copy_invite_link: "Copier le lien",
      invite_copied: "Votre lien d'invitation a été copié !",
      invite_share_text: "Rejoignez-moi sur ADM Platform avec mon lien d'invitation :",
      invite_copied_open_social: "Lien copié ! Prêt à partager sur {app}.",
      invite_loading_wait: "Chargement de votre lien d'invitation...",
      ledger_toggle_show: "Afficher",
      ledger_toggle_hide: "Masquer"
    },

    ru: {
      admin_panel: "Панель админа",
      total_network_earnings: "Всего вознаграждений сети",
      from_last_month: "к прошлому месяцу",
      today_referral_income: "Доход сети сегодня",
      total_team_members: "Всего участников сети",
      active_team_members: "Активные участники команды",
      rules_title: "Финансовые правила и регламент расчетов сети",
      direct_deposit_bonus_title: "Бонус за начальное распределение (3 уровня)",
      direct_deposit_bonus_desc: "Выплачивается при первом распределении нового участника :",
      daily_profit_comm_title: "Комиссия за показатели сети (5 уровней)",
      daily_profit_comm_desc: "Периодически рассчитывается на основе показателей партнеров:",
      generations_breakdown_title: "Аналитика по 5 уровням структуры",
      gen_1: "1-й уровень",
      gen_2: "2-й уровень",
      gen_3: "3-й уровень",
      gen_4: "4-й уровень",
      gen_5: "5-й уровень",
      lvl_1_tag: "L1 (Ур 1)",
      lvl_2_tag: "L2 (Ур 2)",
      lvl_3_tag: "L3 (Ур 3)",
      gen_l1_opt: "Уровень L1",
      gen_l2_opt: "Уровень L2",
      gen_l3_opt: "Уровень L3",
      gen_l4_opt: "Уровень L4",
      gen_l5_opt: "Уровень L5",
      gen_total_members: "Всего участников:",
      gen_active_members: "Активные (Инвестировали):",
      gen_inactive_members: "Неактивные (Без инвестиций):",
      col_gen_member_name: "Имя участника",
      col_gen_member_contact: "Email или телефон",
      col_gen_reg_time: "Время регистрации",
      col_gen_invest_time: "Время инвестирования",
      col_gen_active_cap: "Активные инвестиции (USDT)",
      no_gen_members: "На этом уровне участников не найдено.",
      network_tx_title: "История транзакций партнерской сети",
      live_sync: "Онлайн синхронизация",
      search_member_placeholder: "Поиск по имени, email или тел...",
      all_generations: "Все уровни (L1 - L5)",
      all_types: "Все типы начислений",
      type_direct: "Бонус за начальное распределение",
      type_daily: "Комиссия за показатели",
      col_member_info: "Партнер (Имя / Email / Телефон)",
      col_gen: "Уровень",
      col_type: "Тип",
      col_capital_calc: "Баланс / База расчета",
      col_rate_earned: "Ставка",
      col_amount: "Начислено (USDT)",
      col_date: "Дата и время",
      nav_home: "Главная",
      nav_invest: "Показатели",
      nav_team: "Команда",
      nav_wallet: "Кошелек",
      nav_profile: "Профиль",
      cap_triggered_tag: "Сработал лимит",
      profit_prefix: "Показатель:",
      no_results: "Данные не найдены.",
      error_network: "Ошибка подключения к серверу.",
      error_occurred: "Произошла ошибка. Пожалуйста, попробуйте еще раз.",
      invite_link_title: "Ваша персональная ссылка-приглашение",
      copy_invite_link: "Копировать",
      invite_copied: "Ваша ссылка-приглашение скопирована!",
      invite_share_text: "Присоединяйтесь к ADM Platform по моей персональной ссылке:",
      invite_copied_open_social: "Ссылка скопирована! Можно поделиться в {app}.",
      invite_loading_wait: "Загрузка вашей ссылки-приглашения...",
      ledger_toggle_show: "Показать",
      ledger_toggle_hide: "Скрыть"
    },

    ar: {
      admin_panel: "لوحة المسؤول",
      total_network_earnings: "إجمالي مكافآت الشبكة",
      from_last_month: "مقارنة بالشهر الماضي",
      today_referral_income: "أرباح الشبكة اليوم",
      total_team_members: "إجمالي أعضاء الفريق",
      active_team_members: "أعضاء الفريق النشطون",
      rules_title: "قواعد الحسابات المالية لشبكة الإحالة",
      direct_deposit_bonus_title: "مكافأة التخصيص الأول (۳ أجيال - لمرة واحدة)",
      direct_deposit_bonus_desc: "تُمنح عند قيام العضو الجديد بتخصيصه الأول :",
      daily_profit_comm_title: "عمولة أداء الشبكة (۵ أجيال)",
      daily_profit_comm_desc: "تُصرف بناءً على مؤشرات الأداء الصافية لفريق العمل:",
      generations_breakdown_title: "تحليل وتفصيل أجيال الشبكة الـ ۵",
      gen_1: "الجيل الأول",
      gen_2: "الجيل الثاني",
      gen_3: "الجيل الثالث",
      gen_4: "الجيل الرابع",
      gen_5: "الجيل الخامس",
      lvl_1_tag: "L1 (الجيل ۱)",
      lvl_2_tag: "L2 (الجيل ۲)",
      lvl_3_tag: "L3 (الجيل ۳)",
      gen_l1_opt: "الجيل L1",
      gen_l2_opt: "الجيل L2",
      gen_l3_opt: "الجيل L3",
      gen_l4_opt: "الجيل L4",
      gen_l5_opt: "الجيل L5",
      gen_total_members: "إجمالي الأعضاء:",
      gen_active_members: "النشطون (المستثمرون):",
      gen_inactive_members: "غير النشطين (غير المستثمرين):",
      col_gen_member_name: "اسم العضو",
      col_gen_member_contact: "البريد أو الهاتف",
      col_gen_reg_time: "وقت التسجيل",
      col_gen_invest_time: "وقت الاستثمار",
      col_gen_active_cap: "الاستثمار النشط (USDT)",
      no_gen_members: "لا يوجد أعضاء في هذا المستوى.",
      network_tx_title: "سجل حركات وعمولات الشبكة",
      live_sync: "مزامنة مباشرة",
      search_member_placeholder: "البحث بالاسم، البريد أو الهاتف...",
      all_generations: "جميع الأجيال (L1 - L5)",
      all_types: "جميع أنواع المكافآت",
      type_direct: "مكافأة التخصيص الأول",
      type_daily: "عمولة أداء الشبكة",
      col_member_info: "عضو الفريق (الاسم / البريد / الهاتف)",
      col_gen: "الجيل",
      col_type: "النوع",
      col_capital_calc: "الرصيد / أساس الاحتساب",
      col_rate_earned: "النسبة",
      col_amount: "المبلغ (USDT)",
      col_date: "التاريخ والوقت",
      nav_home: "الرئيسية",
      nav_invest: "المؤشرات",
      nav_team: "الفريق",
      nav_wallet: "المحفظة",
      nav_profile: "الملف الشخصي",
      cap_triggered_tag: "تم تطبيق السقف",
      profit_prefix: "المعدل:",
      no_results: "لا توجد سجلات مطابقة.",
      error_network: "خطأ في الاتصال بالخادم.",
      error_occurred: "حدث خطأ. يرجى المحاولة مرة أخرى.",
      invite_link_title: "رابط الدعوة الخاص بك",
      copy_invite_link: "نسخ الرابط",
      invite_copied: "تم نسخ رابط الدعوة الخاص بك بنجاح!",
      invite_share_text: "انضم إليّ في منصة ADM عبر رابط الدعوة الخاص بي:",
      invite_copied_open_social: "تم نسخ الرابط! يمكنك مشاركته الآن عبر {app}.",
      invite_loading_wait: "جاري تحميل رابط الدعوة الخاص بك...",
      ledger_toggle_show: "عرض",
      ledger_toggle_hide: "إخفاء"
    }
  };

  const langNames = {
    en: "English",
    fr: "Français",
    ru: "Русский",
    ar: "العربية",
    fa: "فارسی"
  };

  let serverGenerationsData = {
    L1: { members: 0, activeMembers: 0, inactiveMembers: 0, membersList: [] },
    L2: { members: 0, activeMembers: 0, inactiveMembers: 0, membersList: [] },
    L3: { members: 0, activeMembers: 0, inactiveMembers: 0, membersList: [] },
    L4: { members: 0, activeMembers: 0, inactiveMembers: 0, membersList: [] },
    L5: { members: 0, activeMembers: 0, inactiveMembers: 0, membersList: [] }
  };

  let serverTransactionsData = [];
  let isLeaderEligible = true;
  let isReleasedToday = false;
  let currentTrendPct = '0.0%';

  let currentLang = localStorage.getItem('platform_lang') || 'en';
  if (!translations[currentLang]) currentLang = 'en';

  let activeGenerationTab = null;
  let activeGenMemberFilter = "ALL";
  let currentFilterGen = "ALL";
  let currentFilterType = "ALL";
  let currentUserInviteLink = "";
  let isLedgerOpen = false;
  let currentLedgerPage = 1;
  const LEDGER_PAGE_SIZE = 10;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function closeAllDropdowns(exceptMenu = null) {
    const langMenu = document.getElementById('langMenu');
    const langDropdownWrapper = document.getElementById('langDropdownWrapper');
    const menuDropdownGen = document.getElementById('menuDropdownGen');
    const dropdownGenWrapper = document.getElementById('dropdownGenWrapper');
    const menuDropdownType = document.getElementById('menuDropdownType');
    const dropdownTypeWrapper = document.getElementById('dropdownTypeWrapper');

    if (langMenu && langMenu !== exceptMenu) {
      langMenu.classList.remove('show');
      if (langDropdownWrapper) langDropdownWrapper.classList.remove('open');
    }
    if (menuDropdownGen && menuDropdownGen !== exceptMenu) {
      menuDropdownGen.classList.remove('show');
      if (dropdownGenWrapper) dropdownGenWrapper.classList.remove('open');
    }
    if (menuDropdownType && menuDropdownType !== exceptMenu) {
      menuDropdownType.classList.remove('show');
      if (dropdownTypeWrapper) dropdownTypeWrapper.classList.remove('open');
    }
  }

  function updateFilterDropdownLabels() {
    const t = translations[currentLang] || translations.en;
    const selectedGenLabel = document.getElementById('selectedGenLabel');
    const selectedTypeLabel = document.getElementById('selectedTypeLabel');

    if (selectedGenLabel) {
      if (currentFilterGen === "ALL") {
        selectedGenLabel.textContent = t.all_generations;
      } else {
        selectedGenLabel.textContent = t[`gen_${currentFilterGen.toLowerCase()}_opt`] || currentFilterGen;
      }
    }
    if (selectedTypeLabel) {
      if (currentFilterType === "ALL") {
        selectedTypeLabel.textContent = t.all_types;
      } else if (currentFilterType === "DIRECT") {
        selectedTypeLabel.textContent = t.type_direct;
      } else if (currentFilterType === "DAILY") {
        selectedTypeLabel.textContent = t.type_daily;
      }
    }
  }

  function renderGenerationsTab(genKey) {
    activeGenerationTab = genKey;
    const genDetailsWrapper = document.getElementById('genDetailsWrapper');

    document.querySelectorAll('.b-tab-btn').forEach(btn => {
      btn.classList.toggle('active', Boolean(genKey) && btn.getAttribute('data-gen') === genKey);
    });

    if (!genKey) {
      if (genDetailsWrapper) genDetailsWrapper.classList.add('hidden');
      return;
    }

    if (genDetailsWrapper) genDetailsWrapper.classList.remove('hidden');

    const data = serverGenerationsData[genKey] || { members: 0, activeMembers: 0, inactiveMembers: 0, membersList: [] };

    const genTotalMembersCount = document.getElementById('genTotalMembersCount');
    const genActiveMembersCount = document.getElementById('genActiveMembersCount');
    const genInactiveMembersCount = document.getElementById('genInactiveMembersCount');
    const genMembersTableBody = document.getElementById('genMembersTableBody');

    const totalCount = Number(data.members) || 0;
    const activeCount = Number(data.activeMembers) || 0;
    const inactiveCount = (data.inactiveMembers !== undefined) ? Number(data.inactiveMembers) : Math.max(0, totalCount - activeCount);

    if (genTotalMembersCount) genTotalMembersCount.textContent = totalCount;
    if (genActiveMembersCount) genActiveMembersCount.textContent = activeCount;
    if (genInactiveMembersCount) genInactiveMembersCount.textContent = inactiveCount;

    document.querySelectorAll('#genSummaryFilterBar .gen-summary-item').forEach(card => {
      card.classList.toggle('active', card.getAttribute('data-member-filter') === activeGenMemberFilter);
    });

    if (!genMembersTableBody) return;
    const t = translations[currentLang] || translations.en;
    const membersList = Array.isArray(data.membersList) ? data.membersList : [];
    const filteredMembers = membersList.filter(m => {
      if (activeGenMemberFilter === 'ACTIVE') return Boolean(m.isActive);
      if (activeGenMemberFilter === 'INACTIVE') return !m.isActive;
      return true;
    });

    genMembersTableBody.innerHTML = '';

    if (filteredMembers.length === 0) {
      genMembersTableBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; color: var(--text-secondary); padding: 28px;">
            ${t.no_gen_members}
          </td>
        </tr>`;
      return;
    }

    filteredMembers.forEach(m => {
      const tr = document.createElement('tr');
      const capVal = Number(m.activeCapital || 0);
      const capClass = m.isActive ? 'text-success' : 'text-muted';

      tr.innerHTML = `
        <td><strong class="user-name-title">${escapeHtml(m.username || 'Member')}</strong></td>
        <td style="direction: ltr; text-align: start;">${escapeHtml(m.contact || '-')}</td>
        <td class="text-muted" style="direction: ltr; text-align: start;">${escapeHtml(m.registeredAt || '---')}</td>
        <td class="text-muted" style="direction: ltr; text-align: start;">${escapeHtml(m.investedAt || '---')}</td>
        <td><strong class="${capClass}">${capVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT</strong></td>
      `;

      genMembersTableBody.appendChild(tr);
    });
  }

  function renderLedgerPagination(totalItems, totalPages) {
    const cluster = document.getElementById('ledgerPaginationCluster');
    if (!cluster) return;
    cluster.innerHTML = '';

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.className = 'pg-icon-btn';
    prevBtn.innerHTML = '&laquo;';
    prevBtn.disabled = (currentLedgerPage <= 1 || totalItems === 0);
    prevBtn.onclick = () => {
      if (currentLedgerPage > 1) {
        currentLedgerPage--;
        renderTable();
      }
    };
    cluster.appendChild(prevBtn);

    if (totalItems === 0) {
      const p1 = document.createElement('button');
      p1.type = 'button';
      p1.className = 'pg-digit-btn active';
      p1.textContent = '1';
      cluster.appendChild(p1);
    } else {
      const pages = [];
      if (totalPages <= 7) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        pages.push(1);
        if (currentLedgerPage > 3) pages.push('...');
        const startP = Math.max(2, currentLedgerPage - 1);
        const endP = Math.min(totalPages - 1, currentLedgerPage + 1);
        for (let i = startP; i <= endP; i++) pages.push(i);
        if (currentLedgerPage < totalPages - 2) pages.push('...');
        pages.push(totalPages);
      }

      pages.forEach(p => {
        if (p === '...') {
          const dots = document.createElement('span');
          dots.className = 'pg-ellipsis';
          dots.textContent = '...';
          cluster.appendChild(dots);
        } else {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `pg-digit-btn${p === currentLedgerPage ? ' active' : ''}`;
          btn.textContent = String(p);
          btn.onclick = () => {
            if (currentLedgerPage !== p) {
              currentLedgerPage = p;
              renderTable();
            }
          };
          cluster.appendChild(btn);
        }
      });
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = 'pg-icon-btn';
    nextBtn.innerHTML = '&raquo;';
    nextBtn.disabled = (currentLedgerPage >= totalPages || totalItems === 0);
    nextBtn.onclick = () => {
      if (currentLedgerPage < totalPages) {
        currentLedgerPage++;
        renderTable();
      }
    };
    cluster.appendChild(nextBtn);
  }

  function renderTable() {
    const transactionsTableBody = document.getElementById('transactionsTableBody');
    if (!transactionsTableBody) return;

    const memberSearchInput = document.getElementById('memberSearchInput');
    const searchTerm = memberSearchInput ? memberSearchInput.value.trim().toLowerCase() : '';
    const t = translations[currentLang] || translations.en;

    const filtered = serverTransactionsData.filter(tx => {
      const matchSearch =
        (tx.userId && tx.userId.toLowerCase().includes(searchTerm)) ||
        (tx.fullName && tx.fullName.toLowerCase().includes(searchTerm)) ||
        (tx.email && tx.email.toLowerCase().includes(searchTerm)) ||
        (tx.phone && tx.phone.toLowerCase().includes(searchTerm));

      const matchGen = (currentFilterGen === 'ALL') || (tx.gen === currentFilterGen);
      const matchType = (currentFilterType === 'ALL') || (tx.type === currentFilterType);
      return matchSearch && matchGen && matchType;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / LEDGER_PAGE_SIZE));
    if (currentLedgerPage > totalPages) currentLedgerPage = totalPages;
    if (currentLedgerPage < 1) currentLedgerPage = 1;

    transactionsTableBody.innerHTML = '';

    if (filtered.length === 0) {
      transactionsTableBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-secondary); padding: 36px;">
            ${t.no_results}
          </td>
        </tr>`;
      renderLedgerPagination(0, 1);
      return;
    }

    const startIdx = (currentLedgerPage - 1) * LEDGER_PAGE_SIZE;
    const pageRows = filtered.slice(startIdx, startIdx + LEDGER_PAGE_SIZE);

    pageRows.forEach(tx => {
      const tr = document.createElement('tr');
      const isDirect = tx.type === 'DIRECT';
      const typeBadgeClass = isDirect ? 'direct' : 'daily';
      const typeText = isDirect ? t.type_direct : t.type_daily;

      const capTagHtml = tx.isCapped
        ? `<span class="cap-tag-alert">\u26a0\ufe0f ${t.cap_triggered_tag}</span>`
        : '';

      const capitalDisplay = isDirect
        ? `${tx.memberCapital.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`
        : `${t.profit_prefix} ${tx.memberDailyProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;

      tr.innerHTML = `
        <td>
          <div class="user-info-cell">
            <span class="user-name-title">${tx.fullName}</span>
            <span class="user-sub-details">${tx.email} &bull; ${tx.phone} (${tx.userId})</span>
          </div>
        </td>
        <td><span class="table-badge-gen">${tx.gen}</span></td>
        <td><span class="table-badge-type ${typeBadgeClass}">${typeText}</span></td>
        <td>
          <div class="basis-group">
            <span>${capitalDisplay}</span>
            ${capTagHtml}
          </div>
        </td>
        <td><span class="text-warning">${tx.appliedRate}</span></td>
        <td><strong class="text-success">+${tx.amount.toFixed(2)}</strong></td>
        <td class="text-muted" style="direction: ltr; text-align: end;">${tx.timestamp}</td>
      `;

      transactionsTableBody.appendChild(tr);
    });

    renderLedgerPagination(filtered.length, totalPages);
  }

  function applyLanguage(lang) {
    if (!translations[lang]) lang = 'en';
    currentLang = lang;
    localStorage.setItem('platform_lang', lang);

    const isRtl = (lang === 'fa' || lang === 'ar');
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';

    const currentLangLabel = document.getElementById('currentLangLabel');
    if (currentLangLabel) {
      currentLangLabel.textContent = langNames[lang];
    }

    document.querySelectorAll('#langMenu li').forEach(li => {
      li.classList.toggle('active', li.getAttribute('data-lang') === lang);
    });

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      if (translations[lang] && translations[lang][key]) {
        el.textContent = translations[lang][key];
      }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      const key = el.getAttribute('data-i18n-placeholder');
      if (translations[lang] && translations[lang][key]) {
        el.placeholder = translations[lang][key];
      }
    });

    const trendLabel = document.getElementById('trendLabel');
    if (trendLabel) {
      const t = translations[lang] || translations.en;
      trendLabel.innerHTML = `${escapeHtml(currentTrendPct)} <span data-i18n="from_last_month">${escapeHtml(t.from_last_month)}</span>`;
    }

    updateFilterDropdownLabels();
    renderGenerationsTab(activeGenerationTab);
    renderTable();
    const ledgerToggleLabel = document.getElementById('ledgerToggleLabel');
    if (ledgerToggleLabel) {
      const t = translations[lang] || translations.en;
      ledgerToggleLabel.textContent = isLedgerOpen ? t.ledger_toggle_hide : t.ledger_toggle_show;
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const toastNotification = document.getElementById('toastNotification');
    const toastMessage = document.getElementById('toastMessage');
    if (!toastNotification || !toastMessage) return;

    toastMessage.textContent = msg || '';
    toastNotification.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotification.classList.remove('show');
    }, 2500);
  }

  async function fetchTeamData() {
    let sessionUser = {};
    try {
      sessionUser = JSON.parse(sessionStorage.getItem('current_user') || localStorage.getItem('current_user') || '{}');
    } catch (e) {
      sessionUser = {};
    }
    const currentUserId = sessionUser.userId || sessionUser.id || localStorage.getItem('user_id') || '';
    
    const baseApi = resolveApiUrl('/api/team/data');
    const queryUrl = currentUserId ? `${baseApi}?user_id=${encodeURIComponent(currentUserId)}` : baseApi;
    const t = translations[currentLang] || translations.en;

    try {
      const res = await fetch(queryUrl, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': String(currentUserId)
        },
        credentials: 'include'
      });

      if (!res.ok) {
        throw new Error('Network response not ok');
      }

      const json = await res.json();
      if (json.status === 'success' && json.data) {
        const d = json.data;

        const role = (d.user && d.user.role) ? d.user.role : (localStorage.getItem('user_role') || 'user');
        const userRefCode = (d.user && d.user.referral_code) ? String(d.user.referral_code).trim() : '';
        currentUserInviteLink = userRefCode ? `${window.location.origin}/index.html?ref=${userRefCode}` : '';
        const teamInviteInput = document.getElementById('teamInviteLinkInput');
        if (teamInviteInput) {
          teamInviteInput.value = currentUserInviteLink;
        }
        localStorage.setItem('user_role', role);
        const adminBadgeBtn = document.getElementById('adminBadgeBtn');
        if (adminBadgeBtn) {
          if (role === 'admin') adminBadgeBtn.classList.remove('hidden');
          else adminBadgeBtn.classList.add('hidden');
        }

        if (d.stats) {
          isLeaderEligible = Boolean(d.stats.is_eligible);
          isReleasedToday = Boolean(d.stats.is_released !== undefined ? d.stats.is_released : d.stats.isReleased);
          currentTrendPct = d.stats.trend_pct || '0.0%';

          const totalNetworkEarnings = document.getElementById('totalNetworkEarnings');
          const todayReferralIncome = document.getElementById('todayReferralIncome');
          const totalTeamMembers = document.getElementById('totalTeamMembers');
          const activeTeamMembers = document.getElementById('activeTeamMembers');

          if (totalNetworkEarnings) {
            totalNetworkEarnings.textContent = (Number(d.stats.total_network_earnings) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }

          if (todayReferralIncome) {
            const todayInc = Number(d.stats.today_referral_income) || 0;
            if (!isLeaderEligible || todayInc <= 0) {
              todayReferralIncome.textContent = '0.00';
            } else {
              todayReferralIncome.textContent = `+${todayInc.toFixed(2)}`;
            }
          }

          if (totalTeamMembers) totalTeamMembers.textContent = d.stats.total_team_members || 0;
          if (activeTeamMembers) activeTeamMembers.textContent = d.stats.total_active_members || 0;
        }

        if (d.generations) serverGenerationsData = d.generations;
        if (d.transactions) serverTransactionsData = d.transactions;
        const ledgerTxCountEl = document.getElementById('ledgerTxCount');
        if (ledgerTxCountEl) {
          ledgerTxCountEl.textContent = `(${Array.isArray(serverTransactionsData) ? serverTransactionsData.length : 0})`;
        }

        applyLanguage(currentLang);
      }
    } catch (err) {
      console.warn("fetchTeamData notice:", err);
      applyLanguage(currentLang);
      showToast(t.error_network);
    }
  }

  function bindInteractiveEvents() {
    const userRole = localStorage.getItem('user_role') || 'user';
    const adminBadgeBtn = document.getElementById('adminBadgeBtn');
    if (adminBadgeBtn && userRole === 'admin') {
      adminBadgeBtn.classList.remove('hidden');
    }

    const langDropdownWrapper = document.getElementById('langDropdownWrapper');
    const langToggleBtn = document.getElementById('langToggleBtn');
    const langMenu = document.getElementById('langMenu');

    if (langToggleBtn && langMenu) {
      langToggleBtn.onclick = (e) => {
        e.stopPropagation();
        closeAllDropdowns(langMenu);
        langMenu.classList.toggle('show');
        if (langDropdownWrapper) langDropdownWrapper.classList.toggle('open');
      };

      langMenu.querySelectorAll('li').forEach(li => {
        li.onclick = () => {
          applyLanguage(li.getAttribute('data-lang'));
          langMenu.classList.remove('show');
          if (langDropdownWrapper) langDropdownWrapper.classList.remove('open');
        };
      });
    }

    const genTabsNav = document.getElementById('genTabsNav');
    if (genTabsNav) {
      genTabsNav.querySelectorAll('.b-tab-btn').forEach(btn => {
        btn.onclick = () => {
          const clickedGen = btn.getAttribute('data-gen');
          if (activeGenerationTab === clickedGen) {
            renderGenerationsTab(null);
          } else {
            activeGenMemberFilter = 'ALL';
            renderGenerationsTab(clickedGen);
          }
        };
      });
    }

    const genSummaryFilterBar = document.getElementById('genSummaryFilterBar');
    if (genSummaryFilterBar) {
      genSummaryFilterBar.querySelectorAll('.gen-summary-item').forEach(card => {
        const selectFilter = () => {
          activeGenMemberFilter = card.getAttribute('data-member-filter') || 'ALL';
          if (activeGenerationTab) {
            renderGenerationsTab(activeGenerationTab);
          }
        };
        card.onclick = selectFilter;
        card.onkeydown = (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectFilter();
          }
        };
      });
    }

    const btnDropdownGen = document.getElementById('btnDropdownGen');
    const menuDropdownGen = document.getElementById('menuDropdownGen');
    const dropdownGenWrapper = document.getElementById('dropdownGenWrapper');
    const selectedGenLabel = document.getElementById('selectedGenLabel');

    if (btnDropdownGen && menuDropdownGen) {
      btnDropdownGen.onclick = (e) => {
        e.stopPropagation();
        closeAllDropdowns(menuDropdownGen);
        menuDropdownGen.classList.toggle('show');
        if (dropdownGenWrapper) dropdownGenWrapper.classList.toggle('open');
      };

      menuDropdownGen.querySelectorAll('li').forEach(li => {
        li.onclick = (e) => {
          e.stopPropagation();
          currentFilterGen = li.getAttribute('data-value');
          menuDropdownGen.querySelectorAll('li').forEach(item => item.classList.remove('active'));
          li.classList.add('active');
          if (selectedGenLabel) selectedGenLabel.textContent = li.textContent;
          menuDropdownGen.classList.remove('show');
          if (dropdownGenWrapper) dropdownGenWrapper.classList.remove('open');
          currentLedgerPage = 1;
          renderTable();
        };
      });
    }

    const btnDropdownType = document.getElementById('btnDropdownType');
    const menuDropdownType = document.getElementById('menuDropdownType');
    const dropdownTypeWrapper = document.getElementById('dropdownTypeWrapper');
    const selectedTypeLabel = document.getElementById('selectedTypeLabel');

    if (btnDropdownType && menuDropdownType) {
      btnDropdownType.onclick = (e) => {
        e.stopPropagation();
        closeAllDropdowns(menuDropdownType);
        menuDropdownType.classList.toggle('show');
        if (dropdownTypeWrapper) dropdownTypeWrapper.classList.toggle('open');
      };

      menuDropdownType.querySelectorAll('li').forEach(li => {
        li.onclick = (e) => {
          e.stopPropagation();
          currentFilterType = li.getAttribute('data-value');
          menuDropdownType.querySelectorAll('li').forEach(item => item.classList.remove('active'));
          li.classList.add('active');
          if (selectedTypeLabel) selectedTypeLabel.textContent = li.textContent;
          menuDropdownType.classList.remove('show');
          if (dropdownTypeWrapper) dropdownTypeWrapper.classList.remove('open');
          currentLedgerPage = 1;
          renderTable();
        };
      });
    }

    document.onclick = () => closeAllDropdowns();

    const ledgerToggleBtn = document.getElementById('ledgerAccordionToggle');
    const ledgerSection = document.getElementById('teamLedgerSection');
    const ledgerBody = document.getElementById('ledgerAccordionBody');
    if (ledgerToggleBtn && ledgerBody) {
      const toggleLedger = () => {
        isLedgerOpen = !isLedgerOpen;
        ledgerBody.classList.toggle('hidden', !isLedgerOpen);
        if (ledgerSection) ledgerSection.classList.toggle('open', isLedgerOpen);
        ledgerToggleBtn.classList.toggle('open', isLedgerOpen);
        ledgerToggleBtn.setAttribute('aria-expanded', isLedgerOpen ? 'true' : 'false');
        const ledgerToggleLabel = document.getElementById('ledgerToggleLabel');
        if (ledgerToggleLabel) {
          const t = translations[currentLang] || translations.en;
          ledgerToggleLabel.textContent = isLedgerOpen ? t.ledger_toggle_hide : t.ledger_toggle_show;
        }
      };
      ledgerToggleBtn.onclick = toggleLedger;
      ledgerToggleBtn.onkeydown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleLedger();
        }
      };
    }

    const memberSearchInput = document.getElementById('memberSearchInput');
    if (memberSearchInput) {
      memberSearchInput.oninput = () => {
        currentLedgerPage = 1;
        renderTable();
      };
    }

    document.querySelectorAll('.bottom-nav .nav-item').forEach(navItem => {
      navItem.onclick = function (e) {
        const targetHref = this.getAttribute('href');
        if (targetHref && targetHref !== '#' && !this.classList.contains('active')) {
          e.preventDefault();
          window.location.href = targetHref;
        }
      };
    });
  }

  function initTeamPage() {
    applyLanguage(currentLang);
    bindInteractiveEvents();
    fetchTeamData();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTeamPage);
  } else {
    initTeamPage();
  }

  window.addEventListener('pageshow', () => {
    applyLanguage(currentLang);
    fetchTeamData();
  });

  window.initTeamPage = initTeamPage;

})();