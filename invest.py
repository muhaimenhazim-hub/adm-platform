# -*- coding: utf-8 -*-
"""
==============================================================================
ADM Investment Platform - Investment & Analytics Backend Blueprint
File: invest.py
Prefix: /api/invest
Database: Configured centrally via config.py (Unified Connection Hub)
==============================================================================
"""

import math
from datetime import datetime, timezone, timedelta, date
from decimal import Decimal
from flask import Blueprint, request, jsonify, session
import pymysql
from config import get_db

invest_bp = Blueprint('invest_bp', __name__, url_prefix='/api/invest')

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
    محاسبه دقیق وضعیت چرخه سود روزانه بر اساس ساعت رسمی افغانستان (UTC+4:30):
    - زمان آزادسازی سود روزانه ساعت ۲۱:۰۰ به وقت افغانستان (معادل ۱۶:۳۰ UTC) است.
    """
    aft_now = datetime.now(AFT_TZ)
    current_aft_date = aft_now.date()
    release_threshold_aft = datetime(
        current_aft_date.year, current_aft_date.month, current_aft_date.day,
        21, 0, 0, tzinfo=AFT_TZ
    )
    is_released = aft_now >= release_threshold_aft
    return current_aft_date, is_released, aft_now


def get_deterministic_daily_rate(date_obj):
    """تولید نرخ قطعی و ثابت روزانه بین ۰.۸۰٪ تا ۱.۳۰٪ بر اساس تاریخ"""
    seed = date_obj.year * 10000 + date_obj.month * 100 + date_obj.day
    val = (math.sin(seed * 12.9898) * 43758.5453) % 1.0
    return round(0.80 + (abs(val) * 0.50), 2)


def get_or_create_daily_rate(cursor, date_obj):
    """واکشی یا ثبت نرخ روزانه در دیتابیس جهت یکسان بودن قطعی در تمام صفحات"""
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


# ==============================================================================
# ۱. دریافت اطلاعات کامل صفحه سرمایه‌گذاری و تفکیک موجودی سود ۱۰ روزه
# ==============================================================================
@invest_bp.route('/data', methods=['POST'])
def get_investment_data():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({'success': False, 'message': 'لطفاً ابتدا وارد حساب کاربری خود شوید.'}), 401

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            current_date, is_released, _ = get_profit_cycle_state()

            from home import unlock_matured_lots, settle_daily_yields
            if unlock_matured_lots(cursor, user_id):
                conn.commit()
            settle_daily_yields(cursor, conn, current_date, is_released)

            daily_rate, is_distributed_today = get_or_create_daily_rate(cursor, current_date)

            cursor.execute("SELECT NOW() AS db_now, UTC_TIMESTAMP() AS db_utc")
            tz_row = cursor.fetchone()
            db_offset = tz_row['db_now'] - tz_row['db_utc']

            sql_user = """
                SELECT u.id, u.role, u.status, u.kyc_status,
                       COALESCE(b.active_capital, 0.00) AS active_capital,
                       COALESCE(b.locked_principal, 0.00) AS locked_principal,
                       COALESCE(b.unlocked_principal, 0.00) AS unlocked_principal,
                       COALESCE(b.withdrawable_profit, 0.00) AS withdrawable_profit,
                       COALESCE(b.total_lifetime_profit, 0.00) AS total_lifetime_profit,
                       GREATEST(0, TIMESTAMPDIFF(DAY, COALESCE(b.last_profit_action_date, b.last_compound_date, u.created_at), NOW())) AS days_held,
                       COALESCE(
                           (SELECT MIN(il.start_date) FROM investment_lots il WHERE il.user_id = u.id AND il.status IN ('locked', 'unlocked')),
                           (SELECT MIN(t.created_at) FROM transactions t WHERE t.user_id = u.id AND t.type = 'deposit' AND t.status = 'completed' AND t.net_amount > 0 AND (t.admin_note IS NULL OR t.admin_note NOT LIKE 'Manual %%' OR t.admin_note LIKE 'Manual CREDIT on active_capital%%'))
                       ) AS invest_start,
                       (SELECT COALESCE(kv.reviewed_at, DATE_ADD(kv.submitted_at, INTERVAL 60 MINUTE))
                        FROM kyc_verifications kv WHERE kv.user_id = u.id AND kv.status = 'verified' LIMIT 1) AS kyc_verified_at
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                WHERE u.id = %s
            """
            cursor.execute(sql_user, (user_id,))
            user = cursor.fetchone()

            if not user or user.get('status') != 'active':
                session.clear()
                return jsonify({'success': False, 'message': 'حساب کاربری یافت نشد یا غیرفعال است.'}), 401

            active_cap = float(user['active_capital'] or 0.0)
            kyc_status = user['kyc_status']
            invest_start = user.get('invest_start')
            kyc_verified_at = user.get('kyc_verified_at')
            has_investment = (active_cap >= 50.00 and kyc_status == 'verified')

            today_profit = round((active_cap * daily_rate) / 100.0, 2) if has_investment else 0.00
            display_rate = daily_rate if has_investment else 0.00

            accumulated_profit = float(user['total_lifetime_profit'] or 0.0)
            available_profit = float(user['withdrawable_profit'] or 0.0)
            days_held = int(user.get('days_held') or 0)

            # واکشی لات‌های سرمایه‌گذاری با محاسبه دقیق روزهای مانده
            sql_lots = """
                SELECT id, amount, source,
                       DATE_FORMAT(start_date, '%%Y-%%m-%%d') AS reg_date,
                       GREATEST(0, TIMESTAMPDIFF(DAY, start_date, NOW())) AS days_passed,
                       GREATEST(0, CAST(CEIL(TIMESTAMPDIFF(SECOND, NOW(), unlock_date) / 86400.0) AS SIGNED)) AS days_left,
                       status
                FROM investment_lots
                WHERE user_id = %s
                ORDER BY id DESC
            """
            cursor.execute(sql_lots, (user_id,))
            lots = cursor.fetchall() or []

            # واکشی سود واقعی ۱۰ روز اخیر از جدول user_daily_yields
            ten_days_ago_str = (current_date - timedelta(days=9)).strftime('%Y-%m-%d')
            cursor.execute("""
                SELECT yield_date, rate_percent, profit_amount
                FROM user_daily_yields
                WHERE user_id = %s AND yield_date >= %s
            """, (user_id, ten_days_ago_str))
            user_yield_map = {}
            for yr in (cursor.fetchall() or []):
                yd = yr['yield_date']
                yd_str = yd.strftime('%Y-%m-%d') if isinstance(yd, (datetime, date)) else str(yd)[:10]
                user_yield_map[yd_str] = (float(yr['rate_percent']), float(yr['profit_amount']))

            # بررسی روزهایی که برای کل پلتفرم در جدول جدید ثبت شده‌اند (برای تفکیک روزهای انتقالی قدیمی)
            cursor.execute("""
                SELECT DISTINCT yield_date
                FROM user_daily_yields
                WHERE yield_date >= %s
            """, (ten_days_ago_str,))
            ledger_dates = set()
            for lr in (cursor.fetchall() or []):
                ld = lr['yield_date']
                ledger_dates.add(ld.strftime('%Y-%m-%d') if isinstance(ld, (datetime, date)) else str(ld)[:10])

            profit_history = []
            for i in range(10):
                d = current_date - timedelta(days=i)
                d_str = d.strftime('%Y-%m-%d')
                r, d_is_dist = get_or_create_daily_rate(cursor, d)

                if d_str in user_yield_map:
                    rec_rate, rec_amt = user_yield_map[d_str]
                    profit_history.append({
                        'date': d_str,
                        'rate': rec_rate,
                        'amount': rec_amt,
                        'credited': True
                    })
                elif i == 0:
                    profit_history.append({
                        'date': d_str,
                        'rate': r,
                        'amount': today_profit if has_investment else 0.00,
                        'credited': False
                    })
                elif d_str in ledger_dates:
                    profit_history.append({
                        'date': d_str,
                        'rate': r,
                        'amount': 0.00,
                        'credited': False
                    })
                else:
                    d_release_aft = datetime(d.year, d.month, d.day, 21, 0, 0, tzinfo=AFT_TZ)
                    d_release_db = d_release_aft.astimezone(timezone.utc).replace(tzinfo=None) + db_offset
                    eligible_on_day = bool(
                        d_is_dist
                        and has_investment
                        and invest_start
                        and invest_start <= d_release_db
                        and (not kyc_verified_at or kyc_verified_at <= d_release_db)
                    )
                    day_amt = round((active_cap * r) / 100.0, 2) if eligible_on_day else 0.00
                    profit_history.append({
                        'date': d_str,
                        'rate': r,
                        'amount': day_amt,
                        'credited': eligible_on_day
                    })

            conn.commit()

            return jsonify({
                'success': True,
                'data': {
                    'role': user['role'],
                    'hasInvestment': has_investment,
                    'accumulatedProfit': accumulated_profit,
                    'availableProfit': available_profit,
                    'totalCapital': active_cap,
                    'lockedCapital': float(user['locked_principal'] or 0.0),
                    'unlockedCapital': float(user['unlocked_principal'] or 0.0),
                    'todayProfit': today_profit,
                    'dailyRate': display_rate,
                    'isReleased': bool(is_released or is_distributed_today),
                    'daysHeld': days_held,
                    'lots': lots,
                    'profitHistory': profit_history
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
# ۲. دریافت داده‌های نمودار بازدهی
# ==============================================================================
@invest_bp.route('/chart', methods=['POST'])
def get_chart_data():
    data = request.get_json() or {}
    range_type = data.get('range', '30')
    current_date, _, _ = get_profit_cycle_state()

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            if range_type == 'today':
                today_rate, _ = get_or_create_daily_rate(cursor, current_date)
                conn.commit()
                points = []
                for h in range(24):
                    hour_label = f"{h:02d}:00"
                    seed = current_date.year * 1000 + current_date.day * 50 + h
                    wave = (math.sin(seed * 0.6) + math.cos(seed * 1.2)) * 0.08
                    hourly_rate = max(0.80, min(1.30, today_rate + wave))
                    points.append({
                        'date': hour_label,
                        'rate': round(hourly_rate, 2)
                    })
                return jsonify({'success': True, 'points': points}), 200

            if range_type == '7':
                days_count = 7
            elif range_type == '30':
                days_count = 30
            else:
                days_count = 180

            points = []
            for i in range(days_count - 1, -1, -1):
                d = current_date - timedelta(days=i)
                d_str = d.strftime('%Y-%m-%d')
                r, _ = get_or_create_daily_rate(cursor, d)
                points.append({
                    'date': d_str,
                    'rate': round(r, 2)
                })

            conn.commit()
            return jsonify({'success': True, 'points': points}), 200
    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        if conn:
            conn.close()


# ==============================================================================
# ۳. ثبت ترکیب سود به اصل سرمایه
# ==============================================================================
@invest_bp.route('/compound', methods=['POST'])
def execute_compound():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({'success': False, 'message': 'لطفاً ابتدا وارد حساب کاربری خود شوید.'}), 401

    data = request.get_json() or {}
    try:
        amount = Decimal(str(data.get('amount', 0)))
    except Exception:
        return jsonify({'success': False, 'message': 'مبلغ وارد شده معتبر نیست.'}), 400

    if amount <= Decimal('0.0000'):
        return jsonify({'success': False, 'message': 'مبلغ وارد شده معتبر نیست.'}), 400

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
                conn.rollback()
                return jsonify({'success': False, 'message': 'حساب کاربری یافت نشد یا غیرفعال است.'}), 403

            if amount > Decimal(str(row['withdrawable_profit'] or '0.0000')):
                conn.rollback()
                return jsonify({'success': False, 'message': 'مبلغ وارد شده بیشتر از سود قابل برداشت است.'}), 400

            cursor.execute("CALL sp_execute_compound(%s, %s, @p_status, @p_msg)", (user_id, amount))
            cursor.execute("SELECT @p_status AS status_code, @p_msg AS message")
            result = cursor.fetchone()

            status_code = result['status_code'] if result else 500
            message = result['message'] if result else 'خطا در ثبت عملیات'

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
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        if conn:
            conn.close()