/**
 * ============================================================================
 * ADM PLATFORM - MASTER ADMIN PANEL JAVASCRIPT ENGINE
 * File: admin.js
 * Dependent on: config.js (window.APP_CONFIG)
 * Backend Blueprint: admin.py (API: /api/admin/*)
 * ============================================================================
 */

(function () {
    "use strict";

    function resolveApiUrl(endpoint) {
        if (typeof window !== "undefined" && window.APP_CONFIG && typeof window.APP_CONFIG.getApiUrl === "function") {
            return window.APP_CONFIG.getApiUrl(endpoint);
        }
        return endpoint;
    }

    const i18n = {
        en: {
            menu_main: "MAIN NAVIGATION",
            menu_system: "SYSTEM AUTOMATION",
            tab_overview: "Dashboard Overview",
            tab_users: "User Management",
            tab_finance: "Finance & Approvals",
            tab_yield: "Daily Yield Engine",
            tab_support: "Support Desk",
            engine_active: "Engine Active",
            logout: "Back to Profile",
            header_subtitle: "Real-time system health & balance metrics",
            stat_total_capital: "Total Circulating Base",
            stat_active_locked: "Allocated & Working in Lots",
            stat_total_profit: "Total Distributed Yield",
            stat_accumulated: "Lifetime yield payouts",
            stat_registered_users: "Registered Users",
            stat_pending_actions: "Pending Requests",
            yield_engine_head: "Automated Nightly Yield Engine (21:00 UTC+4:30)",
            yield_engine_desc: "Daily yield metrics configured between 0.8% and 1.3%. System executes automatic batch allocation for verified users having >= $50 active balance.",
            btn_instant_distribute: "Distribute Today's Yield",
            recent_transactions: "Live Transaction Stream",
            refresh: "Refresh",
            col_txid: "TX ID",
            col_user: "User / Identity",
            col_type: "Type",
            col_amount: "Amount",
            col_network: "Network",
            col_status: "Status",
            col_date: "Date & Time",
            col_active_capital: "Active Base Balance",
            col_profit_balance: "Available Settlement Balance",
            col_kyc: "KYC",
            col_created: "Registered",
            col_actions: "Actions",
            search_users_ph: "Search by UID, Email, Username, Phone, Referral Code...",
            filter_all_roles: "All Roles",
            filter_all_kyc: "All KYC Statuses",
            sub_pending_withdrawals: "Pending Settlements",
            sub_finance_history: "Financial Log History",
            withdrawals_title: "Pending Settlement Requests",
            withdrawals_subtitle: "Verify destination wallet address, selected blockchain network, and last action cooldown tier before approving payout.",
            col_dest_address: "Destination Wallet Address",
            col_requested_amount: "Amount",
            col_cooldown_tier: "Cooldown & Fee Tier",
            col_net_payout: "Net to Send",
            col_fee: "Fee",
            col_note: "Admin Note",
            yield_config_title: "Today's Yield Configuration",
            label_daily_rate: "Daily Yield Percentage (%)",
            yield_range_hint: "Standard boundary: 0.8000% to 1.3000%.",
            label_target_date: "Application Date",
            engine_rules_title: "Eligibility & Cap Validation:",
            rule_kyc_50: "Only users with Verified KYC and Active Balance >= $50.00 receive yield.",
            rule_mlm_cap: "Referral commissions (L1: 10%, L2: 5%, L3: 3%, L4: 2%, L5: 1%) are strictly capped by the Leader's active balance.",
            btn_save_rate: "Save Rate Preset",
            btn_distribute_now: "Distribute Now",
            yield_monitor_title: "Engine Real-Time Monitor",
            metric_today_rate: "Today's Active Rate:",
            metric_today_distributed: "Distributed Today:",
            metric_next_run: "Scheduled Execution:",
            metric_eligible_users: "Estimated Beneficiaries:",
            yield_history_title: "Daily Rate Execution Log",
            col_rate: "Yield Rate (%)",
            col_distributed: "Distributed?",
            col_execution_time: "Execution Timestamp",
            support_tickets_title: "Support Tickets",
            filter_all: "All Tickets",
            filter_pending: "Pending / Open",
            filter_answered: "Answered",
            filter_closed: "Closed",
            loading_tickets: "Loading support inquiries...",
            ticket_select_prompt: "Select a support ticket to start conversation",
            ticket_select_sub: "Direct replies from this panel are pushed straight to the user's dashboard profile.",
            btn_close_ticket: "Close Ticket",
            reply_as_admin: "Sending as: ADM Official Support",
            btn_send_reply: "Send Reply",
            modal_adjust_balance: "Manual Balance Adjustment",
            label_action_type: "Adjustment Mode",
            opt_credit: "Credit (+) Add Funds",
            opt_debit: "Debit (-) Deduct Funds",
            label_balance_target: "Target Balance Bucket",
            bucket_capital: "Total Active Base",
            bucket_locked: "Allocated Base",
            bucket_unlocked: "Matured Base",
            bucket_profit: "Available Settlement Balance",
            bucket_lifetime: "Total Lifetime Yield",
            label_adjust_amount: "Amount (USD)",
            label_admin_reason: "Reason / Audit Memo",
            cancel: "Cancel",
            btn_confirm_adjust: "Apply Adjustment",
            modal_reject_withdrawal: "Reject Settlement & Refund Balance",
            reject_warning_text: "Rejecting this payout will immediately refund the full requested amount back to the user's available settlement balance.",
            label_rejection_reason: "Rejection Reason (Visible to user)",
            btn_confirm_reject: "Confirm Rejection",
            loading_data: "Loading data from server...",
            no_records: "No records found in this category.",
            msg_copied: "Address copied to clipboard!",
            msg_operation_success: "Operation executed successfully.",
            msg_new_ticket: "New support ticket received!",
            tab_deposits: "Network Deposits",
            col_unique_key: "Unique Key / Wallet",
            extended_stats_heading: "Real Network Capital & 24h Cashflow",
            stat_real_deposits: "Real Network Deposits (TRC20/BEP20)",
            stat_real_deposits_sub: "Verified on-chain USDT inflow",
            stat_approved_withdrawals_all: "All Approved Withdrawals",
            stat_approved_withdrawals_all_sub: "Total completed payouts",
            stat_approved_withdrawals_real: "Approved Withdrawals (Real Depositors)",
            stat_approved_withdrawals_real_sub: "Users with TRC20/BEP20 deposits",
            stat_approved_withdrawals_admin: "Approved Withdrawals (Admin Funded)",
            stat_approved_withdrawals_admin_sub: "Users funded by Admin only",
            stat_compound_real: "Compounded Profit (Real Depositors)",
            stat_compound_real_sub: "Profit added to capital (real users)",
            stat_compound_admin: "Compounded Profit (Admin Funded)",
            stat_compound_admin_sub: "Profit added to capital (admin-funded)",
            stat_inflow_24h: "24h System Inflow",
            stat_outflow_compound_24h: "24h Withdrawals & Compound",
            deposits_title: "Real Network Depositors (TRC20 / BEP20)",
            deposits_subtitle: "Users who deposited real USDT via TRC20 or BEP20, with deposit addresses, notification status, and collection confirmation.",
            btn_deposit_done: "Done",
            msg_new_deposit: "New network deposit received!",
            users_stat_total: "Total Users",
            users_stat_total_sub: "All registered users",
            users_stat_active: "Active Users",
            users_stat_active_sub: "Users who have invested",
            users_stat_inactive: "Inactive Users",
            users_stat_inactive_sub: "Not invested yet",
            sub_user_directory: "User Directory & Teams",
            sub_user_kyc: "KYC Information",
            col_leader_team: "Leader & Team",
            leader_label: "Leader:",
            no_leader_root: "No Leader (Root)",
            btn_view_team: "View Team Members",
            btn_view_kyc: "KYC Info",
            btn_view_kyc_details: "View Details & Docs",
            search_kyc_ph: "Search by UID, Username, Full Name, Document Number...",
            kyc_filter_all: "All Submitted KYC",
            kyc_filter_verified: "Verified",
            kyc_filter_pending: "Pending",
            kyc_filter_rejected: "Rejected",
            col_kyc_fullname: "Full Name",
            col_kyc_birthdate: "Date of Birth",
            col_kyc_doc: "Document Type & No.",
            col_kyc_docs_status: "Documents",
            modal_team_title: "Team Members (Generations 1 - 5)",
            modal_kyc_detail_title: "User KYC Verification Details",
            close_btn: "Close",
            doc_national_id: "National ID (Tazkira)",
            doc_passport: "International Passport",
            doc_driving_license: "Driver's License (If Provided)",
            doc_not_provided: "Not Provided",
            doc_front: "Front Image",
            doc_back: "Back Image",
            click_to_zoom: "Click image to enlarge & inspect",
            gen_1: "Generation 1",
            gen_2: "Generation 2",
            gen_3: "Generation 3",
            gen_4: "Generation 4",
            gen_5: "Generation 5",
            gen_total: "Total Members",
            gen_active: "Active (>= $50)",
            gen_inactive: "Inactive",
            gen_capital: "Level Capital",
            gen_direct_bonus: "Direct Bonus",
            gen_daily_comm: "Daily Commission",
            col_contact: "Email / Phone",
            col_reg_time: "Registration Time",
            col_invest_time: "Investment Time",
            col_active_invest: "Active Investment",
            no_gen_members: "No members found in this generation."
        },
        fa: {
            menu_main: "ناوبری اصلی",
            menu_system: "اتوماسیون سیستمی",
            tab_overview: "داشبورد عمومی",
            tab_users: "مدیریت کاربران",
            tab_finance: "امور مالی و تاییدها",
            tab_yield: "موتور عملکرد روزانه",
            tab_support: "میز پشتیبانی و تیکت‌ها",
            engine_active: "موتور فعال است",
            logout: "بازگشت به پروفایل",
            header_subtitle: "پایش لحظه‌ای سلامت سیستم، موجودی در گردش و شاخص‌ها",
            stat_total_capital: "کل موجودی پایه در گردش",
            stat_active_locked: "تخصیص‌یافته در لات‌های دوره",
            stat_total_profit: "کل بازدهی ثبت‌شده تا کنون",
            stat_accumulated: "پرداخت قطعی به کاربران",
            stat_registered_users: "کل کاربران ثبت‌نامی",
            stat_pending_actions: "درخواست‌های در انتظار",
            yield_engine_head: "موتور هوشمند ثبت عملکرد شبانه (ساعت ۲۱:۰۰ به وقت افغانستان)",
            yield_engine_desc: "نرخ روزانه بین ۰.۸٪ تا ۱.۳٪ تنظیم می‌شود. تخصیص خودکار فقط برای کاربران دارای احراز هویت تاییدشده و موجودی فعال ۵۰ دلار یا بیشتر اعمال می‌گردد.",
            btn_instant_distribute: "ثبت فوری شاخص امروز",
            recent_transactions: "جریان زنده آخرین تراکنش‌ها",
            refresh: "بروزرسانی",
            col_txid: "شناسه تراکنش",
            col_user: "کاربر / مشخصات",
            col_type: "نوع عملیات",
            col_amount: "مبلغ",
            col_network: "شبکه بلاکچین",
            col_status: "وضعیت",
            col_date: "تاریخ و ساعت",
            col_active_capital: "موجودی پایه فعال",
            col_profit_balance: "موجودی در دسترس تسویه",
            col_kyc: "احراز هویت",
            col_created: "تاریخ عضویت",
            col_actions: "عملیات",
            search_users_ph: "جستجو با UID، ایمیل، نام کاربری، شماره یا کد معرف...",
            filter_all_roles: "تمام نقش‌ها",
            filter_all_kyc: "تمام وضعیت‌های KYC",
            sub_pending_withdrawals: "تسویه‌های معلق",
            sub_finance_history: "تاریخچه کامل مالی",
            withdrawals_title: "درخواست‌های تسویه در انتظار تایید",
            withdrawals_subtitle: "آدرس کیف‌پول کاربر، شبکه انتقال، و فاصله زمانی آخرین عملیات را پیش از تایید دقیقاً بررسی نمایید.",
            col_dest_address: "آدرس کیف‌پول مقصد",
            col_requested_amount: "مبلغ درخواستی",
            col_cooldown_tier: "فاصله روزها و پله کارمزد",
            col_net_payout: "خالص واریزی",
            col_fee: "کارمزد",
            col_note: "یادداشت مدیر",
            yield_config_title: "تنظیم شاخص روزانه پلتفرم",
            label_daily_rate: "درصد شاخص امروز (%)",
            yield_range_hint: "دامنه مجاز: ۰.۸۰۰۰٪ تا ۱.۳۰۰۰٪",
            label_target_date: "تاریخ اعمال شاخص",
            engine_rules_title: "قوانین طلایی صلاحیت و سقف لیدر:",
            rule_kyc_50: "تنها کاربران احراز هویت شده (Verified) با موجودی فعال حداقل ۵۰ دلار بازدهی دریافت می‌کنند.",
            rule_mlm_cap: "پورسانت‌های تیمی ۵ نسل طبق قانون سقف موجودی لیدر بر مبنای min(downline_profit, leader_capital) محدود می‌گردد.",
            btn_save_rate: "ذخیره پیش‌نویس نرخ",
            btn_distribute_now: "توزیع آنی بازدهی",
            yield_monitor_title: "پایشگر وضعیت موتور عملکرد",
            metric_today_rate: "شاخص امروز:",
            metric_today_distributed: "واریز شده امروز؟",
            metric_next_run: "زمان اجرای برنامه‌ریزی‌شده:",
            metric_eligible_users: "تعداد کاربران واجد شرایط:",
            yield_history_title: "سیاهه نرخ‌ها و توزیع‌های گذشته",
            col_rate: "نرخ بازدهی (%)",
            col_distributed: "توزیع شد؟",
            col_execution_time: "زمان دقیق اجرا",
            support_tickets_title: "تیکت‌های پشتیبانی کاربران",
            filter_all: "تمام تیکت‌ها",
            filter_pending: "در انتظار پاسخ",
            filter_answered: "پاسخ داده شده",
            filter_closed: "بسته شده",
            loading_tickets: "در حال دریافت پیام‌های پشتیبانی...",
            ticket_select_prompt: "جهت آغاز مکالمه یک تیکت را از لیست انتخاب کنید",
            ticket_select_sub: "پاسخ ارسالی شما فوراً در بخش پروفایل کاربر نمایش داده خواهد شد.",
            btn_close_ticket: "بستن تیکت",
            reply_as_admin: "ارسال به عنوان: تیم پشتیبانی رسمی ADM",
            btn_send_reply: "ارسال پاسخ",
            modal_adjust_balance: "تنظیم دستی موجودی کاربر",
            label_action_type: "نوع عملیات",
            opt_credit: "افزایش موجودی (+ شارژ)",
            opt_debit: "کاهش موجودی (- کسر)",
            label_balance_target: "موجودی هدف",
            bucket_capital: "کل موجودی پایه فعال (Active Base)",
            bucket_locked: "موجودی پایه تخصیص‌یافته (Allocated Base)",
            bucket_unlocked: "موجودی پایه آزادشده (Matured Base)",
            bucket_profit: "موجودی در دسترس تسویه (Available Settlement)",
            bucket_lifetime: "مجموع کل بازدهی‌های ثبت‌شده (Total Lifetime Yield)",
            label_adjust_amount: "مبلغ به دلار (USD)",
            label_admin_reason: "دلیل تغییر / شرح حسابرسی",
            cancel: "انصراف",
            btn_confirm_adjust: "اعمال تغییرات",
            modal_reject_withdrawal: "رد درخواست تسویه و بازگشت وجه",
            reject_warning_text: "با رد این درخواست، مبلغ به صورت آنی به موجودی در دسترس تسویه کاربر بازگردانده می‌شود.",
            label_rejection_reason: "علت رد درخواست (نمایش به کاربر)",
            btn_confirm_reject: "تایید رد درخواست",
            loading_data: "در حال دریافت اطلاعات از سرور...",
            no_records: "رکوردی در این بخش وجود ندارد.",
            msg_copied: "آدرس در حافظه کپی شد!",
            msg_operation_success: "عملیات با موفقیت انجام شد.",
            msg_new_ticket: "یک تیکت جدید پشتیبانی ثبت شد!",
            tab_deposits: "واریزهای واقعی شبکه",
            col_unique_key: "کلید اختصاصی / والت",
            extended_stats_heading: "آمار واقعی مالی شبکه و گردش ۲۴ ساعت گذشته",
            stat_real_deposits: "واریزی واقعی (TRC20 / BEP20)",
            stat_real_deposits_sub: "کل پول واقعی واریزشده به سیستم",
            stat_approved_withdrawals_all: "کل برداشت‌های تاییدشده",
            stat_approved_withdrawals_all_sub: "مجموع تمام برداشت‌های تاییدشده",
            stat_approved_withdrawals_real: "برداشت تاییدشده (واریزکننده واقعی)",
            stat_approved_withdrawals_real_sub: "برداشت‌های افرادی که واریز واقعی داشته‌اند",
            stat_approved_withdrawals_admin: "برداشت تاییدشده (شارژ ادمین)",
            stat_approved_withdrawals_admin_sub: "برداشت‌های افرادی که توسط ادمین شارژ شده‌اند",
            stat_compound_real: "ترکیب سود (واریزکننده واقعی)",
            stat_compound_real_sub: "سود جمع‌شده به سرمایه (واریزکننده واقعی)",
            stat_compound_admin: "ترکیب سود (شارژ ادمین)",
            stat_compound_admin_sub: "سود جمع‌شده به سرمایه (شارژ ادمین)",
            stat_inflow_24h: "ورودی ۲۴ ساعت گذشته",
            stat_outflow_compound_24h: "برداشت و ترکیب ۲۴ ساعت گذشته",
            deposits_title: "واریزکنندگان واقعی شبکه (TRC20 / BEP20)",
            deposits_subtitle: "مشخصات، آدرس‌های دیپازیت، اعلان واریز جدید و تایید جمع‌آوری کاربران واریزکننده واقعی",
            btn_deposit_done: "انجام شد",
            msg_new_deposit: "یک واریز واقعی جدید در شبکه ثبت شد!",
            users_stat_total: "تعداد کل کاربران",
            users_stat_total_sub: "مجموع تمام کاربران ثبت‌شده",
            users_stat_active: "کاربران فعال",
            users_stat_active_sub: "کاربران سرمایه‌گذاری‌کرده",
            users_stat_inactive: "کاربران غیرفعال",
            users_stat_inactive_sub: "بدون سرمایه‌گذاری تاکنون",
            sub_user_directory: "فهرست کاربران و تیم‌ها",
            sub_user_kyc: "اطلاعات احراز هویت",
            col_leader_team: "لیدر و اعضای تیم",
            leader_label: "لیدر:",
            no_leader_root: "بدون لیدر (ریشه سیستم)",
            btn_view_team: "مشاهده اعضای تیم",
            btn_view_kyc: "احراز هویت",
            btn_view_kyc_details: "مشاهده اطلاعات و اسناد",
            search_kyc_ph: "جستجو با UID، نام کاربری، نام کامل یا شماره مدرک...",
            kyc_filter_all: "همه مدارک ارسالی",
            kyc_filter_verified: "تاییدشده (Verified)",
            kyc_filter_pending: "در حال بررسی (Pending)",
            kyc_filter_rejected: "ردشده (Rejected)",
            col_kyc_fullname: "نام و نام خانوادگی",
            col_kyc_birthdate: "تاریخ تولد",
            col_kyc_doc: "نوع و شماره مدرک",
            col_kyc_docs_status: "اسناد ارائه‌شده",
            modal_team_title: "اعضای تیم (نسل اول تا نسل پنجم)",
            modal_kyc_detail_title: "جزئیات احراز هویت کاربر (KYC)",
            close_btn: "بستن",
            doc_national_id: "تصویر تذکره",
            doc_passport: "تصویر پاسپورت",
            doc_driving_license: "تصویر لایسنس رانندگی (در صورت ارائه)",
            doc_not_provided: "ارائه نشده",
            doc_front: "تصویر روی مدرک",
            doc_back: "تصویر پشت مدرک",
            click_to_zoom: "برای مشاهده در اندازه بزرگ‌تر روی تصویر کلیک کنید",
            gen_1: "نسل اول",
            gen_2: "نسل دوم",
            gen_3: "نسل سوم",
            gen_4: "نسل چهارم",
            gen_5: "نسل پنجم",
            gen_total: "کل اعضای این نسل",
            gen_active: "اعضای فعال (۵۰$+)",
            gen_inactive: "اعضای غیرفعال",
            gen_capital: "مجموع سرمایه نسل",
            gen_direct_bonus: "پاداش معرفی",
            gen_daily_comm: "کمیسیون روزانه",
            col_contact: "ایمیل یا شماره",
            col_reg_time: "زمان ثبت‌نام",
            col_invest_time: "زمان سرمایه‌گذاری",
            col_active_invest: "سرمایه‌گذاری فعال",
            no_gen_members: "هیچ عضوی در این نسل یافت نشد."
        }
    };

    let currentLang = localStorage.getItem("adm_admin_lang") || "en";
    let activeTicketId = null;
    let lastPendingTicketsCount = null;
    let lastPendingDepositsCount = null;
    let adminCountersPollTimer = null;
    let currentInvestorFilter = "all";
    let activeUserTeamData = null;
    let activeUserTeamGen = "L1";
    let activeUserTeamMemberFilter = "ALL";
    let currentKycDetailData = null;
    let kycZoomScale = 1;

    function normalizeAmountInput(val) {
        if (!val) return "";
        return String(val)
            .replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
            .replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
            .replace(/[،,٫]/g, ".")
            .trim();
    }

    (function injectRtlSidebarFix() {
        const styleId = "adm-admin-sidebar-rtl-fix";
        if (document.getElementById(styleId)) return;
        const style = document.createElement("style");
        style.id = styleId;
        style.textContent = `
            @media (max-width: 860px) {
                [dir="rtl"] #adminSidebar,
                body[dir="rtl"] #adminSidebar {
                    right: -290px !important;
                    left: auto !important;
                    transition: right 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s ease !important;
                }
                [dir="rtl"] #adminSidebar.mobile-open,
                body[dir="rtl"] #adminSidebar.mobile-open {
                    right: 0 !important;
                    left: auto !important;
                    transform: none !important;
                    display: flex !important;
                    visibility: visible !important;
                    opacity: 1 !important;
                    z-index: 999999 !important;
                    box-shadow: -5px 0 25px rgba(0, 0, 0, 0.75) !important;
                }
                [dir="ltr"] #adminSidebar.mobile-open,
                body[dir="ltr"] #adminSidebar.mobile-open {
                    left: 0 !important;
                    right: auto !important;
                    transform: none !important;
                    display: flex !important;
                    visibility: visible !important;
                    opacity: 1 !important;
                    z-index: 999999 !important;
                    box-shadow: 5px 0 25px rgba(0, 0, 0, 0.75) !important;
                }
            }
            #mobileSidebarToggle {
                position: relative !important;
                z-index: 10005 !important;
                cursor: pointer !important;
                pointer-events: auto !important;
                user-select: none !important;
                -webkit-tap-highlight-color: transparent !important;
            }
            #mobileSidebarClose {
                cursor: pointer !important;
                pointer-events: auto !important;
                z-index: 10006 !important;
            }
        `;
        document.head.appendChild(style);
    })();

    document.addEventListener("DOMContentLoaded", function () {
        initLanguage();
        initNavigation();
        initLiveClock();
        bindGlobalEvents();

        loadOverviewMetrics();
        loadLiveTransactions();
        loadPendingCounters();

        if (!adminCountersPollTimer) {
            adminCountersPollTimer = setInterval(loadPendingCounters, 15000);
        }
    });

    function initLanguage() {
        const langMenu = document.getElementById("langMenu");
        if (langMenu) {
            langMenu.innerHTML = `
                <div class="dropdown-item" data-lang="en"><span>🇺🇸</span> English (LTR)</div>
                <div class="dropdown-item" data-lang="fa"><span>🇦🇫</span> دری / فارسی (RTL)</div>
            `;
            langMenu.querySelectorAll(".dropdown-item").forEach(item => {
                item.addEventListener("click", function () {
                    const selected = this.getAttribute("data-lang");
                    setLanguage(selected);
                    langMenu.classList.remove("show");
                });
            });
        }

        const langBtn = document.getElementById("langBtn");
        if (langBtn) {
            langBtn.addEventListener("click", function (e) {
                e.stopPropagation();
                langMenu.classList.toggle("show");
            });
        }

        document.addEventListener("click", function () {
            if (langMenu) langMenu.classList.remove("show");
        });

        setLanguage(currentLang);
    }

    function setLanguage(lang) {
        if (!i18n[lang]) lang = "en";
        currentLang = lang;
        localStorage.setItem("adm_admin_lang", lang);

        const isRtl = lang === "fa";
        document.documentElement.setAttribute("dir", isRtl ? "rtl" : "ltr");
        document.documentElement.setAttribute("lang", lang);
        document.body.setAttribute("dir", isRtl ? "rtl" : "ltr");

        const flagEl = document.getElementById("currentFlag");
        const labelEl = document.getElementById("currentLangLabel");
        if (flagEl) flagEl.textContent = isRtl ? "🇦🇫" : "🇺🇸";
        if (labelEl) labelEl.textContent = isRtl ? "دری / فارسی" : "English";

        document.querySelectorAll("[data-i18n]").forEach(el => {
            const key = el.getAttribute("data-i18n");
            if (i18n[lang][key]) {
                if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
                    el.placeholder = i18n[lang][key];
                } else {
                    el.textContent = i18n[lang][key];
                }
            }
        });
    }

    function t(key) {
        return (i18n[currentLang] && i18n[currentLang][key]) ? i18n[currentLang][key] : key;
    }

    function initNavigation() {
        const menuItems = document.querySelectorAll(".sidebar-menu .menu-item");
        menuItems.forEach(item => {
            item.addEventListener("click", function (e) {
                e.preventDefault();
                menuItems.forEach(m => m.classList.remove("active"));
                this.classList.add("active");

                const targetTab = this.getAttribute("data-tab");
                switchTab(targetTab);

                document.getElementById("adminSidebar").classList.remove("mobile-open");
            });
        });

        const toggleBtn = document.getElementById("mobileSidebarToggle");
        const closeBtn = document.getElementById("mobileSidebarClose");
        const sidebar = document.getElementById("adminSidebar");

        if (toggleBtn && sidebar) {
            const handleToggle = function (e) {
                e.preventDefault();
                e.stopPropagation();
                sidebar.classList.toggle("mobile-open");
            };
            toggleBtn.addEventListener("click", handleToggle);
            toggleBtn.addEventListener("touchstart", handleToggle, { passive: false });
        }

        if (closeBtn && sidebar) {
            const handleClose = function (e) {
                e.preventDefault();
                e.stopPropagation();
                sidebar.classList.remove("mobile-open");
            };
            closeBtn.addEventListener("click", handleClose);
            closeBtn.addEventListener("touchstart", handleClose, { passive: false });
        }

        const mobileTicketBtn = document.getElementById("mobileHeaderTicketBtn");
        if (mobileTicketBtn) {
            mobileTicketBtn.addEventListener("click", function () {
                menuItems.forEach(m => {
                    m.classList.toggle("active", m.getAttribute("data-tab") === "support");
                });
                switchTab("support");
                if (sidebar) sidebar.classList.remove("mobile-open");
            });
        }

        document.addEventListener("click", function (e) {
            if (sidebar && sidebar.classList.contains("mobile-open")) {
                if (!sidebar.contains(e.target) && toggleBtn && !toggleBtn.contains(e.target)) {
                    sidebar.classList.remove("mobile-open");
                }
            }
        });

        const subNavBtns = document.querySelectorAll(".pane-sub-nav .sub-nav-btn");
        subNavBtns.forEach(btn => {
            btn.addEventListener("click", function () {
                subNavBtns.forEach(b => b.classList.remove("active"));
                this.classList.add("active");

                const sub = this.getAttribute("data-sub");
                document.querySelectorAll(".sub-view-pane").forEach(pane => pane.classList.remove("active"));
                const target = document.getElementById(`subview-${sub}`);
                if (target) target.classList.add("active");

                if (sub === "withdrawals") loadPendingWithdrawals();
                if (sub === "completed") loadFinanceHistory();
            });
        });
    }

    function switchTab(tabId) {
        document.querySelectorAll(".tab-pane").forEach(pane => pane.classList.remove("active"));
        const targetPane = document.getElementById(`pane-${tabId}`);
        if (targetPane) targetPane.classList.add("active");

        const titleMap = {
            overview: "tab_overview",
            users: "tab_users",
            finance: "tab_finance",
            deposits: "tab_deposits",
            yield: "tab_yield",
            support: "tab_support"
        };
        const titleEl = document.getElementById("pageSectionTitle");
        if (titleEl && titleMap[tabId]) {
            titleEl.setAttribute("data-i18n", titleMap[tabId]);
            titleEl.textContent = t(titleMap[tabId]);
        }

        if (tabId === "overview") { loadOverviewMetrics(); loadLiveTransactions(); }
        else if (tabId === "users") loadUsers();
        else if (tabId === "finance") loadPendingWithdrawals();
        else if (tabId === "deposits") loadRealDeposits();
        else if (tabId === "yield") loadYieldEngineData();
        else if (tabId === "support") loadTickets();
    }

    function initLiveClock() {
        const clockEl = document.getElementById("serverClock");
        setInterval(() => {
            const now = new Date();
            const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
            const afghanTime = new Date(utcTime + (4.5 * 3600000));
            const hours = String(afghanTime.getHours()).padStart(2, '0');
            const minutes = String(afghanTime.getMinutes()).padStart(2, '0');
            const seconds = String(afghanTime.getSeconds()).padStart(2, '0');
            if (clockEl) clockEl.textContent = `${hours}:${minutes}:${seconds} (UTC+4:30)`;
        }, 1000);
    }

    async function loadOverviewMetrics() {
        try {
            const res = await fetch(resolveApiUrl("/api/admin/overview"), { credentials: "include" });
            const data = await res.json();
            if (data.success) {
                document.getElementById("statTotalCapital").textContent = `$${parseFloat(data.stats.total_circulating_capital || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                document.getElementById("statTotalProfit").textContent = `$${parseFloat(data.stats.total_profit_distributed || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                document.getElementById("statTotalUsers").textContent = data.stats.total_users || 0;
                document.getElementById("statActiveUsers").textContent = `${data.stats.active_verified_investors || 0} ${currentLang === 'fa' ? 'کاربر تاییدشده' : 'Verified Users'}`;

                const pendingTotal = (data.stats.pending_withdrawals_count || 0);
                document.getElementById("statPendingActionsTotal").textContent = pendingTotal;
                document.getElementById("statPendingWithdrawCount").textContent = `${data.stats.pending_withdrawals_count || 0} ${currentLang === 'fa' ? 'تسویه معلق' : 'Settlements'}`;

                const fmtUsd = (val) => `$${parseFloat(val || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                const s = data.stats;
                const elRealDep = document.getElementById("statRealDepositsTotal");
                const elAppAll = document.getElementById("statApprovedWithdrawalsTotal");
                const elAppReal = document.getElementById("statApprovedWithdrawalsReal");
                const elAppAdm = document.getElementById("statApprovedWithdrawalsAdmin");
                const elCmpReal = document.getElementById("statCompoundReal");
                const elCmpAdm = document.getElementById("statCompoundAdmin");
                const elIn24 = document.getElementById("statInflow24h");
                const elIn24Sub = document.getElementById("statInflow24hSub");
                const elOut24 = document.getElementById("statOutflowCompound24h");
                const elOut24Sub = document.getElementById("statOutflowCompound24hSub");

                if (elRealDep) elRealDep.textContent = fmtUsd(s.real_deposits_total);
                if (elAppAll) elAppAll.textContent = fmtUsd(s.approved_withdrawals_total);
                if (elAppReal) elAppReal.textContent = fmtUsd(s.approved_withdrawals_real);
                if (elAppAdm) elAppAdm.textContent = fmtUsd(s.approved_withdrawals_admin);
                if (elCmpReal) elCmpReal.textContent = fmtUsd(s.compound_real);
                if (elCmpAdm) elCmpAdm.textContent = fmtUsd(s.compound_admin);
                if (elIn24) elIn24.textContent = fmtUsd(s.inflow_24h);
                if (elIn24Sub) {
                    elIn24Sub.textContent = currentLang === 'fa'
                        ? `واریز واقعی ۲۴ساعت | شارژ ادمین: ${fmtUsd(s.admin_credit_24h)}`
                        : `Network 24h | Admin Credit: ${fmtUsd(s.admin_credit_24h)}`;
                }
                if (elOut24) elOut24.textContent = fmtUsd(s.outflow_compound_24h);
                if (elOut24Sub) {
                    elOut24Sub.textContent = currentLang === 'fa'
                        ? `تاییدشده: ${fmtUsd(s.w_approved_24h)} | در انتظار: ${fmtUsd(s.w_pending_24h)} | ترکیب: ${fmtUsd(s.compound_24h)}`
                        : `Approved: ${fmtUsd(s.w_approved_24h)} | Pending: ${fmtUsd(s.w_pending_24h)} | Compound: ${fmtUsd(s.compound_24h)}`;
                }
            }
        } catch (err) {
            console.error("Overview error:", err);
        }
    }

    async function loadLiveTransactions() {
        const tbody = document.getElementById("liveStreamTableBody");
        try {
            const res = await fetch(resolveApiUrl("/api/admin/transactions/live"), { credentials: "include" });
            const data = await res.json();
            if (data.success && data.transactions && data.transactions.length > 0) {
                tbody.innerHTML = data.transactions.map(tx => `
                    <tr>
                        <td><span class="font-bold text-gold">${escapeHtml(tx.tx_id)}</span></td>
                        <td>${escapeHtml(tx.username || '')} <small class="text-muted">(${escapeHtml(tx.uid || '')})</small></td>
                        <td>${renderTxTypeBadge(tx.type)}</td>
                        <td class="font-bold">$${parseFloat(tx.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td>${renderNetworkBadge(tx.network)}</td>
                        <td>${renderStatusBadge(tx.status)}</td>
                        <td>${formatDate(tx.created_at)}</td>
                    </tr>
                `).join("");
            } else {
                tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-muted">${t('no_records')}</td></tr>`;
            }
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="7" class="text-center py-4 text-danger">Failed to load transactions.</td></tr>`;
        }
    }

    async function loadPendingCounters() {
        try {
            const res = await fetch(resolveApiUrl("/api/admin/counters"), { credentials: "include" });
            const data = await res.json();
            if (data.success) {
                const fwCount = document.getElementById("badgePendingFinance");
                const tixCount = document.getElementById("badgePendingTickets");
                const depCount = document.getElementById("badgePendingDeposits");
                const mobileMenuBadge = document.getElementById("mobileMenuNotifBadge");
                const mobileTicketBtn = document.getElementById("mobileHeaderTicketBtn");
                const mobileTicketCount = document.getElementById("mobileHeaderTicketCount");

                const pendingWithdrawals = data.counters.pending_withdrawals || 0;
                const pendingTickets = data.counters.pending_tickets || 0;
                const pendingDeposits = data.counters.pending_deposits || 0;
                const totalPending = pendingWithdrawals + pendingTickets + pendingDeposits;

                if (fwCount) {
                    fwCount.textContent = pendingWithdrawals;
                    fwCount.setAttribute("data-val", String(pendingWithdrawals));
                }
                if (tixCount) {
                    tixCount.textContent = pendingTickets;
                    tixCount.setAttribute("data-val", String(pendingTickets));
                }
                if (depCount) {
                    depCount.textContent = pendingDeposits;
                    depCount.setAttribute("data-val", String(pendingDeposits));
                }
                if (mobileMenuBadge) {
                    mobileMenuBadge.textContent = totalPending;
                    mobileMenuBadge.classList.toggle("hidden", totalPending <= 0);
                }
                if (mobileTicketBtn && mobileTicketCount) {
                    mobileTicketCount.textContent = pendingTickets;
                    mobileTicketBtn.classList.toggle("hidden", pendingTickets <= 0);
                }

                if (lastPendingTicketsCount !== null && pendingTickets !== lastPendingTicketsCount) {
                    if (pendingTickets > lastPendingTicketsCount) {
                        showToast(t("msg_new_ticket"), "warning");
                    }
                    const supportPane = document.getElementById("pane-support");
                    if (supportPane && supportPane.classList.contains("active")) {
                        loadTickets();
                    }
                }
                lastPendingTicketsCount = pendingTickets;

                if (lastPendingDepositsCount !== null && pendingDeposits !== lastPendingDepositsCount) {
                    if (pendingDeposits > lastPendingDepositsCount) {
                        showToast(t("msg_new_deposit"), "warning");
                    }
                    const depPane = document.getElementById("pane-deposits");
                    if (depPane && depPane.classList.contains("active")) {
                        loadRealDeposits();
                    }
                }
                lastPendingDepositsCount = pendingDeposits;

                const countWSub = document.getElementById("countWithdrawSub");
                if (countWSub) countWSub.textContent = pendingWithdrawals;
            }
        } catch (e) {
            console.warn("Counters error:", e);
        }
    }

    function updateUsersSummaryCards(summary) {
        if (summary) {
            const elTot = document.getElementById("usersStatTotal");
            const elAct = document.getElementById("usersStatActive");
            const elInact = document.getElementById("usersStatInactive");
            if (elTot) elTot.textContent = summary.total_users || 0;
            if (elAct) elAct.textContent = summary.active_investors || 0;
            if (elInact) elInact.textContent = summary.inactive_users || 0;
        }
        document.querySelectorAll(".user-stat-filter-card").forEach(card => {
            card.classList.toggle("active-stat-filter", card.getAttribute("data-investor-filter") === currentInvestorFilter);
        });
    }

    async function loadUsers() {
        const tbody = document.getElementById("usersTableBody");
        const query = document.getElementById("userSearchInput") ? document.getElementById("userSearchInput").value.trim() : "";
        const role = document.getElementById("filterUserRole") ? document.getElementById("filterUserRole").value : "";
        const kyc = document.getElementById("filterUserKyc") ? document.getElementById("filterUserKyc").value : "";

        tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">${t('loading_data')}</td></tr>`;

        try {
            const url = resolveApiUrl(`/api/admin/users?q=${encodeURIComponent(query)}&role=${encodeURIComponent(role)}&kyc=${encodeURIComponent(kyc)}&investor_filter=${encodeURIComponent(currentInvestorFilter)}`);
            const res = await fetch(url, { credentials: "include" });
            const data = await res.json();

            if (data.success && data.summary) {
                updateUsersSummaryCards(data.summary);
            }

            if (data.success && data.users && data.users.length > 0) {
                tbody.innerHTML = data.users.map(u => {
                    const locked = parseFloat(u.locked_principal || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    const unlocked = parseFloat(u.unlocked_principal || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    const totalCap = parseFloat(u.active_capital || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                    const contactVal = u.contact || u.phone || u.email || '';
                    const refKey = u.referral_code || '---';
                    const walletIdxHtml = u.derivation_index !== null && u.derivation_index !== undefined
                        ? `<span class="key-mini-chip">HD #${escapeHtml(String(u.derivation_index))}</span>`
                        : '';
                    const trcChipHtml = u.trc20_address
                        ? `<div class="address-chip" title="${escapeHtml(u.trc20_address)}"><span>TRC20: ${escapeHtml(u.trc20_address)}</span><button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(u.trc20_address)}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button></div>`
                        : '';
                    const bepChipHtml = u.bep20_address
                        ? `<div class="address-chip" title="${escapeHtml(u.bep20_address)}"><span>BEP20: ${escapeHtml(u.bep20_address)}</span><button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(u.bep20_address)}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button></div>`
                        : '';

                    const leaderHtml = u.leader_id
                        ? `<div class="leader-meta-line"><span class="text-muted">${t('leader_label')}</span> <strong>${escapeHtml(u.leader_username || '')}</strong> <small class="text-gold">(${escapeHtml(u.leader_uid || '')})</small></div>`
                        : `<div class="leader-meta-line text-muted">${t('no_leader_root')}</div>`;
                    const teamCountVal = parseInt(u.team_count || 0, 10);
                    const btnTeamHtml = `<button type="button" class="adm-btn btn-view-team btn-sm" onclick="window.AdminApp.openUserTeamModal(${u.id})">${t('btn_view_team')} (${teamCountVal})</button>`;

                    const btnKycHtml = (u.has_kyc_record || u.kyc_status === 'verified')
                        ? `<button type="button" class="adm-btn btn-view-kyc btn-sm" onclick="window.AdminApp.openKycDetailModal(${u.id})">${t('btn_view_kyc')}</button>`
                        : '';

                    const btnBalText = currentLang === 'fa' ? '± موجودی' : '± Balance';
                    const btnRoleText = u.role === 'admin'
                        ? (currentLang === 'fa' ? 'تنزل نقش' : 'Demote')
                        : (currentLang === 'fa' ? 'ادمین شود' : 'Make Admin');
                    const btnBanText = u.status === 'banned'
                        ? (currentLang === 'fa' ? 'رفع مسدودیت' : 'Unban')
                        : (currentLang === 'fa' ? 'مسدود' : 'Ban');

                    return `
                    <tr>
                        <td><span class="user-uid-pill">${escapeHtml(u.uid)}</span></td>
                        <td>
                            <div class="user-identity-cell">
                                <span class="user-identity-name">${escapeHtml(u.username)}</span>
                                <span class="user-identity-sub">${escapeHtml(contactVal)}</span>
                            </div>
                        </td>
                        <td>
                            <div class="leader-team-cell">
                                ${leaderHtml}
                                ${btnTeamHtml}
                            </div>
                        </td>
                        <td>
                            <div class="unique-key-cell">
                                <div class="unique-key-top">
                                    <span class="user-uid-pill">${escapeHtml(refKey)}</span>
                                    <button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(refKey)}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button>
                                    ${walletIdxHtml}
                                </div>
                                ${trcChipHtml}
                                ${bepChipHtml}
                            </div>
                        </td>
                        <td>
                            <div class="user-balance-cell">
                                <span class="font-bold">$${totalCap}</span>
                                <span class="user-balance-sub">${currentLang === 'fa' ? 'تخصیص‌یافته' : 'Allocated'}: $${locked} | ${currentLang === 'fa' ? 'آزاد' : 'Unlocked'}: $${unlocked}</span>
                            </div>
                        </td>
                        <td class="font-bold text-success">$${parseFloat(u.withdrawable_profit || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td>${renderKycBadge(u.kyc_status)}</td>
                        <td>${renderUserStatusBadge(u.status)}</td>
                        <td>${formatDate(u.created_at)}</td>
                        <td>
                            <div class="user-actions-group">
                                ${btnKycHtml}
                                <button class="adm-btn btn-user-balance btn-sm" onclick="window.AdminApp.openBalanceModal(${u.id}, '${escapeHtml(u.username)}', '${u.uid}')">${btnBalText}</button>
                                <button class="adm-btn btn-user-role btn-sm" onclick="window.AdminApp.toggleUserRole(${u.id}, '${u.role}')">${btnRoleText}</button>
                                <button class="adm-btn btn-danger btn-sm" onclick="window.AdminApp.toggleUserStatus(${u.id}, '${u.status}')">${btnBanText}</button>
                            </div>
                        </td>
                    </tr>
                `;
                }).join("");
            } else {
                tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">${t('no_records')}</td></tr>`;
            }
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-danger">Error loading users.</td></tr>`;
        }
    }

    function formatDocTypeLabel(docType) {
        const dt = String(docType || '').toLowerCase();
        if (dt === 'national_id') return t('doc_national_id');
        if (dt === 'passport') return t('doc_passport');
        if (dt === 'driving_license') return t('doc_driving_license');
        return '---';
    }

    async function loadKycRecords() {
        const tbody = document.getElementById("kycRecordsTableBody");
        if (!tbody) return;
        const query = document.getElementById("kycSearchInput") ? document.getElementById("kycSearchInput").value.trim() : "";
        const statusVal = document.getElementById("filterKycListStatus") ? document.getElementById("filterKycListStatus").value : "all";

        tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">${t('loading_data')}</td></tr>`;

        try {
            const url = resolveApiUrl(`/api/admin/users/kyc?q=${encodeURIComponent(query)}&status=${encodeURIComponent(statusVal)}`);
            const res = await fetch(url, { credentials: "include" });
            const data = await res.json();

            if (data.success && data.records && data.records.length > 0) {
                tbody.innerHTML = data.records.map(r => {
                    const docLabel = formatDocTypeLabel(r.doc_type);
                    const docsBadges = [];
                    if (r.doc_type === 'national_id' && (r.has_front_image || r.has_back_image)) docsBadges.push(`<span class="badge-status badge-info">${t('doc_national_id')}</span>`);
                    if (r.doc_type === 'passport' && (r.has_front_image || r.has_back_image)) docsBadges.push(`<span class="badge-status badge-info">${t('doc_passport')}</span>`);
                    if (r.doc_type === 'driving_license' && (r.has_front_image || r.has_back_image)) docsBadges.push(`<span class="badge-status badge-info">${t('doc_driving_license')}</span>`);
                    const docsSummaryHtml = docsBadges.length ? docsBadges.join(" ") : `<span class="text-muted">${t('doc_not_provided')}</span>`;

                    return `
                        <tr>
                            <td><span class="user-uid-pill">${escapeHtml(r.uid)}</span></td>
                            <td>
                                <div class="user-identity-cell">
                                    <span class="user-identity-name">${escapeHtml(r.username)}</span>
                                    <span class="user-identity-sub">${escapeHtml(r.contact || '---')}</span>
                                </div>
                            </td>
                            <td class="font-bold">${escapeHtml(r.full_name || '---')}</td>
                            <td>${escapeHtml(r.birth_date || '---')}</td>
                            <td>
                                <div class="user-identity-cell">
                                    <span class="font-bold text-gold">${escapeHtml(docLabel)}</span>
                                    <span class="user-identity-sub">${escapeHtml(r.doc_number || '---')}</span>
                                </div>
                            </td>
                            <td>${docsSummaryHtml}</td>
                            <td>${renderKycBadge(r.kyc_status)}</td>
                            <td>${escapeHtml(r.submitted_at || '---')}</td>
                            <td>
                                <button type="button" class="adm-btn btn-primary btn-sm" onclick="window.AdminApp.openKycDetailModal(${r.user_id})">${t('btn_view_kyc_details')}</button>
                            </td>
                        </tr>
                    `;
                }).join("");
            } else {
                tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">${t('no_records')}</td></tr>`;
            }
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-danger">Error loading KYC records.</td></tr>`;
        }
    }

    function renderAdminUserTeamGeneration(genKey) {
        if (!activeUserTeamData || !activeUserTeamData.generations) return;
        activeUserTeamGen = genKey;

        document.querySelectorAll("#adminTeamGenTabs .team-gen-tab-btn").forEach(btn => {
            btn.classList.toggle("active", btn.getAttribute("data-gen") === genKey);
        });

        document.querySelectorAll("#adminTeamGenSummary .team-gen-stat-box.clickable").forEach(box => {
            box.classList.toggle("active", box.getAttribute("data-member-filter") === activeUserTeamMemberFilter);
        });

        const g = activeUserTeamData.generations[genKey] || {
            members: 0, activeMembers: 0, inactiveMembers: 0,
            totalCapital: 0, directBonus: 0, dailyComm: 0, membersList: []
        };

        document.getElementById("admGenTotalCount").textContent = g.members || 0;
        document.getElementById("admGenActiveCount").textContent = g.activeMembers || 0;
        document.getElementById("admGenInactiveCount").textContent = g.inactiveMembers || 0;
        document.getElementById("admGenCapital").textContent = `$${parseFloat(g.totalCapital || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById("admGenDirectBonus").textContent = `$${parseFloat(g.directBonus || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        document.getElementById("admGenDailyComm").textContent = `$${parseFloat(g.dailyComm || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

        const tbody = document.getElementById("adminTeamMembersBody");
        const list = (g.membersList || []).filter(m => {
            if (activeUserTeamMemberFilter === "ACTIVE") return Boolean(m.isActive);
            if (activeUserTeamMemberFilter === "INACTIVE") return !m.isActive;
            return true;
        });

        if (list.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">${t('no_gen_members')}</td></tr>`;
            return;
        }

        tbody.innerHTML = list.map(m => `
            <tr>
                <td>
                    <strong>${escapeHtml(m.username || 'Member')}</strong>
                    <small class="text-muted"> (UID: ${escapeHtml(m.uid || '')})</small>
                </td>
                <td>${escapeHtml(m.contact || '-')}</td>
                <td>${escapeHtml(m.registeredAt || '---')}</td>
                <td>${escapeHtml(m.investedAt || '---')}</td>
                <td class="font-bold ${m.isActive ? 'text-success' : 'text-muted'}">$${parseFloat(m.activeCapital || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT</td>
            </tr>
        `).join("");
    }

    async function loadRealDeposits() {
        const container = document.getElementById("realDepositorsContainer");
        if (!container) return;
        container.innerHTML = `<div class="text-center py-4 text-muted">${t('loading_data')}</div>`;

        try {
            const res = await fetch(resolveApiUrl("/api/admin/deposits/real"), { credentials: "include" });
            const data = await res.json();

            if (data.success && data.depositors && data.depositors.length > 0) {
                container.innerHTML = data.depositors.map(dep => {
                    const hasNew = dep.unread_count > 0;
                    const pwText = dep.plain_password
                        ? escapeHtml(dep.plain_password)
                        : (currentLang === 'fa' ? 'هش‌شده (رمزنگاری یک‌طرفه)' : 'Hashed (Encrypted)');
                    const alertBadge = hasNew
                        ? `<div class="deposit-alert-banner"><span>🔔 ${currentLang === 'fa' ? 'اعلان واریز جدید:' : 'New Deposit Alert:'} +$${parseFloat(dep.unread_amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT (${dep.unread_count})</span></div>`
                        : '';
                    const doneBtnHtml = hasNew
                        ? `<button type="button" class="adm-btn btn-success btn-deposit-done" onclick="window.AdminApp.markDepositDone(${dep.user_id})">${t('btn_deposit_done')}</button>`
                        : `<span class="badge-status badge-muted">${currentLang === 'fa' ? 'تاییدشده / عادی' : 'Normal'}</span>`;

                    const recentHtml = (dep.recent_deposits || []).slice(0, 3).map(tx => `
                        <div class="dep-recent-row">
                            ${renderNetworkBadge(tx.network)}
                            <span class="font-bold text-success">+$${parseFloat(tx.amount || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                            <span class="text-muted">${escapeHtml(tx.detected_at || '')}</span>
                            <span class="dep-tx-hash" title="${escapeHtml(tx.tx_hash)}">${escapeHtml((tx.tx_hash || '').slice(0, 14))}...</span>
                        </div>
                    `).join("");

                    return `
                        <div class="depositor-horizontal-card ${hasNew ? 'has-new-deposit' : ''}">
                            ${alertBadge}
                            <div class="dep-card-grid">
                                <div class="dep-col-block">
                                    <div class="dep-user-head">
                                        <strong class="dep-username">${escapeHtml(dep.username)}</strong>
                                        <span class="user-uid-pill">UID: ${escapeHtml(dep.uid)}</span>
                                        <span class="key-mini-chip">Index #${escapeHtml(String(dep.derivation_index))}</span>
                                    </div>
                                    <div class="dep-meta-line"><span class="dep-lbl">${currentLang === 'fa' ? 'ایمیل / شماره:' : 'Email / Phone:'}</span> <span>${escapeHtml(dep.contact)}</span></div>
                                    <div class="dep-meta-line"><span class="dep-lbl">${currentLang === 'fa' ? 'رمز عبور:' : 'Password:'}</span> <span class="text-muted">${pwText}</span></div>
                                </div>

                                <div class="dep-col-block">
                                    <div class="dep-addr-row">
                                        <span class="badge-network trc20">TRC20</span>
                                        <div class="address-chip dep-addr-chip" title="${escapeHtml(dep.trc20_address)}">
                                            <span>${escapeHtml(dep.trc20_address || '---')}</span>
                                            <button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(dep.trc20_address || '')}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button>
                                        </div>
                                    </div>
                                    <div class="dep-addr-row">
                                        <span class="dep-priv-label">KEY TRC20</span>
                                        <div class="address-chip dep-addr-chip dep-priv-chip" title="${escapeHtml(dep.trc20_private_key || '')}">
                                            <span>${escapeHtml(dep.trc20_private_key || '---')}</span>
                                            ${dep.trc20_private_key ? `<button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(dep.trc20_private_key)}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button>` : ''}
                                        </div>
                                    </div>
                                    <div class="dep-addr-row">
                                        <span class="badge-network bep20">BEP20</span>
                                        <div class="address-chip dep-addr-chip" title="${escapeHtml(dep.bep20_address)}">
                                            <span>${escapeHtml(dep.bep20_address || '---')}</span>
                                            <button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(dep.bep20_address || '')}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button>
                                        </div>
                                    </div>
                                    <div class="dep-addr-row">
                                        <span class="dep-priv-label">KEY BEP20</span>
                                        <div class="address-chip dep-addr-chip dep-priv-chip" title="${escapeHtml(dep.bep20_private_key || '')}">
                                            <span>${escapeHtml(dep.bep20_private_key || '---')}</span>
                                            ${dep.bep20_private_key ? `<button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(dep.bep20_private_key)}')"><svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button>` : ''}
                                        </div>
                                    </div>
                                </div>

                                <div class="dep-col-block">
                                    <div class="dep-totals-row">
                                        <span><strong>${currentLang === 'fa' ? 'کل واریز واقعی:' : 'Total Real:'}</strong> <span class="text-success font-bold">$${parseFloat(dep.total_deposited || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></span>
                                        <span class="text-muted">TRC20: $${parseFloat(dep.total_trc20 || 0).toFixed(2)} | BEP20: $${parseFloat(dep.total_bep20 || 0).toFixed(2)}</span>
                                    </div>
                                    <div class="dep-recent-list">${recentHtml}</div>
                                </div>

                                <div class="dep-col-action">
                                    ${doneBtnHtml}
                                </div>
                            </div>
                        </div>
                    `;
                }).join("");
            } else {
                container.innerHTML = `<div class="text-center py-4 text-muted">${t('no_records')}</div>`;
            }
        } catch (err) {
            container.innerHTML = `<div class="text-center py-4 text-danger">Failed to load network depositors.</div>`;
        }
    }

    async function loadPendingWithdrawals() {
        const tbody = document.getElementById("pendingWithdrawalsBody");
        tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">${t('loading_data')}</td></tr>`;

        try {
            const res = await fetch(resolveApiUrl("/api/admin/withdrawals/pending"), { credentials: "include" });
            const data = await res.json();

            if (data.success && data.withdrawals && data.withdrawals.length > 0) {
                tbody.innerHTML = data.withdrawals.map(w => {
                    const days = parseInt(w.days_since_last_action || 0);
                    const tierInfo = evaluateFeeTier(days);
                    const destAddr = w.dest_address || '---';

                    return `
                        <tr>
                            <td><span class="font-bold text-gold">${escapeHtml(w.tx_id)}</span></td>
                            <td>
                                <div><strong>${escapeHtml(w.username)}</strong></div>
                                <small class="text-muted">UID: ${escapeHtml(w.uid)}</small>
                            </td>
                            <td><span class="badge-status badge-info">${escapeHtml(w.type)}</span></td>
                            <td>${renderNetworkBadge(w.network)}</td>
                            <td>
                                <div class="address-chip" title="${escapeHtml(destAddr)}">
                                    <span>${escapeHtml(destAddr)}</span>
                                    <button class="copy-icon-btn" onclick="window.AdminApp.copyText('${escapeHtml(destAddr)}')">
                                        <svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                                    </button>
                                </div>
                            </td>
                            <td class="font-bold">$${parseFloat(w.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td>
                                <div class="fee-tier-pill">
                                    <span class="fee-tier-badge ${tierInfo.cssClass}">${tierInfo.label}</span>
                                    <span class="cooldown-days-label">${days} ${currentLang === 'fa' ? 'روز گذشته' : 'days elapsed'}</span>
                                </div>
                            </td>
                            <td class="font-bold text-success">$${parseFloat(w.net_amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                            <td>
                                <div class="card-actions">
                                    <button class="adm-btn btn-success btn-sm" onclick="window.AdminApp.approveWithdrawal('${w.tx_id}')">Approve</button>
                                    <button class="adm-btn btn-danger btn-sm" onclick="window.AdminApp.openRejectModal('${w.tx_id}')">Reject</button>
                                </div>
                            </td>
                        </tr>
                    `;
                }).join("");
            } else {
                tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-muted">${t('no_records')}</td></tr>`;
            }
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="9" class="text-center py-4 text-danger">Failed to load withdrawals.</td></tr>`;
        }
    }

    function evaluateFeeTier(days) {
        if (days < 10) {
            return { label: currentLang === 'fa' ? 'مسدود (زیر ۱۰ روز)' : 'Blocked (< 10 Days)', cssClass: 'tier-danger' };
        } else if (days >= 10 && days < 15) {
            return { label: currentLang === 'fa' ? 'پله ۵٪ کارمزد' : '5% Fee Tier', cssClass: 'tier-orange' };
        } else if (days >= 15 && days < 25) {
            return { label: currentLang === 'fa' ? 'پله ۳٪ کارمزد' : '3% Fee Tier', cssClass: 'tier-yellow' };
        } else if (days >= 25 && days < 35) {
            return { label: currentLang === 'fa' ? 'پله ۱٪ کارمزد' : '1% Fee Tier', cssClass: 'tier-blue' };
        } else if (days >= 35 && days <= 50) {
            return { label: currentLang === 'fa' ? 'پله ۰٪ (رایگان)' : '0% Free Tier', cssClass: 'tier-free' };
        } else {
            return { label: currentLang === 'fa' ? '۰٪ + ۳٪ پاداش' : '0% + 3% Bonus', cssClass: 'tier-bonus' };
        }
    }

    async function loadFinanceHistory() {
        const tbody = document.getElementById("financeHistoryBody");
        tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">${t('loading_data')}</td></tr>`;

        try {
            const res = await fetch(resolveApiUrl("/api/admin/finance/history"), { credentials: "include" });
            const data = await res.json();

            if (data.success && data.history && data.history.length > 0) {
                tbody.innerHTML = data.history.map(h => `
                    <tr>
                        <td class="font-bold text-gold">${escapeHtml(h.tx_id)}</td>
                        <td>${escapeHtml(h.username)} <small class="text-muted">(${escapeHtml(h.uid)})</small></td>
                        <td>${renderTxTypeBadge(h.type)}</td>
                        <td class="font-bold">$${parseFloat(h.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td class="text-danger">$${parseFloat(h.fee || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td class="font-bold text-success">$${parseFloat(h.net_amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                        <td>${renderNetworkBadge(h.network)}</td>
                        <td>${renderStatusBadge(h.status)}</td>
                        <td><small class="text-muted">${escapeHtml(h.admin_note || '---')}</small></td>
                        <td>${formatDate(h.updated_at || h.created_at)}</td>
                    </tr>
                `).join("");
            } else {
                tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-muted">${t('no_records')}</td></tr>`;
            }
        } catch (err) {
            tbody.innerHTML = `<tr><td colspan="10" class="text-center py-4 text-danger">Failed to load finance history.</td></tr>`;
        }
    }

    async function loadYieldEngineData() {
        try {
            const res = await fetch(resolveApiUrl("/api/admin/yield/status"), { credentials: "include" });
            const data = await res.json();

            if (data.success) {
                const todayRate = parseFloat(data.today_rate || 1.15);
                const rateInput = document.getElementById("yieldInputRate");
                const dateInput = document.getElementById("yieldTargetDate");

                if (rateInput && !rateInput.value && todayRate > 0) {
                    rateInput.value = todayRate.toFixed(2);
                }
                if (dateInput) {
                    dateInput.value = data.today_date || new Date().toISOString().split('T')[0];
                }

                document.getElementById("monitorTodayRate").textContent = `${todayRate.toFixed(2)}%`;
                const distStatus = document.getElementById("monitorTodayStatus");
                if (distStatus) {
                    distStatus.textContent = data.is_distributed ? (currentLang === 'fa' ? 'بله، ثبت شد' : 'YES, COMPLETED') : (currentLang === 'fa' ? 'خیر، در انتظار ساعت ۲۱:۰۰' : 'NO, PENDING');
                    distStatus.className = `metric-state ${data.is_distributed ? 'text-success' : 'text-danger'}`;
                }

                document.getElementById("monitorEligibleUsers").textContent = `${data.eligible_users_count || 0} ${currentLang === 'fa' ? 'کاربر واجد شرایط' : 'Eligible Users'}`;

                const tbody = document.getElementById("yieldHistoryBody");
                if (data.history && data.history.length > 0) {
                    tbody.innerHTML = data.history.map((h, i) => `
                        <tr>
                            <td>${i + 1}</td>
                            <td>${formatDate(h.yield_date, true)}</td>
                            <td class="font-bold text-gold">${parseFloat(h.rate_percent).toFixed(2)}%</td>
                            <td>${h.is_distributed ? '<span class="badge-status badge-success">YES</span>' : '<span class="badge-status badge-warning">PENDING</span>'}</td>
                            <td>${h.distributed_at ? formatDate(h.distributed_at) : '---'}</td>
                        </tr>
                    `).join("");
                } else {
                    tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">${t('no_records')}</td></tr>`;
                }
            }
        } catch (err) {
            console.error("Yield engine error:", err);
        }
    }

    async function loadTickets() {
        const container = document.getElementById("ticketsContainer");
        const filterStatus = document.getElementById("filterTicketStatus") ? document.getElementById("filterTicketStatus").value : "";
        container.innerHTML = `<div class="text-center py-4 text-muted">${t('loading_tickets')}</div>`;

        try {
            const res = await fetch(resolveApiUrl(`/api/admin/tickets?status=${encodeURIComponent(filterStatus)}`), { credentials: "include" });
            const data = await res.json();

            if (data.success && data.tickets && data.tickets.length > 0) {
                container.innerHTML = data.tickets.map(tk => `
                    <div class="ticket-item-row ${activeTicketId === tk.id ? 'active' : ''}" onclick="window.AdminApp.openTicketConversation(${tk.id})">
                        <div class="ticket-row-header">
                            <span class="ticket-number-tag">${escapeHtml(tk.ticket_number || tk.ticket_code)}</span>
                            ${renderTicketStatusBadge(tk.status)}
                        </div>
                        <div class="ticket-row-subject">${escapeHtml(tk.subject)}</div>
                        <div class="ticket-row-meta">
                            <span>UID: ${escapeHtml(tk.uid)}</span>
                            <span>${formatDate(tk.created_at, true)}</span>
                        </div>
                    </div>
                `).join("");
            } else {
                container.innerHTML = `<div class="text-center py-4 text-muted">${t('no_records')}</div>`;
            }
        } catch (err) {
            container.innerHTML = `<div class="text-center py-4 text-danger">Failed to load support tickets.</div>`;
        }
    }

    async function openTicketConversation(ticketId) {
        activeTicketId = ticketId;
        document.getElementById("ticketEmptyState").classList.add("hidden");
        const activeState = document.getElementById("ticketActiveState");
        activeState.classList.remove("hidden");

        document.querySelectorAll(".ticket-item-row").forEach(el => el.classList.remove("active"));

        try {
            const res = await fetch(resolveApiUrl(`/api/admin/tickets/${ticketId}`), { credentials: "include" });
            const data = await res.json();

            if (data.success) {
                const tk = data.ticket;
                document.getElementById("activeTicketNumber").textContent = tk.ticket_number || tk.ticket_code;
                document.getElementById("activeTicketCategory").textContent = tk.category || tk.department;
                document.getElementById("activeTicketSubject").textContent = tk.subject;
                document.getElementById("activeTicketUserMeta").textContent = `${currentLang === 'fa' ? 'کاربر:' : 'User:'} ${tk.username} (UID: ${tk.uid}, Email: ${tk.email || 'N/A'})`;

                const chatBox = document.getElementById("ticketChatBox");
                chatBox.innerHTML = (data.replies || []).map(r => `
                    <div class="chat-bubble ${r.sender_role}">
                        <div class="bubble-text">${escapeHtml(r.message)}</div>
                        <div class="bubble-meta">
                            <span>${r.sender_role === 'admin' ? 'ADM Official Support' : escapeHtml(tk.username)}</span>
                            <span>${formatDate(r.created_at)}</span>
                        </div>
                    </div>
                `).join("");

                chatBox.scrollTop = chatBox.scrollHeight;
            }
        } catch (err) {
            showToast("Failed to load conversation", "error");
        }
    }

    function bindGlobalEvents() {
        document.querySelectorAll("[data-close]").forEach(btn => {
            btn.addEventListener("click", function () {
                const targetId = this.getAttribute("data-close");
                closeModal(targetId);
            });
        });

        const searchInput = document.getElementById("userSearchInput");
        if (searchInput) searchInput.addEventListener("input", debounce(loadUsers, 400));
        const roleFilter = document.getElementById("filterUserRole");
        if (roleFilter) roleFilter.addEventListener("change", loadUsers);
        const kycFilter = document.getElementById("filterUserKyc");
        if (kycFilter) kycFilter.addEventListener("change", loadUsers);

        document.querySelectorAll(".user-stat-filter-card").forEach(card => {
            const onSelectStat = function () {
                currentInvestorFilter = card.getAttribute("data-investor-filter") || "all";
                document.querySelectorAll(".users-sub-nav .sub-nav-btn").forEach(b => {
                    b.classList.toggle("active", b.getAttribute("data-user-sub") === "directory");
                });
                document.querySelectorAll(".user-sub-view-pane").forEach(p => {
                    p.classList.toggle("active", p.id === "subview-user-directory");
                });
                loadUsers();
            };
            card.addEventListener("click", onSelectStat);
            card.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectStat();
                }
            });
        });

        document.querySelectorAll(".users-sub-nav .sub-nav-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                const sub = this.getAttribute("data-user-sub");
                document.querySelectorAll(".users-sub-nav .sub-nav-btn").forEach(b => b.classList.remove("active"));
                this.classList.add("active");
                document.querySelectorAll(".user-sub-view-pane").forEach(p => p.classList.remove("active"));
                const targetPane = document.getElementById(`subview-user-${sub}`);
                if (targetPane) targetPane.classList.add("active");
                if (sub === "directory") loadUsers();
                if (sub === "kyc") loadKycRecords();
            });
        });

        const kycSearchInput = document.getElementById("kycSearchInput");
        if (kycSearchInput) kycSearchInput.addEventListener("input", debounce(loadKycRecords, 400));
        const kycListStatusFilter = document.getElementById("filterKycListStatus");
        if (kycListStatusFilter) kycListStatusFilter.addEventListener("change", loadKycRecords);
        const btnRefreshKycList = document.getElementById("btnRefreshKycList");
        if (btnRefreshKycList) btnRefreshKycList.addEventListener("click", loadKycRecords);

        document.querySelectorAll("#adminTeamGenTabs .team-gen-tab-btn").forEach(btn => {
            btn.addEventListener("click", function () {
                activeUserTeamMemberFilter = "ALL";
                renderAdminUserTeamGeneration(this.getAttribute("data-gen"));
            });
        });

        document.querySelectorAll("#adminTeamGenSummary .team-gen-stat-box.clickable").forEach(box => {
            const onFilterBox = function () {
                activeUserTeamMemberFilter = box.getAttribute("data-member-filter") || "ALL";
                renderAdminUserTeamGeneration(activeUserTeamGen);
            };
            box.addEventListener("click", onFilterBox);
            box.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onFilterBox();
                }
            });
        });

        const btnZoomIn = document.getElementById("btnKycZoomIn");
        const btnZoomOut = document.getElementById("btnKycZoomOut");
        const btnZoomReset = document.getElementById("btnKycZoomReset");
        const zoomImg = document.getElementById("kycZoomImage");
        const applyZoom = () => {
            if (zoomImg) zoomImg.style.transform = `scale(${kycZoomScale})`;
            if (btnZoomReset) btnZoomReset.textContent = `${Math.round(kycZoomScale * 100)}%`;
        };
        if (btnZoomIn) btnZoomIn.addEventListener("click", () => { kycZoomScale = Math.min(3, kycZoomScale + 0.25); applyZoom(); });
        if (btnZoomOut) btnZoomOut.addEventListener("click", () => { kycZoomScale = Math.max(0.5, kycZoomScale - 0.25); applyZoom(); });
        if (btnZoomReset) btnZoomReset.addEventListener("click", () => { kycZoomScale = 1; applyZoom(); });

        const ticketFilter = document.getElementById("filterTicketStatus");
        if (ticketFilter) ticketFilter.addEventListener("change", loadTickets);

        const btnRefLive = document.getElementById("btnRefreshLiveStream");
        if (btnRefLive) btnRefLive.addEventListener("click", () => { loadOverviewMetrics(); loadLiveTransactions(); });
        const btnRefW = document.getElementById("btnRefreshWithdrawals");
        if (btnRefW) btnRefW.addEventListener("click", loadPendingWithdrawals);
        const btnRefDep = document.getElementById("btnRefreshDeposits");
        if (btnRefDep) btnRefDep.addEventListener("click", loadRealDeposits);
        const btnRefH = document.getElementById("btnRefreshFinHistory");
        if (btnRefH) btnRefH.addEventListener("click", loadFinanceHistory);

        const formBal = document.getElementById("formBalanceAdjust");
        if (formBal) {
            formBal.addEventListener("submit", async function (e) {
                e.preventDefault();
                const userId = document.getElementById("adjustUserId").value;
                const mode = document.getElementById("adjustActionType").value;
                const bucket = document.getElementById("adjustTargetBucket").value;
                const rawAmount = document.getElementById("adjustAmount").value;
                const normalizedAmount = normalizeAmountInput(rawAmount);
                const amount = parseFloat(normalizedAmount);
                const reason = document.getElementById("adjustReason").value.trim();

                if (isNaN(amount) || amount <= 0) {
                    showToast(currentLang === 'fa' ? "لطفاً یک مبلغ عددی معتبر وارد کنید." : "Please enter a valid numeric amount.", "error");
                    return;
                }

                try {
                    const res = await fetch(resolveApiUrl("/api/admin/users/adjust_balance"), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ user_id: userId, mode, bucket, amount, reason })
                    });
                    const d = await res.json();
                    if (d.success) {
                        showToast(d.message || t('msg_operation_success'), "success");
                        closeModal("modalBalanceAdjust");
                        loadUsers();
                    } else {
                        showToast(d.message || "Adjustment failed", "error");
                    }
                } catch (err) {
                    showToast("Server communication error", "error");
                }
            });
        }

        const formRej = document.getElementById("formRejectWithdrawal");
        if (formRej) {
            formRej.addEventListener("submit", async function (e) {
                e.preventDefault();
                const txId = document.getElementById("rejectTxId").value;
                const reason = document.getElementById("rejectReasonNote").value.trim();

                try {
                    const res = await fetch(resolveApiUrl("/api/admin/withdrawals/reject"), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ tx_id: txId, reason })
                    });
                    const d = await res.json();
                    if (d.success) {
                        showToast(d.message || "Withdrawal rejected & refunded", "success");
                        closeModal("modalRejectWithdrawal");
                        loadPendingWithdrawals();
                        loadPendingCounters();
                    } else {
                        showToast(d.message || "Failed to reject", "error");
                    }
                } catch (err) {
                    showToast("Error processing request", "error");
                }
            });
        }

        const formYield = document.getElementById("formSetDailyRate");
        if (formYield) {
            formYield.addEventListener("submit", async function (e) {
                e.preventDefault();
                const rate = parseFloat(document.getElementById("yieldInputRate").value);
                const targetDate = document.getElementById("yieldTargetDate").value;

                try {
                    const res = await fetch(resolveApiUrl("/api/admin/yield/set_rate"), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ rate, target_date: targetDate })
                    });
                    const d = await res.json();
                    if (d.success) {
                        showToast(d.message || "Rate preset saved", "success");
                        loadYieldEngineData();
                    } else {
                        showToast(d.message || "Could not save rate", "error");
                    }
                } catch (err) {
                    showToast("Server error", "error");
                }
            });
        }

        const btnDistribute = document.getElementById("btnExecuteDistribution");
        const btnQuickDist = document.getElementById("btnQuickDistribute");

        const executeDist = async () => {
            if (!confirm(currentLang === 'fa' ? 'آیا از ثبت آنی شاخص برای کلیه کاربران واجد شرایط اطمینان دارید؟' : 'Are you sure you want to execute instant batch yield distribution?')) return;
            try {
                const res = await fetch(resolveApiUrl("/api/admin/yield/distribute"), {
                    method: "POST",
                    credentials: "include"
                });
                const d = await res.json();
                if (d.success) {
                    showToast(d.message || "Daily yield distribution completed successfully!", "success");
                    loadYieldEngineData();
                    loadOverviewMetrics();
                } else {
                    showToast(d.message || "Distribution halted", "error");
                }
            } catch (err) {
                showToast("Execution request failed", "error");
            }
        };

        if (btnDistribute) btnDistribute.addEventListener("click", executeDist);
        if (btnQuickDist) btnQuickDist.addEventListener("click", executeDist);

        const formReply = document.getElementById("formTicketReply");
        if (formReply) {
            formReply.addEventListener("submit", async function (e) {
                e.preventDefault();
                if (!activeTicketId) return;
                const msgInput = document.getElementById("replyMessageText");
                const message = msgInput.value.trim();
                if (!message) return;

                try {
                    const res = await fetch(resolveApiUrl("/api/admin/tickets/reply"), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ ticket_id: activeTicketId, message })
                    });
                    const d = await res.json();
                    if (d.success) {
                        msgInput.value = "";
                        openTicketConversation(activeTicketId);
                        loadPendingCounters();
                        loadTickets();
                        showToast("Reply sent to user", "success");
                    } else {
                        showToast(d.message || "Failed to send reply", "error");
                    }
                } catch (err) {
                    showToast("Network failure", "error");
                }
            });
        }

        const btnCloseTk = document.getElementById("btnCloseTicket");
        if (btnCloseTk) {
            btnCloseTk.addEventListener("click", async function () {
                if (!activeTicketId) return;
                if (!confirm("Are you sure you want to close this ticket?")) return;

                try {
                    const res = await fetch(resolveApiUrl("/api/admin/tickets/close"), {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        credentials: "include",
                        body: JSON.stringify({ ticket_id: activeTicketId })
                    });
                    const d = await res.json();
                    if (d.success) {
                        showToast("Ticket closed", "success");
                        loadTickets();
                        loadPendingCounters();
                        document.getElementById("ticketActiveState").classList.add("hidden");
                        document.getElementById("ticketEmptyState").classList.remove("hidden");
                    } else {
                        showToast(d.message || "Error closing ticket", "error");
                    }
                } catch (err) {
                    showToast("Error closing ticket", "error");
                }
            });
        }

        const logoutBtn = document.getElementById("adminLogoutBtn");
        if (logoutBtn) {
            logoutBtn.addEventListener("click", () => {
                window.location.href = "profile.html";
            });
        }
    }

    function openModal(modalId) {
        const m = document.getElementById(modalId);
        if (m) m.classList.add("active");
    }

    function closeModal(modalId) {
        const m = document.getElementById(modalId);
        if (m) m.classList.remove("active");
    }

    function showToast(message, type = "success") {
        const container = document.getElementById("toastContainer");
        if (!container) return;
        const toast = document.createElement("div");
        toast.className = `adm-toast ${type}`;
        toast.textContent = message;
        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = "0";
            setTimeout(() => toast.remove(), 250);
        }, 3200);
    }

    function debounce(func, delay) {
        let timer;
        return function (...args) {
            clearTimeout(timer);
            timer = setTimeout(() => func.apply(this, args), delay);
        };
    }

    function escapeHtml(str) {
        if (!str) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function formatDate(dateStr, dateOnly = false) {
        if (!dateStr) return "---";
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return dateStr;
        if (dateOnly) {
            return d.toISOString().split("T")[0];
        }
        return d.toISOString().replace("T", " ").substring(0, 16);
    }

    function renderNetworkBadge(network) {
        const net = (network || "TRC20").toUpperCase();
        if (net === "TRC20") return '<span class="badge-network trc20">TRC20</span>';
        if (net === "BEP20") return '<span class="badge-network bep20">BEP20</span>';
        return `<span class="badge-network internal">${escapeHtml(net)}</span>`;
    }

    function renderStatusBadge(status) {
        const st = (status || "").toLowerCase();
        if (st === "completed" || st === "verified" || st === "active") return `<span class="badge-status badge-success">${st}</span>`;
        if (st === "pending") return `<span class="badge-status badge-warning">${st}</span>`;
        if (st === "rejected" || st === "banned") return `<span class="badge-status badge-danger">${st}</span>`;
        return `<span class="badge-status badge-muted">${st}</span>`;
    }

    function renderTxTypeBadge(type) {
        const tMap = {
            deposit: "badge-success",
            compound: "badge-info",
            withdraw_profit: "badge-warning",
            withdraw_principal: "badge-danger"
        };
        const cls = tMap[type] || "badge-muted";
        return `<span class="badge-status ${cls}">${escapeHtml(type)}</span>`;
    }

    function renderKycBadge(kycStatus) {
        const st = (kycStatus || "unverified").toLowerCase();
        if (st === "verified") return '<span class="badge-status badge-success">Verified</span>';
        if (st === "pending") return '<span class="badge-status badge-warning">Pending</span>';
        if (st === "rejected") return '<span class="badge-status badge-danger">Rejected</span>';
        return '<span class="badge-status badge-muted">Unverified</span>';
    }

    function renderUserStatusBadge(status) {
        const st = (status || "active").toLowerCase();
        if (st === "active") return '<span class="badge-status badge-success">Active</span>';
        if (st === "suspended") return '<span class="badge-status badge-warning">Suspended</span>';
        return '<span class="badge-status badge-danger">Banned</span>';
    }

    function renderTicketStatusBadge(status) {
        const st = (status || "pending").toLowerCase();
        if (st === "pending") return '<span class="badge-status badge-warning">Open</span>';
        if (st === "answered") return '<span class="badge-status badge-success">Answered</span>';
        return '<span class="badge-status badge-muted">Closed</span>';
    }

    window.AdminApp = {
        openBalanceModal: function (userId, username, uid) {
            document.getElementById("adjustUserId").value = userId;
            document.getElementById("adjustUserDisplay").textContent = `Target: ${username} (UID: ${uid})`;
            document.getElementById("adjustAmount").value = "";
            document.getElementById("adjustReason").value = "";
            openModal("modalBalanceAdjust");
        },

        openRejectModal: function (txId) {
            document.getElementById("rejectTxId").value = txId;
            document.getElementById("rejectReasonNote").value = "";
            openModal("modalRejectWithdrawal");
        },

        approveWithdrawal: async function (txId) {
            if (!confirm(`Are you sure you want to approve payout for TX: ${txId}?`)) return;
            try {
                const res = await fetch(resolveApiUrl("/api/admin/withdrawals/approve"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ tx_id: txId })
                });
                const d = await res.json();
                if (d.success) {
                    showToast(d.message || "Withdrawal approved successfully", "success");
                    loadPendingWithdrawals();
                    loadPendingCounters();
                } else {
                    showToast(d.message || "Approval failed", "error");
                }
            } catch (err) {
                showToast("Request failed", "error");
            }
        },

        toggleUserRole: async function (userId, currentRole) {
            const newRole = currentRole === "admin" ? "user" : "admin";
            if (!confirm(`Change role of User #${userId} to "${newRole}"?`)) return;
            try {
                const res = await fetch(resolveApiUrl("/api/admin/users/toggle_role"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ user_id: userId, new_role: newRole })
                });
                const d = await res.json();
                if (d.success) {
                    showToast("Role updated", "success");
                    loadUsers();
                } else {
                    showToast(d.message || "Failed to update role", "error");
                }
            } catch (err) {
                showToast("Failed to update role", "error");
            }
        },

        toggleUserStatus: async function (userId, currentStatus) {
            const newStatus = currentStatus === "banned" ? "active" : "banned";
            if (!confirm(`Set user account status to "${newStatus}"?`)) return;
            try {
                const res = await fetch(resolveApiUrl("/api/admin/users/toggle_status"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ user_id: userId, new_status: newStatus })
                });
                const d = await res.json();
                if (d.success) {
                    showToast("User status updated", "success");
                    loadUsers();
                } else {
                    showToast(d.message || "Status toggle failed", "error");
                }
            } catch (err) {
                showToast("Status toggle failed", "error");
            }
        },

        copyText: function (text) {
            if (!text || text === 'N/A') return;
            navigator.clipboard.writeText(text).then(() => {
                showToast(t('msg_copied'), "success");
            }).catch(() => {
                showToast("Failed to copy", "error");
            });
        },

        openTicketConversation: function (ticketId) {
            openTicketConversation(ticketId);
        },

        openUserTeamModal: async function (userId) {
            const briefEl = document.getElementById("teamModalUserBrief");
            const tbody = document.getElementById("adminTeamMembersBody");
            if (briefEl) briefEl.textContent = t('loading_data');
            if (tbody) tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">${t('loading_data')}</td></tr>`;
            openModal("modalUserTeam");

            try {
                const res = await fetch(resolveApiUrl(`/api/admin/users/${userId}/team`), { credentials: "include" });
                const data = await res.json();
                if (!data.success) {
                    showToast(data.message || "Failed to load team", "error");
                    return;
                }
                activeUserTeamData = data;
                activeUserTeamGen = "L1";
                activeUserTeamMemberFilter = "ALL";

                for (let i = 1; i <= 5; i++) {
                    const cntEl = document.getElementById(`admGenCountL${i}`);
                    if (cntEl) cntEl.textContent = (data.generations && data.generations[`L${i}`]) ? data.generations[`L${i}`].members : 0;
                }

                const u = data.user || {};
                const ld = data.leader;
                const leaderInfo = ld
                    ? `${escapeHtml(ld.username)} (UID: ${escapeHtml(ld.uid)} | ${escapeHtml(ld.referral_code)})`
                    : t('no_leader_root');

                if (briefEl) {
                    briefEl.innerHTML = `
                        <div><strong>${escapeHtml(u.username || '')}</strong> <span class="user-uid-pill">UID: ${escapeHtml(u.uid || '')}</span> <span class="key-mini-chip">${escapeHtml(u.referral_code || '')}</span></div>
                        <div style="margin-top:6px; font-size:12.5px; color:var(--text-secondary);">${t('leader_label')} <span style="color:var(--primary);">${leaderInfo}</span></div>
                    `;
                }

                renderAdminUserTeamGeneration("L1");
            } catch (err) {
                showToast("Error loading user team", "error");
            }
        },

        openKycDetailModal: async function (userId) {
            const bodyEl = document.getElementById("kycDetailBody");
            if (bodyEl) bodyEl.innerHTML = `<div class="text-center py-4 text-muted">${t('loading_data')}</div>`;
            openModal("modalKycDetail");

            try {
                const res = await fetch(resolveApiUrl(`/api/admin/users/${userId}/kyc`), { credentials: "include" });
                const data = await res.json();
                if (!data.success || !data.kyc) {
                    if (bodyEl) bodyEl.innerHTML = `<div class="text-center py-4 text-danger">${escapeHtml(data.message || 'KYC not found')}</div>`;
                    return;
                }
                const k = data.kyc;
                currentKycDetailData = k;

                const renderDocCard = (title, isMatchedType) => {
                    const hasFront = isMatchedType && Boolean(k.front_image);
                    const hasBack = isMatchedType && Boolean(k.back_image);
                    if (!hasFront && !hasBack) {
                        return `
                            <div class="kyc-doc-card">
                                <div class="kyc-doc-card-title">${escapeHtml(title)}</div>
                                <div class="kyc-doc-empty">${t('doc_not_provided')}</div>
                            </div>
                        `;
                    }
                    const frontHtml = hasFront ? `
                        <div class="kyc-doc-thumb-item">
                            <span class="kyc-doc-side-lbl">${t('doc_front')}</span>
                            <div class="kyc-doc-thumb-wrap" onclick="window.AdminApp.openKycZoomModal('front', '${escapeHtml(title)} - ${escapeHtml(t('doc_front'))}')">
                                <img class="kyc-doc-thumb" src="${escapeHtml(k.front_image)}" alt="${escapeHtml(title)}">
                            </div>
                        </div>
                    ` : '';
                    const backHtml = hasBack ? `
                        <div class="kyc-doc-thumb-item">
                            <span class="kyc-doc-side-lbl">${t('doc_back')}</span>
                            <div class="kyc-doc-thumb-wrap" onclick="window.AdminApp.openKycZoomModal('back', '${escapeHtml(title)} - ${escapeHtml(t('doc_back'))}')">
                                <img class="kyc-doc-thumb" src="${escapeHtml(k.back_image)}" alt="${escapeHtml(title)}">
                            </div>
                        </div>
                    ` : '';
                    return `
                        <div class="kyc-doc-card has-doc">
                            <div class="kyc-doc-card-title">${escapeHtml(title)}</div>
                            <div class="kyc-doc-thumbs-row">${frontHtml}${backHtml}</div>
                            <div class="kyc-doc-zoom-hint">${t('click_to_zoom')}</div>
                        </div>
                    `;
                };

                bodyEl.innerHTML = `
                    <div class="kyc-detail-grid">
                        <div class="kyc-info-item"><span class="kyc-info-lbl">UID / Username:</span> <strong>${escapeHtml(k.uid)} — ${escapeHtml(k.username)}</strong></div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">${t('col_contact')}:</span> <strong>${escapeHtml(k.contact)}</strong></div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">${t('col_kyc_fullname')}:</span> <strong class="text-gold">${escapeHtml(k.full_name)}</strong></div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">${t('col_kyc_birthdate')}:</span> <strong>${escapeHtml(k.birth_date)}</strong></div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">${t('col_kyc_doc')}:</span> <strong>${escapeHtml(formatDocTypeLabel(k.doc_type))} (${escapeHtml(k.doc_number)})</strong></div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">${t('col_kyc')}:</span> ${renderKycBadge(k.kyc_status)}</div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">${t('col_date')}:</span> <span>${escapeHtml(k.submitted_at)}</span></div>
                        <div class="kyc-info-item"><span class="kyc-info-lbl">Reviewed:</span> <span>${escapeHtml(k.reviewed_at)}</span></div>
                    </div>
                    <div class="kyc-doc-cards-grid">
                        ${renderDocCard(t('doc_national_id'), k.doc_type === 'national_id')}
                        ${renderDocCard(t('doc_passport'), k.doc_type === 'passport')}
                        ${renderDocCard(t('doc_driving_license'), k.doc_type === 'driving_license')}
                    </div>
                `;
            } catch (err) {
                if (bodyEl) bodyEl.innerHTML = `<div class="text-center py-4 text-danger">Error loading KYC details.</div>`;
            }
        },

        openKycZoomModal: function (side, title) {
            if (!currentKycDetailData) return;
            const src = side === 'back' ? currentKycDetailData.back_image : currentKycDetailData.front_image;
            if (!src) return;
            kycZoomScale = 1;
            const zoomImg = document.getElementById("kycZoomImage");
            const zoomTitle = document.getElementById("kycZoomTitle");
            const btnReset = document.getElementById("btnKycZoomReset");
            if (zoomImg) {
                zoomImg.src = src;
                zoomImg.style.transform = "scale(1)";
            }
            if (zoomTitle) zoomTitle.textContent = title || "Document Preview";
            if (btnReset) btnReset.textContent = "100%";
            openModal("modalKycImageZoom");
        },

        markDepositDone: async function (userId) {
            try {
                const res = await fetch(resolveApiUrl("/api/admin/deposits/mark_done"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ user_id: userId })
                });
                const d = await res.json();
                if (d.success) {
                    showToast(t('msg_operation_success'), "success");
                    loadRealDeposits();
                    loadPendingCounters();
                } else {
                    showToast(d.message || "Operation failed", "error");
                }
            } catch (err) {
                showToast("Request failed", "error");
            }
        }
    };

})();