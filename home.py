# -*- coding: utf-8 -*-
"""
==============================================================================
ADM Investment Platform - Home Dashboard Backend Blueprint
File: home.py (High-Performance Sub-50ms Optimized & Atomic Engine)
Prefix: /api/home
Database: Configured centrally via config.py (Unified Connection Hub)
==============================================================================
Golden Business Rules:
1. Daily Cycle: Releases at 21:00 AF Time (16:30 UTC).
2. Total Lifetime Profit: Aggregates personal daily yields, team commissions,
   and direct referral bonuses.
3. 10-Day Retention Rule: ALL earnings (personal yields, team commissions,
   direct referral bonuses) mature into withdrawable_profit ONLY after 10 full
   days (864,000 seconds) based on the exact amount earned on that day.
4. 90-Day Principal Unlock: Expired investment_lots automatically move from
   locked_principal to unlocked_principal.
5. Security: Strictly authenticated via Flask signed session + active status check.
==============================================================================
"""

import math
from datetime import datetime, timezone, timedelta, date
from decimal import Decimal, ROUND_HALF_UP
from flask import Blueprint, request, jsonify, session
import pymysql
from config import get_db

home_bp = Blueprint('home_bp', __name__, url_prefix='/api/home')

# تعریف دقیق منطقه زمانی رسمی افغانستان (UTC + 4:30)
AFT_TZ = timezone(timedelta(hours=4, minutes=30))


def _get_authenticated_user_id():
    """فقط از سشن رمزنگاری‌شده فلسک خوانده می‌شود (جلوگیری کامل از IDOR)"""
    uid = session.get('user_id')
    try:
        return int(uid) if uid else None
    except Exception:
        return None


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


def unlock_matured_lots(cursor, user_id=None):
    """
    آزادسازی واقعی و اتمی لات‌های ۹۰ روزه منقضی‌شده:
    مبلغ لات‌های منقضی‌شده از locked_principal کسر و به unlocked_principal اضافه می‌شود.
    """
    if user_id:
        cursor.execute("""
            SELECT id, user_id, amount
            FROM investment_lots
            WHERE user_id = %s AND status = 'locked' AND unlock_date <= NOW()
            FOR UPDATE
        """, (user_id,))
    else:
        cursor.execute("""
            SELECT id, user_id, amount
            FROM investment_lots
            WHERE status = 'locked' AND unlock_date <= NOW()
            FOR UPDATE
        """)
    expired_lots = cursor.fetchall() or []
    if not expired_lots:
        return False

    lot_ids = []
    user_sums = {}
    for lot in expired_lots:
        lot_ids.append(int(lot['id']))
        uid = int(lot['user_id'])
        amt = Decimal(str(lot['amount'] or '0.0000'))
        if amt > Decimal('0.0000'):
            user_sums[uid] = user_sums.get(uid, Decimal('0.0000')) + amt

    placeholders = ','.join(['%s'] * len(lot_ids))
    cursor.execute(f"UPDATE investment_lots SET status = 'unlocked' WHERE id IN ({placeholders})", tuple(lot_ids))

    for uid, total_unlock in user_sums.items():
        cursor.execute("""
            UPDATE user_balances
            SET locked_principal = GREATEST(0.0000, locked_principal - %s),
                unlocked_principal = unlocked_principal + %s
            WHERE user_id = %s
        """, (total_unlock, total_unlock, uid))

    return True


def _build_historical_settlement_context(cursor, earliest_release_db):
    """
    بارگذاری یک‌جای داده‌ها برای محاسبه دقیق سرمایه و وضعیت احراز هویت هر کاربر در لحظه تسویه (بدون حلقه کوئری)
    """
    cursor.execute("""
        SELECT u.id, u.status, u.kyc_status, u.referred_by, u.referral_code,
               COALESCE(b.active_capital, 0.0000) AS active_capital
        FROM users u
        LEFT JOIN user_balances b ON u.id = b.user_id
    """)
    users_meta = {}
    ref_to_id = {}
    current_caps = {}
    for u in (cursor.fetchall() or []):
        uid = int(u['id'])
        users_meta[uid] = {
            'status': u.get('status') or 'active',
            'kyc_status': u.get('kyc_status') or 'unverified',
            'referred_by': u.get('referred_by')
        }
        if u.get('referral_code'):
            ref_to_id[u['referral_code']] = uid
        current_caps[uid] = Decimal(str(u.get('active_capital') or '0.0000'))

    cursor.execute("""
        SELECT user_id, COALESCE(reviewed_at, DATE_ADD(submitted_at, INTERVAL 60 MINUTE)) AS verified_at
        FROM kyc_verifications
        WHERE status = 'verified'
    """)
    kyc_verified_map = {}
    for row in (cursor.fetchall() or []):
        if row.get('verified_at'):
            kyc_verified_map[int(row['user_id'])] = row['verified_at']

    earliest_str = earliest_release_db.strftime('%Y-%m-%d %H:%M:%S')

    cursor.execute("""
        SELECT user_id, amount, start_date
        FROM investment_lots
        WHERE start_date > %s
    """, (earliest_str,))
    lots_after = cursor.fetchall() or []

    cursor.execute("""
        SELECT user_id, amount, created_at
        FROM transactions
        WHERE type = 'withdraw_principal' AND status != 'rejected' AND created_at > %s
    """, (earliest_str,))
    withdraws_after = cursor.fetchall() or []

    cursor.execute("""
        SELECT user_id, net_amount, created_at
        FROM transactions
        WHERE type = 'deposit' AND status = 'completed' AND created_at > %s
          AND (admin_note LIKE 'Manual CREDIT on active_capital%%' OR admin_note LIKE 'Manual DEBIT on active_capital%%')
    """, (earliest_str,))
    manual_adj_after = cursor.fetchall() or []

    return users_meta, ref_to_id, current_caps, kyc_verified_map, lots_after, withdraws_after, manual_adj_after


def _compute_capital_map_at(release_db, current_caps, lots_after, withdraws_after, manual_adj_after):
    cap_map = dict(current_caps)
    for row in lots_after:
        if row.get('start_date') and row['start_date'] > release_db:
            uid = int(row['user_id'])
            cap_map[uid] = cap_map.get(uid, Decimal('0.0000')) - Decimal(str(row['amount'] or '0.0000'))
    for row in withdraws_after:
        if row.get('created_at') and row['created_at'] > release_db:
            uid = int(row['user_id'])
            cap_map[uid] = cap_map.get(uid, Decimal('0.0000')) + Decimal(str(row['amount'] or '0.0000'))
    for row in manual_adj_after:
        if row.get('created_at') and row['created_at'] > release_db:
            uid = int(row['user_id'])
            cap_map[uid] = cap_map.get(uid, Decimal('0.0000')) - Decimal(str(row['net_amount'] or '0.0000'))
    for uid, val in cap_map.items():
        if val < Decimal('0.0000'):
            cap_map[uid] = Decimal('0.0000')
    return cap_map


def settle_daily_yields(cursor, conn, current_date, is_released, force_today=False):
    """
    موتور تسویه یکپارچه و فوق‌سریع (شخصی + ۵ سطح تیمی + بلوغ ۱۰ روزه):
    ۱. پر کردن روزهای جاافتاده در جدول daily_yield_rates (در صورت عدم ورود کاربران در روزهای قبل)
    ۲. توزیع اتمی سود شخصی (در جدول user_daily_yields و total_lifetime_profit) و کمیسیون تیمی ۵ سطحی
    ۳. انتقال دقیق سودهای شخصی و کمیسیون‌ها پس از ۱۰ روز کامل (۸۶۴,۰۰۰ ثانیه) به withdrawable_profit
    """
    has_changes = False

    # ۱. اطمینان از ثبت نرخ تمامی روزهای جاافتاده تا امروز
    cursor.execute("SELECT MAX(yield_date) AS max_d FROM daily_yield_rates WHERE yield_date <= %s", (current_date.strftime('%Y-%m-%d'),))
    max_row = cursor.fetchone()
    max_d = max_row.get('max_d') if max_row else None
    if max_d is None:
        fill_date = current_date - timedelta(days=10)
    else:
        if not isinstance(max_d, date):
            max_d = datetime.strptime(str(max_d)[:10], '%Y-%m-%d').date()
        earliest_allowed = current_date - timedelta(days=45)
        fill_date = max(max_d + timedelta(days=1), earliest_allowed)

    while fill_date <= current_date:
        get_or_create_daily_rate(cursor, fill_date)
        fill_date += timedelta(days=1)
        has_changes = True

    latest_released_date = current_date if (is_released or force_today) else (current_date - timedelta(days=1))
    latest_str = latest_released_date.strftime('%Y-%m-%d')

    # ۲. دریافت روزهای تسویه‌نشده با قفل FOR UPDATE جهت جلوگیری از توزیع تکراری هم‌زمان
    cursor.execute("""
        SELECT yield_date, rate_percent
        FROM daily_yield_rates
        WHERE yield_date <= %s AND is_distributed = 0
        ORDER BY yield_date ASC
        FOR UPDATE
    """, (latest_str,))
    unsettled_days = cursor.fetchall() or []

    cursor.execute("SELECT NOW() AS db_now, UTC_TIMESTAMP() AS db_utc")
    tz_row = cursor.fetchone()
    db_now = tz_row['db_now']
    db_offset = db_now - tz_row['db_utc']

    if unsettled_days:
        from team import settle_team_commissions_for_date

        first_day = unsettled_days[0]['yield_date']
        if not isinstance(first_day, date):
            first_day = datetime.strptime(str(first_day)[:10], '%Y-%m-%d').date()
        earliest_aft = datetime(first_day.year, first_day.month, first_day.day, 21, 0, 0, tzinfo=AFT_TZ)
        earliest_db = min(db_now, earliest_aft.astimezone(timezone.utc).replace(tzinfo=None) + db_offset)

        (
            users_meta,
            ref_to_id,
            current_caps,
            kyc_verified_map,
            lots_after,
            withdraws_after,
            manual_adj_after
        ) = _build_historical_settlement_context(cursor, earliest_db)

        for day_rec in unsettled_days:
            d_obj = day_rec['yield_date']
            if not isinstance(d_obj, date):
                d_obj = datetime.strptime(str(d_obj)[:10], '%Y-%m-%d').date()
            d_str = d_obj.strftime('%Y-%m-%d')
            rate = Decimal(str(day_rec['rate_percent']))

            release_aft = datetime(d_obj.year, d_obj.month, d_obj.day, 21, 0, 0, tzinfo=AFT_TZ)
            release_db = release_aft.astimezone(timezone.utc).replace(tzinfo=None) + db_offset
            if d_obj == current_date and not is_released and force_today:
                release_db = db_now

            release_db_str = release_db.strftime('%Y-%m-%d %H:%M:%S')
            user_cap_map = _compute_capital_map_at(release_db, current_caps, lots_after, withdraws_after, manual_adj_after)

            cursor.execute("SELECT user_id FROM user_daily_yields WHERE yield_date = %s", (d_str,))
            already_yielded = {int(r['user_id']) for r in (cursor.fetchall() or [])}

            insert_yield_rows = []
            for uid, meta in users_meta.items():
                if uid in already_yielded:
                    continue
                if meta['status'] != 'active' or meta['kyc_status'] != 'verified':
                    continue
                kyc_at = kyc_verified_map.get(uid)
                if kyc_at and kyc_at > release_db:
                    continue

                u_cap = user_cap_map.get(uid, Decimal('0.0000'))
                if u_cap < Decimal('50.0000'):
                    continue

                profit_amt = (u_cap * rate / Decimal('100')).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)
                if profit_amt > Decimal('0.00'):
                    insert_yield_rows.append((uid, d_str, u_cap, rate, profit_amt, release_db_str))
                    cursor.execute("""
                        UPDATE user_balances
                        SET total_lifetime_profit = total_lifetime_profit + %s
                        WHERE user_id = %s
                    """, (profit_amt, uid))

            if insert_yield_rows:
                cursor.executemany("""
                    INSERT INTO user_daily_yields (user_id, yield_date, eligible_capital, rate_percent, profit_amount, is_matured, created_at)
                    VALUES (%s, %s, %s, %s, %s, 0, %s)
                """, insert_yield_rows)

            settle_team_commissions_for_date(
                cursor, d_obj, rate, release_db, db_offset,
                user_cap_map, kyc_verified_map, users_meta, ref_to_id
            )

            if insert_yield_rows:
                cursor.execute("""
                    UPDATE daily_yield_rates
                    SET is_distributed = 1, distributed_at = NOW()
                    WHERE yield_date = %s
                """, (d_str,))
            else:
                cursor.execute("""
                    UPDATE daily_yield_rates
                    SET is_distributed = 1, is_matured = 1, distributed_at = NOW()
                    WHERE yield_date = %s
                """, (d_str,))
            has_changes = True

    # ۳. بلوغ دقیق ۱۰ روز کامل (۸۶۴,۰۰۰ ثانیه) برای رکوردهای user_daily_yields
    cursor.execute("""
        SELECT id, user_id, profit_amount
        FROM user_daily_yields
        WHERE is_matured = 0
          AND TIMESTAMPDIFF(SECOND, created_at, NOW()) >= 864000
        FOR UPDATE
    """)
    matured_personal = cursor.fetchall() or []
    if matured_personal:
        user_additions = {}
        matured_ids = []
        for row in matured_personal:
            uid = int(row['user_id'])
            amt = Decimal(str(row['profit_amount'] or '0.00'))
            if amt > Decimal('0.00'):
                user_additions[uid] = user_additions.get(uid, Decimal('0.00')) + amt
            matured_ids.append(int(row['id']))

        for uid, add_amt in user_additions.items():
            cursor.execute("""
                UPDATE user_balances
                SET withdrawable_profit = withdrawable_profit + %s
                WHERE user_id = %s
            """, (add_amt, uid))

        placeholders = ','.join(['%s'] * len(matured_ids))
        cursor.execute(f"UPDATE user_daily_yields SET is_matured = 1, matured_at = NOW() WHERE id IN ({placeholders})", tuple(matured_ids))
        has_changes = True

    # ۳ب. پشتیبانی انتقالی از روزهای قدیمی‌تر (پیش از جدول user_daily_yields) که هنوز بالغ نشده‌اند
    matured_cutoff_date = (current_date - timedelta(days=10)) if is_released else (current_date - timedelta(days=11))
    cursor.execute("""
        SELECT d.yield_date, d.rate_percent
        FROM daily_yield_rates d
        WHERE d.yield_date <= %s
          AND d.is_distributed = 1
          AND d.is_matured = 0
          AND NOT EXISTS (SELECT 1 FROM user_daily_yields udy WHERE udy.yield_date = d.yield_date)
        FOR UPDATE
    """, (matured_cutoff_date.strftime('%Y-%m-%d'),))
    legacy_unmatured = cursor.fetchall() or []
    for m_day in legacy_unmatured:
        d_obj = m_day['yield_date']
        if not isinstance(d_obj, date):
            d_obj = datetime.strptime(str(d_obj)[:10], '%Y-%m-%d').date()
        d_str = d_obj.strftime('%Y-%m-%d')
        rate = float(m_day['rate_percent'])

        release_aft = datetime(d_obj.year, d_obj.month, d_obj.day, 21, 0, 0, tzinfo=AFT_TZ)
        release_db = release_aft.astimezone(timezone.utc).replace(tzinfo=None) + db_offset
        release_db_str = release_db.strftime('%Y-%m-%d %H:%M:%S')

        cursor.execute("""
            UPDATE user_balances b
            JOIN users u ON u.id = b.user_id
            LEFT JOIN kyc_verifications kv ON kv.user_id = u.id AND kv.status = 'verified'
            SET b.withdrawable_profit = b.withdrawable_profit + ROUND((b.active_capital * %s) / 100.0, 2)
            WHERE b.active_capital >= 50.00
              AND u.status = 'active'
              AND u.kyc_status = 'verified'
              AND (kv.reviewed_at IS NULL OR kv.reviewed_at <= %s)
              AND COALESCE(
                  (SELECT MIN(il.start_date) FROM investment_lots il WHERE il.user_id = u.id AND il.status IN ('locked', 'unlocked')),
                  (SELECT MIN(t.created_at) FROM transactions t WHERE t.user_id = u.id AND t.type = 'deposit' AND t.status = 'completed' AND t.net_amount > 0 AND (t.admin_note IS NULL OR t.admin_note NOT LIKE 'Manual %%' OR t.admin_note LIKE 'Manual CREDIT on active_capital%%'))
              ) <= %s
        """, (rate, release_db_str, release_db_str))
        cursor.execute("UPDATE daily_yield_rates SET is_matured = 1 WHERE yield_date = %s", (d_str,))
        has_changes = True

    # ۴. بلوغ ۱۰ روز کامل برای کمیسیون‌های تیمی و پاداش معرفی
    try:
        from team import mature_referral_commissions
        if mature_referral_commissions(cursor):
            has_changes = True
    except Exception:
        pass

    if has_changes and conn:
        conn.commit()


# ==============================================================================
# ۱. دریافت آمار واقعی داشبورد با پاسخ‌دهی فوق‌سریع
# ==============================================================================
@home_bp.route('/stats', methods=['POST'])
def get_dashboard_stats():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({'success': False, 'message': 'لطفاً ابتدا وارد حساب کاربری خود شوید.'}), 401

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            current_date, is_released, _ = get_profit_cycle_state()

            # آزادسازی لات‌های ۹۰ روزه منقضی‌شده + تسویه سود و کمیسیون‌ها
            if unlock_matured_lots(cursor, user_id):
                conn.commit()
            settle_daily_yields(cursor, conn, current_date, is_released)

            daily_rate, is_distributed_today = get_or_create_daily_rate(cursor, current_date)

            sql = """
                SELECT u.id, u.uid, u.username, u.role, u.status, u.kyc_status, u.referral_code,
                       COALESCE(b.active_capital, 0.00) AS active_capital,
                       COALESCE(b.locked_principal, 0.00) AS locked_principal,
                       COALESCE(b.unlocked_principal, 0.00) AS unlocked_principal,
                       COALESCE(b.withdrawable_profit, 0.00) AS withdrawable_profit,
                       COALESCE(b.total_lifetime_profit, 0.00) AS total_lifetime_profit,
                       GREATEST(0, TIMESTAMPDIFF(DAY, COALESCE(b.last_profit_action_date, b.last_compound_date, u.created_at), NOW())) AS days_elapsed
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                WHERE u.id = %s
            """
            cursor.execute(sql, (user_id,))
            user = cursor.fetchone()

            if not user or user.get('status') != 'active':
                session.clear()
                return jsonify({'success': False, 'message': 'حساب کاربری یافت نشد یا غیرفعال است.'}), 401

            active_cap = float(user['active_capital'] or 0.0)
            kyc_status = user['kyc_status']
            has_investment = (active_cap >= 50.00 and kyc_status == 'verified')

            today_profit = round((active_cap * daily_rate) / 100.0, 2) if has_investment else 0.00
            display_rate = daily_rate if has_investment else 0.00

            total_lifetime = float(user['total_lifetime_profit'] or 0.0)
            withdrawable = float(user['withdrawable_profit'] or 0.0)
            days_elapsed = int(user.get('days_elapsed') or 0)
            effective_released = bool(is_released or is_distributed_today)

            conn.commit()

            return jsonify({
                'success': True,
                'data': {
                    'role': user['role'],
                    'uid': user['uid'],
                    'referralCode': user['referral_code'],
                    'referral_code': user['referral_code'],
                    'activeCapital': active_cap,
                    'active_capital': active_cap,
                    'lockedPrincipal': float(user['locked_principal'] or 0.0),
                    'unlockedPrincipal': float(user['unlocked_principal'] or 0.0),
                    'unlocked_principal': float(user['unlocked_principal'] or 0.0),
                    'withdrawableProfit': withdrawable,
                    'withdrawable_profit': withdrawable,
                    'totalLifetimeProfit': total_lifetime,
                    'total_lifetime_profit': total_lifetime,
                    'todayProfit': today_profit,
                    'today_profit': today_profit,
                    'dailyRate': display_rate,
                    'daily_rate': display_rate,
                    'isReleased': effective_released,
                    'is_released': effective_released,
                    'daysElapsed': days_elapsed,
                    'days_since_last_compound': days_elapsed,
                    'kycStatus': kyc_status,
                    'hasInvestment': has_investment
                }
            }), 200

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({'success': False, 'message': f'خطای سرور: {str(e)}'}), 500
    finally:
        if conn:
            conn.close()


# ==============================================================================
# ۲. عملیات تخصیص مجدد (Compound) و کسر دقیق از موجودی در دسترس
# ==============================================================================
@home_bp.route('/compound', methods=['POST'])
def execute_compound():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({'success': False, 'message': 'لطفاً ابتدا وارد حساب کاربری خود شوید.'}), 401

    data = request.get_json() or {}
    raw_amount = data.get('amount')

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT b.withdrawable_profit, u.status
                FROM user_balances b
                JOIN users u ON u.id = b.user_id
                WHERE b.user_id = %s
                FOR UPDATE
            """, (user_id,))
            row = cursor.fetchone()
            if not row or row.get('status') != 'active':
                return jsonify({'success': False, 'message': 'اطلاعات کاربر یافت نشد یا حساب غیرفعال است.'}), 403

            current_withdrawable = Decimal(str(row['withdrawable_profit'] or '0.0000'))

            try:
                amount = Decimal(str(raw_amount)) if raw_amount not in (None, '') else current_withdrawable
            except Exception:
                return jsonify({'success': False, 'message': 'فرمت مبلغ نامعتبر است.'}), 400

            if amount <= Decimal('0.0000') or amount > current_withdrawable:
                return jsonify({'success': False, 'message': 'مبلغ وارد شده بیشتر از سود قابل برداشت است.'}), 400

            cursor.execute("CALL sp_execute_compound(%s, %s, @p_status, @p_msg)", (user_id, amount))
            cursor.execute("SELECT @p_status AS status_code, @p_msg AS message")
            result = cursor.fetchone()

            status_code = result['status_code'] if result else 500
            message = result['message'] if result else 'خطا در پردازش عملیات ترکیب سود'

            if status_code == 200:
                conn.commit()
                return jsonify({'success': True, 'message': message}), 200
            else:
                conn.rollback()
                return jsonify({'success': False, 'message': message}), 400

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({'success': False, 'message': f'خطا: {str(e)}'}), 500
    finally:
        if conn:
            conn.close()


# ==============================================================================
# ۳. ثبت درخواست برداشت (Withdrawal) و کسر دقیق از موجودی
# ==============================================================================
@home_bp.route('/withdraw', methods=['POST'])
def request_withdrawal():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({'success': False, 'message': 'لطفاً ابتدا وارد حساب کاربری خود شوید.'}), 401

    data = request.get_json() or {}
    withdraw_type = data.get('type', 'profit')
    address = str(data.get('address', '')).strip()
    network = str(data.get('network', 'TRC20')).strip().upper()

    try:
        amount = Decimal(str(data.get('amount', 0)))
    except Exception:
        return jsonify({'success': False, 'message': 'مبلغ وارد شده نامعتبر است.'}), 400

    if withdraw_type not in ('profit', 'principal') or amount <= Decimal('0.0000') or len(address) < 6:
        return jsonify({'success': False, 'message': 'اطلاعات ورودی برداشت نامعتبر است.'}), 400

    if network not in ('TRC20', 'BEP20'):
        network = 'TRC20'

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            if unlock_matured_lots(cursor, user_id):
                conn.commit()

            cursor.execute("""
                SELECT b.withdrawable_profit, b.unlocked_principal, u.status
                FROM user_balances b
                JOIN users u ON u.id = b.user_id
                WHERE b.user_id = %s
                FOR UPDATE
            """, (user_id,))
            bal_row = cursor.fetchone()
            if not bal_row or bal_row.get('status') != 'active':
                conn.rollback()
                return jsonify({'success': False, 'message': 'حساب کاربری یافت نشد یا غیرفعال است.'}), 403

            if withdraw_type == 'profit':
                if amount > Decimal(str(bal_row['withdrawable_profit'] or '0.0000')):
                    conn.rollback()
                    return jsonify({'success': False, 'message': 'مبلغ درخواستی بیشتر از موجودی سود قابل برداشت است.'}), 400
                cursor.execute("CALL sp_request_withdraw_profit(%s, %s, %s, %s, @p_status, @p_msg)",
                               (user_id, amount, network, address))
            else:
                if amount > Decimal(str(bal_row['unlocked_principal'] or '0.0000')):
                    conn.rollback()
                    return jsonify({'success': False, 'message': 'مبلغ درخواستی بیشتر از موجودی پایه آزادشده است.'}), 400
                cursor.execute("CALL sp_request_withdraw_principal(%s, %s, %s, %s, @p_status, @p_msg)",
                               (user_id, amount, network, address))

            cursor.execute("SELECT @p_status AS status_code, @p_msg AS message")
            result = cursor.fetchone()

            status_code = result['status_code'] if result else 500
            message = result['message'] if result else 'خطا در ثبت درخواست برداشت'

            if status_code == 200:
                conn.commit()
                return jsonify({'success': True, 'message': message}), 200
            else:
                conn.rollback()
                return jsonify({'success': False, 'message': message}), 400

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({'success': False, 'message': f'خطا: {str(e)}'}), 500
    finally:
        if conn:
            conn.close()