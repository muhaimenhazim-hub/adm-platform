# -*- coding: utf-8 -*-
"""
================================================================================
ADM Investment Platform - Team & Multi-Level Marketing Backend Module
File: team.py
Blueprint: team_bp
Prefix: /api/team
Database: Configured centrally via config.py (Unified Connection Hub)
================================================================================
Golden Business Rules:
1. Minimum $50 active capital and KYC 'verified' required to earn referral bonuses.
2. Direct deposit bonus (First deposit only): L1: 8%, L2: 2%, L3: 1%.
3. Daily team profit commission (Nightly 21:00 AF Time): L1: 10%, L2: 5%, L3: 3%, L4: 2%, L5: 1%.
4. Leader Capital Cap: Basis = min(member_capital, leader_active_capital).
5. 10-Day Retention Rule: All earnings (daily profit, team commissions, referral bonus)
   mature into withdrawable_profit only after 10 full days (864,000 seconds).
================================================================================
"""

import math
from datetime import datetime, date, timezone, timedelta
from decimal import Decimal, ROUND_HALF_UP
from flask import Blueprint, jsonify, request, session
import pymysql
from config import get_db

team_bp = Blueprint('team_bp', __name__, url_prefix='/api/team')

# تعریف دقیق منطقه زمانی رسمی افغانستان (UTC + 4:30)
AFT_TZ = timezone(timedelta(hours=4, minutes=30))


def get_profit_cycle_state():
    """
    محاسبه وضعیت چرخه سود روزانه بر اساس ساعت رسمی افغانستان (UTC+4:30):
    - ساعت آزادسازی و واریز سود روزانه رأس ساعت ۲۱:۰۰ به وقت افغانستان (معادل ۱۶:۳۰ UTC) است.
    """
    aft_now = datetime.now(AFT_TZ)
    current_aft_date = aft_now.date()
    release_threshold_aft = datetime(
        current_aft_date.year, current_aft_date.month, current_aft_date.day,
        21, 0, 0, tzinfo=AFT_TZ
    )
    is_released = (aft_now >= release_threshold_aft)
    return current_aft_date, is_released, aft_now


def get_deterministic_daily_rate(date_obj):
    """تولید نرخ قطعی و ثابت روزانه بین ۰.۸۰٪ تا ۱.۳۰٪ بر اساس تاریخ"""
    seed = date_obj.year * 10000 + date_obj.month * 100 + date_obj.day
    val = (math.sin(seed * 12.9898) * 43758.5453) % 1.0
    return round(0.80 + (abs(val) * 0.50), 2)


def get_or_create_daily_rate(cursor, date_obj):
    """واکشی یا ثبت نرخ روزانه در دیتابیس جهت تطابق ۱۰۰٪ بین تمام صفحات"""
    date_str = date_obj.strftime('%Y-%m-%d')
    cursor.execute("SELECT rate_percent, is_distributed FROM daily_yield_rates WHERE yield_date = %s", (date_str,))
    row = cursor.fetchone()
    if row:
        return float(row['rate_percent']), bool(row['is_distributed'])

    rate = get_deterministic_daily_rate(date_obj)
    try:
        cursor.execute(
            """
            INSERT INTO daily_yield_rates (yield_date, rate_percent, is_distributed, created_at)
            VALUES (%s, %s, 0, NOW())
            ON DUPLICATE KEY UPDATE rate_percent = rate_percent
            """,
            (date_str, rate)
        )
    except Exception:
        pass
    return rate, False


def _get_authenticated_user_id():
    """فقط از سشن رمزنگاری‌شده فلسک خوانده می‌شود (جلوگیری از IDOR)"""
    uid = session.get('user_id')
    try:
        return int(uid) if uid else None
    except Exception:
        return None


def _require_admin_session(cursor):
    """بررسی قطعی نقش ادمین و فعال بودن حساب از دیتابیس"""
    uid = _get_authenticated_user_id()
    if not uid:
        return None
    cursor.execute("SELECT id, role, status FROM users WHERE id = %s", (uid,))
    u = cursor.fetchone()
    if not u or u.get('role') != 'admin' or u.get('status') != 'active':
        return None
    return uid


def try_distribute_first_deposit_bonus(cursor, conn, downline_id, fallback_amount=None, auto_commit=False):
    """
    پرداخت آنی پاداش معرفی نخستین سرمایه‌گذاری (L1: 8%, L2: 2%, L3: 1%)
    فقط در صورتی اجرا می‌شود که:
    ۱. کاربر زیرمجموعه فعال باشد، احراز هویت (verified) داشته باشد و موجودی پایه فعال >= 50 داشته باشد.
    ۲. قبلاً برای این کاربر زیرمجموعه پاداش معرفی (DIRECT / first_deposit) ثبت نشده باشد.
    ۳. به هر لیدر تا ۳ سطح بالاتر (در صورت فعال بودن + احراز هویت + حداقل ۵۰ دلار سرمایه فعال در لحظه اعطا)
       با اعمال سقف سرمایه لیدر، بلافاصله به total_lifetime_profit افزوده می‌شود و پس از ۱۰ روز کامل آزاد می‌گردد.
    نکته: به صورت پیش‌فرض auto_commit=False است تا داخل تراکنش‌های اتمی (مثل deposit_watcher) اختلال ایجاد نکند.
    """
    cursor.execute("""
        SELECT COUNT(*) AS cnt FROM referral_commissions
        WHERE (member_id = %s OR downline_user_id = %s)
          AND type IN ('DIRECT', 'first_deposit')
    """, (downline_id, downline_id))
    if (cursor.fetchone() or {}).get('cnt', 0) > 0:
        return False

    cursor.execute("""
        SELECT u.id, u.kyc_status, u.status, COALESCE(b.active_capital, 0.0000) AS active_capital
        FROM users u
        LEFT JOIN user_balances b ON u.id = b.user_id
        WHERE u.id = %s
    """, (downline_id,))
    downline = cursor.fetchone()
    if not downline or downline.get('status') != 'active':
        return False

    downline_cap = Decimal(str(downline.get('active_capital') or '0.0000'))
    if downline.get('kyc_status') != 'verified' or downline_cap < Decimal('50.0000'):
        return False

    deposit_amount = None
    cursor.execute("""
        SELECT amount FROM investment_lots
        WHERE user_id = %s AND source = 'deposit'
        ORDER BY id ASC LIMIT 1
    """, (downline_id,))
    lot_row = cursor.fetchone()
    if lot_row and Decimal(str(lot_row['amount'])) > Decimal('0.0000'):
        deposit_amount = Decimal(str(lot_row['amount']))

    if deposit_amount is None:
        cursor.execute("""
            SELECT amount FROM transactions
            WHERE user_id = %s AND type = 'deposit' AND status = 'completed' AND net_amount > 0
              AND (admin_note IS NULL OR admin_note NOT LIKE 'Manual %%' OR admin_note LIKE 'Manual CREDIT on active_capital%%')
            ORDER BY id ASC LIMIT 1
        """, (downline_id,))
        tx_row = cursor.fetchone()
        if tx_row and Decimal(str(tx_row['amount'])) > Decimal('0.0000'):
            deposit_amount = Decimal(str(tx_row['amount']))

    if deposit_amount is None:
        if fallback_amount is not None and Decimal(str(fallback_amount)) > Decimal('0.0000'):
            deposit_amount = Decimal(str(fallback_amount))
        else:
            deposit_amount = downline_cap

    if deposit_amount <= Decimal('0.0000'):
        return False

    rates = {1: Decimal('0.0800'), 2: Decimal('0.0200'), 3: Decimal('0.0100')}
    curr_id = downline_id
    visited = {downline_id}
    distributed_any = False

    for level in range(1, 4):
        cursor.execute("SELECT referred_by FROM users WHERE id = %s", (curr_id,))
        u = cursor.fetchone()
        if not u or not u['referred_by']:
            break

        ref = u['referred_by']
        cursor.execute("SELECT id, kyc_status, status FROM users WHERE referral_code = %s LIMIT 1", (ref,))
        leader = cursor.fetchone()
        if not leader or leader['id'] in visited:
            break

        leader_id = leader['id']
        visited.add(leader_id)

        cursor.execute("SELECT active_capital FROM user_balances WHERE user_id = %s", (leader_id,))
        lb = cursor.fetchone()
        leader_cap = Decimal(str(lb['active_capital'])) if lb else Decimal('0.0000')

        if leader.get('status') == 'active' and leader.get('kyc_status') == 'verified' and leader_cap >= Decimal('50.0000'):
            capped_amount = min(deposit_amount, leader_cap)
            is_capped = 1 if deposit_amount > leader_cap else 0
            comm_rate = rates[level]
            comm_amount = (capped_amount * comm_rate).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

            if comm_amount > Decimal('0.00'):
                cursor.execute("""
                    UPDATE user_balances
                    SET total_lifetime_profit = total_lifetime_profit + %s
                    WHERE user_id = %s
                """, (comm_amount, leader_id))

                cursor.execute("""
                    INSERT INTO referral_commissions (
                        leader_id, downline_user_id, member_id, user_id,
                        generation_level, generation, type,
                        base_amount, member_capital, leader_active_cap, capped_amount,
                        commission_rate, applied_rate, commission_amount, amount,
                        is_capped, is_matured, created_at
                    )
                    VALUES (%s, %s, %s, %s, %s, %s, 'DIRECT', %s, %s, %s, %s, %s, %s, %s, %s, %s, 0, NOW())
                """, (
                    leader_id, downline_id, downline_id, downline_id,
                    level, f"L{level}",
                    deposit_amount, deposit_amount, leader_cap, capped_amount,
                    comm_rate, float(comm_rate * 100), comm_amount, comm_amount,
                    is_capped
                ))
                distributed_any = True

        curr_id = leader_id

    if auto_commit and distributed_any and conn:
        conn.commit()
    return distributed_any


def settle_team_commissions_for_date(cursor, d_obj, daily_rate, release_db, db_offset, user_cap_map, kyc_verified_map, users_meta, ref_to_id):
    """
    محاسبه فوق‌سریع و دقیق کمیسیون ۵ سطحی برای یک روز مشخص بدون حلقه کوئری در دیتابیس.
    فقط کاربرانی که پیش از release_db هم سرمایه >= 50 داشته‌اند و هم KYC تاییدشده داشته‌اند شامل می‌شوند.
    """
    commission_rates = {
        1: Decimal('0.1000'),
        2: Decimal('0.0500'),
        3: Decimal('0.0300'),
        4: Decimal('0.0200'),
        5: Decimal('0.0100')
    }
    rate_multiplier = Decimal(str(daily_rate)) / Decimal('100')
    release_db_str = release_db.strftime('%Y-%m-%d %H:%M:%S')

    day_start_aft = datetime(d_obj.year, d_obj.month, d_obj.day, 0, 0, 0, tzinfo=AFT_TZ)
    day_start_db = day_start_aft.astimezone(timezone.utc).replace(tzinfo=None) + db_offset
    day_end_db = day_start_db + timedelta(days=1)

    # جلوگیری از ثبت تکراری برای این روز با یک کوئری کلی
    cursor.execute("""
        SELECT leader_id, member_id
        FROM referral_commissions
        WHERE type = 'DAILY' AND created_at >= %s AND created_at < %s
    """, (day_start_db.strftime('%Y-%m-%d %H:%M:%S'), day_end_db.strftime('%Y-%m-%d %H:%M:%S')))
    existing_pairs = {(int(r['leader_id']), int(r['member_id'])) for r in (cursor.fetchall() or []) if r.get('member_id')}

    leader_totals = {}
    insert_rows = []

    for m_id, m_meta in users_meta.items():
        if m_meta['status'] != 'active' or m_meta['kyc_status'] != 'verified':
            continue
        m_kyc_at = kyc_verified_map.get(m_id)
        if m_kyc_at and m_kyc_at > release_db:
            continue

        m_cap = user_cap_map.get(m_id, Decimal('0.0000'))
        if m_cap < Decimal('50.0000'):
            continue

        member_daily_profit = (m_cap * rate_multiplier).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
        curr_ref = m_meta.get('referred_by')
        visited = {m_id}

        for level in range(1, 6):
            if not curr_ref:
                break
            l_id = ref_to_id.get(curr_ref)
            if not l_id or l_id in visited:
                break
            visited.add(l_id)

            l_meta = users_meta[l_id]
            l_kyc_at = kyc_verified_map.get(l_id)
            l_cap = user_cap_map.get(l_id, Decimal('0.0000'))

            if (
                l_meta['status'] == 'active'
                and l_meta['kyc_status'] == 'verified'
                and (not l_kyc_at or l_kyc_at <= release_db)
                and l_cap >= Decimal('50.0000')
                and (l_id, m_id) not in existing_pairs
            ):
                capped_basis = min(m_cap, l_cap)
                is_capped = 1 if m_cap > l_cap else 0
                comm_rate = commission_rates[level]
                comm_amt = ((capped_basis * rate_multiplier) * comm_rate).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

                if comm_amt > Decimal('0.00'):
                    existing_pairs.add((l_id, m_id))
                    leader_totals[l_id] = leader_totals.get(l_id, Decimal('0.00')) + comm_amt
                    insert_rows.append((
                        l_id, m_id, m_id, m_id,
                        level, f"L{level}",
                        member_daily_profit, m_cap, l_cap, capped_basis,
                        comm_rate, float(comm_rate * 100), comm_amt, comm_amt,
                        is_capped, release_db_str
                    ))

            curr_ref = l_meta.get('referred_by')

    if insert_rows:
        cursor.executemany("""
            INSERT INTO referral_commissions (
                leader_id, downline_user_id, member_id, user_id,
                generation_level, generation, type,
                base_amount, member_capital, leader_active_cap, capped_amount,
                commission_rate, applied_rate, commission_amount, amount,
                is_capped, is_matured, created_at
            )
            VALUES (%s, %s, %s, %s, %s, %s, 'DAILY', %s, %s, %s, %s, %s, %s, %s, %s, %s, 0, %s)
        """, insert_rows)

        for l_id, total_comm in leader_totals.items():
            cursor.execute("""
                UPDATE user_balances
                SET total_lifetime_profit = total_lifetime_profit + %s
                WHERE user_id = %s
            """, (total_comm, l_id))

    return len(insert_rows) > 0


def mature_referral_commissions(cursor):
    """
    بلوغ ۱۰ روز کامل (۸۶۴,۰۰۰ ثانیه = ۲۴۰ ساعت) برای کلیه کمیسیون‌های تیمی و پاداش معرفی
    """
    cursor.execute("""
        SELECT id, leader_id, amount
        FROM referral_commissions
        WHERE is_matured = 0
          AND TIMESTAMPDIFF(SECOND, created_at, NOW()) >= 864000
        FOR UPDATE
    """)
    matured_records = cursor.fetchall() or []
    if not matured_records:
        return False

    leader_additions = {}
    matured_ids = []
    for rec in matured_records:
        l_id = int(rec['leader_id'])
        amt = Decimal(str(rec['amount'] or '0.00'))
        if amt > Decimal('0.00'):
            leader_additions[l_id] = leader_additions.get(l_id, Decimal('0.00')) + amt
        matured_ids.append(int(rec['id']))

    for l_id, add_amt in leader_additions.items():
        cursor.execute("""
            UPDATE user_balances
            SET withdrawable_profit = withdrawable_profit + %s
            WHERE user_id = %s
        """, (add_amt, l_id))

    placeholders = ','.join(['%s'] * len(matured_ids))
    cursor.execute(f"UPDATE referral_commissions SET is_matured = 1 WHERE id IN ({placeholders})", tuple(matured_ids))
    return True


def settle_team_commissions_and_maturation(cursor, conn, current_date, is_released):
    """
    تابع هماهنگ‌کننده تسویه و بلوغ ۱۰ روزه کمیسیون‌ها (فراخوانی موتور یکپارچه)
    """
    from home import settle_daily_yields
    settle_daily_yields(cursor, conn, current_date, is_released)


@team_bp.route('/data', methods=['GET', 'POST'])
def get_team_overview():
    """
    دریافت کلیه اطلاعات آماری، تفکیک ۵ نسل و تاریخچه تراکنش‌های واقعی تیم کاربر
    """
    current_uid = _get_authenticated_user_id()
    if not current_uid:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            current_aft_date, is_released, _ = get_profit_cycle_state()

            # اجرای موتور یکپارچه تسویه روزانه و بلوغ ۱۰ روزه
            from home import settle_daily_yields
            settle_daily_yields(cursor, conn, current_aft_date, is_released)

            daily_rate, is_distributed_today = get_or_create_daily_rate(cursor, current_aft_date)

            cursor.execute("SELECT NOW() AS db_now, UTC_TIMESTAMP() AS db_utc")
            tz_row = cursor.fetchone()
            db_offset = tz_row['db_now'] - tz_row['db_utc']

            # ۱. دریافت اطلاعات لیدر
            cursor.execute("""
                SELECT u.id, u.uid, u.username, u.email, u.phone, u.role, u.status,
                       u.referral_code, u.referred_by, u.kyc_status,
                       COALESCE(b.active_capital, 0.00) AS active_capital,
                       COALESCE(b.withdrawable_profit, 0.00) AS withdrawable_profit,
                       COALESCE(b.total_lifetime_profit, 0.00) AS total_lifetime_profit
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                WHERE u.id = %s
            """, (current_uid,))
            leader = cursor.fetchone()

            if not leader or leader.get('status') != 'active':
                session.clear()
                return jsonify({"status": "unauthenticated", "message": "Account inactive or not found"}), 401

            leader_capital = float(leader['active_capital'])
            is_kyc_verified = (leader['kyc_status'] == 'verified')
            is_eligible = (leader_capital >= 50.00 and is_kyc_verified)

            referral_code = leader['referral_code'] or f"ADM-{leader['id']}"
            base_url = request.host_url.rstrip('/')
            referral_link = f"{base_url}/index.html?ref={referral_code}"

            # ۲. ساختار ۵ نسل زیرمجموعه
            cursor.execute("""
                SELECT u.id, u.uid, u.username, u.email, u.phone, u.referral_code, u.referred_by,
                       u.kyc_status, u.created_at,
                       COALESCE(b.active_capital, 0.00) AS active_capital,
                       b.updated_at AS balance_updated_at,
                       (SELECT MAX(il.start_date) FROM investment_lots il WHERE il.user_id = u.id AND il.status IN ('locked', 'unlocked')) AS lot_invest_date,
                       (SELECT MAX(t.created_at) FROM transactions t WHERE t.user_id = u.id AND t.type = 'deposit' AND t.status = 'completed' AND t.net_amount > 0 AND (t.admin_note IS NULL OR t.admin_note NOT LIKE 'Manual %' OR t.admin_note LIKE 'Manual CREDIT on active_capital%')) AS tx_invest_date
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                ORDER BY u.id DESC
            """)
            all_users = cursor.fetchall()

            ref_to_children = {}
            for u in all_users:
                ref = u.get('referred_by')
                if ref:
                    ref_to_children.setdefault(ref, []).append(u)

            generations = {
                'L1': {'members': 0, 'activeMembers': 0, 'inactiveMembers': 0, 'membersList': [], 'totalCapital': 0.00, 'directBonus': 0.00, 'dailyComm': 0.00, 'users': []},
                'L2': {'members': 0, 'activeMembers': 0, 'inactiveMembers': 0, 'membersList': [], 'totalCapital': 0.00, 'directBonus': 0.00, 'dailyComm': 0.00, 'users': []},
                'L3': {'members': 0, 'activeMembers': 0, 'inactiveMembers': 0, 'membersList': [], 'totalCapital': 0.00, 'directBonus': 0.00, 'dailyComm': 0.00, 'users': []},
                'L4': {'members': 0, 'activeMembers': 0, 'inactiveMembers': 0, 'membersList': [], 'totalCapital': 0.00, 'directBonus': 0.00, 'dailyComm': 0.00, 'users': []},
                'L5': {'members': 0, 'activeMembers': 0, 'inactiveMembers': 0, 'membersList': [], 'totalCapital': 0.00, 'directBonus': 0.00, 'dailyComm': 0.00, 'users': []}
            }

            current_codes = [referral_code] if referral_code else []
            all_downline_ids = set()

            for level in range(1, 6):
                key = f"L{level}"
                next_codes = []
                for p_code in current_codes:
                    children = ref_to_children.get(p_code, [])
                    for child in children:
                        if child['id'] not in all_downline_ids:
                            all_downline_ids.add(child['id'])
                            child_cap = float(child['active_capital'] or 0.0)
                            is_member_active = (child_cap >= 50.00)

                            generations[key]['members'] += 1
                            if is_member_active:
                                generations[key]['activeMembers'] += 1
                            else:
                                generations[key]['inactiveMembers'] += 1

                            raw_email = (child.get('email') or '').strip()
                            raw_phone = (child.get('phone') or '').strip()
                            if raw_email and not raw_email.endswith('@adm.local'):
                                contact_info = raw_email
                            elif raw_phone:
                                contact_info = raw_phone
                            else:
                                contact_info = raw_email or '-'

                            child_created = child.get('created_at')
                            reg_time_str = child_created.strftime("%Y-%m-%d %H:%M") if isinstance(child_created, datetime) else str(child_created or '---')[:16]

                            inv_dt = child.get('lot_invest_date') or child.get('tx_invest_date') or (child.get('balance_updated_at') if child_cap > 0 else None)
                            if child_cap > 0 and inv_dt:
                                inv_time_str = inv_dt.strftime("%Y-%m-%d %H:%M") if isinstance(inv_dt, datetime) else str(inv_dt)[:16]
                            else:
                                inv_time_str = '---'

                            generations[key]['membersList'].append({
                                "username": child.get('username') or "Member",
                                "contact": contact_info,
                                "registeredAt": reg_time_str,
                                "investedAt": inv_time_str,
                                "activeCapital": round(child_cap, 2),
                                "isActive": is_member_active
                            })

                            generations[key]['totalCapital'] += child_cap
                            generations[key]['users'].append(child['id'])
                            if child['referral_code']:
                                next_codes.append(child['referral_code'])
                current_codes = next_codes

            # ۳. استخراج تراکنش‌ها، پاداش‌های ثبت‌شده و تفکیک نسل‌ها
            total_network_earnings = 0.00
            today_referral_income = 0.00
            today_date_str = current_aft_date.strftime('%Y-%m-%d')
            tx_list = []
            date_rates_cache = {today_date_str: daily_rate}

            curr_month_year = current_aft_date.year
            curr_month_num = current_aft_date.month
            if curr_month_num == 1:
                prev_month_year = curr_month_year - 1
                prev_month_num = 12
            else:
                prev_month_year = curr_month_year
                prev_month_num = curr_month_num - 1

            this_month_earnings = 0.00
            prev_month_earnings = 0.00

            cursor.execute("""
                SELECT rc.*, u.uid, u.username, u.email, u.phone
                FROM referral_commissions rc
                LEFT JOIN users u ON (rc.member_id = u.id)
                WHERE rc.leader_id = %s
                ORDER BY rc.id DESC
            """, (current_uid,))
            raw_txs = cursor.fetchall()

            for tx in raw_txs:
                amt = float(tx.get('amount') or 0.0)
                created_at = tx.get('created_at')
                if isinstance(created_at, datetime):
                    created_aft = created_at - db_offset + timedelta(hours=4, minutes=30)
                    tx_date_str = created_aft.strftime('%Y-%m-%d')
                    time_str = created_aft.strftime("%Y-%m-%d %H:%M")
                else:
                    created_aft = None
                    tx_date_str = str(created_at or '')[:10]
                    time_str = str(created_at or '')

                raw_type = str(tx.get('type') or '').upper()
                tx_type = 'DIRECT' if raw_type in ('DIRECT', 'FIRST_DEPOSIT') else 'DAILY'

                if is_eligible:
                    if tx_type == 'DAILY' and tx_date_str == today_date_str and not is_released and not is_distributed_today:
                        pass
                    else:
                        total_network_earnings += amt
                        if tx_date_str == today_date_str:
                            today_referral_income += amt

                        tx_dt_obj = created_aft
                        if not tx_dt_obj and tx_date_str and len(tx_date_str) >= 10:
                            try:
                                tx_dt_obj = datetime.strptime(tx_date_str[:10], '%Y-%m-%d')
                            except Exception:
                                tx_dt_obj = None
                        if tx_dt_obj:
                            if tx_dt_obj.year == curr_month_year and tx_dt_obj.month == curr_month_num:
                                this_month_earnings += amt
                            elif tx_dt_obj.year == prev_month_year and tx_dt_obj.month == prev_month_num:
                                prev_month_earnings += amt

                        gen_val = str(tx.get('generation') or 'L1').upper()
                        gen_key = gen_val if gen_val.startswith('L') else f"L{gen_val}"

                        if gen_key in generations:
                            if tx_type == 'DIRECT':
                                generations[gen_key]['directBonus'] += amt
                            elif tx_type == 'DAILY':
                                generations[gen_key]['dailyComm'] += amt

                tx_rate = daily_rate
                if tx_type == 'DAILY' and tx_date_str:
                    if tx_date_str not in date_rates_cache:
                        try:
                            tx_d_obj = datetime.strptime(tx_date_str, '%Y-%m-%d').date()
                            r_val, _ = get_or_create_daily_rate(cursor, tx_d_obj)
                            date_rates_cache[tx_date_str] = r_val
                        except Exception:
                            date_rates_cache[tx_date_str] = daily_rate
                    tx_rate = date_rates_cache[tx_date_str]

                tx_list.append({
                    "userId": tx.get('uid') or f"usr...{str(tx.get('member_id', ''))[:4]}",
                    "fullName": tx.get('username') or "Member",
                    "email": tx.get('email') or "",
                    "phone": tx.get('phone') or "",
                    "gen": str(tx.get('generation') or 'L1'),
                    "type": tx_type,
                    "memberCapital": float(tx.get('member_capital') or 0.0),
                    "memberDailyProfit": round(float(tx.get('member_capital') or 0.0) * (tx_rate / 100.0), 2) if tx_type == 'DAILY' else 0.00,
                    "appliedRate": f"{float(tx.get('applied_rate') or 0.0):.1f}%",
                    "amount": amt if is_eligible else 0.00,
                    "isCapped": bool(tx.get('is_capped', False)),
                    "timestamp": time_str
                })

            if prev_month_earnings > 0:
                trend_val = ((this_month_earnings - prev_month_earnings) / prev_month_earnings) * 100.0
                trend_pct_str = f"{'+' if trend_val > 0 else ''}{trend_val:.1f}%"
            elif this_month_earnings > 0:
                trend_pct_str = "+100.0%"
            else:
                trend_pct_str = "0.0%"

            total_team_members = sum(generations[f"L{i}"]['members'] for i in range(1, 6))
            total_active_members = sum(generations[f"L{i}"]['activeMembers'] for i in range(1, 6))

            clean_gens = {}
            for k, v in generations.items():
                clean_gens[k] = {
                    "members": v['members'],
                    "activeMembers": v['activeMembers'],
                    "inactiveMembers": v['inactiveMembers'],
                    "membersList": v['membersList'],
                    "totalCapital": round(v['totalCapital'], 2),
                    "directBonus": round(v['directBonus'], 2),
                    "dailyComm": round(v['dailyComm'], 2)
                }

            conn.commit()

            response_data = {
                "user": {
                    "referral_code": referral_code,
                    "referral_link": referral_link,
                    "active_capital": leader_capital,
                    "kyc_status": leader['kyc_status'],
                    "role": leader['role'],
                    "is_eligible": is_eligible
                },
                "stats": {
                    "total_network_earnings": round(total_network_earnings, 2),
                    "today_referral_income": round(today_referral_income, 2),
                    "total_team_members": total_team_members,
                    "total_active_members": total_active_members,
                    "leader_active_capital": round(leader_capital, 2),
                    "is_eligible": is_eligible,
                    "is_released": is_released,
                    "isReleased": is_released,
                    "daily_rate": daily_rate,
                    "members_per_gen": {f"L{i}": generations[f"L{i}"]['members'] for i in range(1, 6)},
                    "trend_pct": trend_pct_str
                },
                "generations": clean_gens,
                "transactions": tx_list
            }

            return jsonify({"status": "success", "data": response_data}), 200

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        print(f"[Error in team overview]: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@team_bp.route('/process_direct_bonus', methods=['POST'])
def process_direct_bonus():
    """
    پردازش پاداش نخستین واریز (فقط با دسترسی ادمین معتبر)
    """
    data = request.get_json() or {}
    member_id = data.get('member_id')
    try:
        deposit_amount = Decimal(str(data.get('amount', 0)))
    except Exception:
        return jsonify({"status": "error", "message": "Invalid amount"}), 400

    if not member_id or deposit_amount <= Decimal('0.00'):
        return jsonify({"status": "error", "message": "Invalid member or amount"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            if not _require_admin_session(cursor):
                return jsonify({"status": "error", "message": "Access Denied"}), 403

            ok = try_distribute_first_deposit_bonus(cursor, conn, int(member_id), deposit_amount, auto_commit=True)
            if not ok:
                conn.commit()
                return jsonify({"status": "ignored", "message": "Not eligible or bonus already applied"}), 200

            return jsonify({"status": "success", "message": "Direct bonus processed successfully"}), 200
    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@team_bp.route('/process_daily_commissions', methods=['POST'])
def process_daily_commissions():
    """
    اجرای دستی تسویه کمیسیون‌های روزانه (فقط با دسترسی ادمین معتبر)
    """
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            if not _require_admin_session(cursor):
                return jsonify({"status": "error", "message": "Access Denied"}), 403

            current_aft_date, is_released, _ = get_profit_cycle_state()
            settle_team_commissions_and_maturation(cursor, conn, current_aft_date, True)
            return jsonify({"status": "success", "message": "Nightly team commissions calculated successfully"}), 200
    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        if conn:
            conn.close()