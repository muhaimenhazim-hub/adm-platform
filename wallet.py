# -*- coding: utf-8 -*-
"""
================================================================================
ADM Investment Platform - Wallet & Withdrawal Backend Module
File: wallet.py
Blueprint: wallet_bp
Prefix: /api/wallet
Database: Configured centrally via config.py (Unified Connection Hub)
================================================================================
Golden Business Rules:
1. Daily Cycle: Releases at 21:00 AF Time (16:30 UTC).
2. 90-Day Principal Unlock: Matured lots automatically move from
   locked_principal to unlocked_principal.
3. 10-Day Retention Rule: ALL earnings mature into withdrawable_profit only
   after 10 full days (864,000 seconds).
4. Unified Atomic Withdrawals: Calls sp_request_withdraw_profit and
   sp_request_withdraw_principal with strict KYC, active status, pending
   tracking, and row-level locking.
================================================================================
"""

from datetime import datetime
from decimal import Decimal
import pymysql
from flask import Blueprint, request, jsonify, session
from config import get_db

wallet_bp = Blueprint('wallet_bp', __name__, url_prefix='/api/wallet')


def _get_authenticated_user_id():
    """فقط از سشن رمزنگاری‌شده فلسک خوانده می‌شود (جلوگیری کامل از IDOR)"""
    uid = session.get('user_id')
    try:
        return int(uid) if uid else None
    except Exception:
        return None


@wallet_bp.route('/overview', methods=['GET'])
def get_wallet_overview():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "success": False}), 401

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            from home import (
                get_profit_cycle_state,
                get_or_create_daily_rate,
                unlock_matured_lots,
                settle_daily_yields
            )

            current_aft_date, is_released, _ = get_profit_cycle_state()

            # آزادسازی واقعی لات‌های ۹۰ روزه منقضی‌شده + تسویه سود و بلوغ ۱۰ روزه
            if unlock_matured_lots(cursor, user_id):
                conn.commit()
            settle_daily_yields(cursor, conn, current_aft_date, is_released)

            daily_rate, is_distributed_today = get_or_create_daily_rate(cursor, current_aft_date)

            cursor.execute("""
                SELECT u.status, u.kyc_status,
                       COALESCE(b.active_capital, 0.00) AS active_capital,
                       COALESCE(b.locked_principal, 0.00) AS locked_principal,
                       COALESCE(b.unlocked_principal, 0.00) AS unlocked_principal,
                       COALESCE(b.withdrawable_profit, 0.00) AS withdrawable_profit,
                       COALESCE(b.total_lifetime_profit, 0.00) AS total_lifetime_profit,
                       GREATEST(0, TIMESTAMPDIFF(DAY, COALESCE(b.last_profit_action_date, b.last_compound_date, u.created_at), NOW())) AS days_since
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                WHERE u.id = %s
            """, (user_id,))
            balance = cursor.fetchone()

            if not balance or balance.get('status') != 'active':
                session.clear()
                conn.rollback()
                return jsonify({"status": "unauthenticated", "success": False}), 401

            active_capital = float(balance.get('active_capital') or 0.00)
            locked_principal = float(balance.get('locked_principal') or 0.00)
            unlocked_principal = float(balance.get('unlocked_principal') or 0.00)
            withdrawable_profit = float(balance.get('withdrawable_profit') or 0.00)
            total_lifetime_profit = float(balance.get('total_lifetime_profit') or 0.00)
            kyc_status = balance.get('kyc_status') or 'unverified'
            has_investment = (active_capital >= 50.00 and kyc_status == 'verified')

            today_profit = round((active_capital * daily_rate) / 100.0, 2) if has_investment else 0.00
            days_since = int(balance.get('days_since') or 0)

            cursor.execute("""
                SELECT tx_id AS id, type, amount, network, status, created_at AS date
                FROM transactions
                WHERE user_id = %s
                ORDER BY created_at DESC
                LIMIT 50
            """, (user_id,))
            raw_txs = cursor.fetchall() or []

            transactions = []
            for tx in raw_txs:
                time_str = tx['date'].strftime('%Y-%m-%d %H:%M') if isinstance(tx.get('date'), datetime) else str(tx.get('date') or '')
                transactions.append({
                    "id": tx['id'],
                    "type": tx['type'],
                    "amount": float(tx['amount']),
                    "network": tx['network'] or 'TRC20',
                    "status": tx['status'],
                    "date": time_str
                })

            conn.commit()

            return jsonify({
                "status": "success",
                "success": True,
                "data": {
                    "active_capital": round(active_capital, 2),
                    "locked_principal": round(locked_principal, 2),
                    "unlocked_principal": round(unlocked_principal, 2),
                    "withdrawable_profit": round(withdrawable_profit, 2),
                    "total_lifetime_profit": round(total_lifetime_profit, 2),
                    "today_profit": round(today_profit, 2),
                    "is_released": bool(is_released or is_distributed_today),
                    "days_since_last_action": days_since,
                    "transactions": transactions
                }
            }), 200

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@wallet_bp.route('/withdraw', methods=['POST'])
def process_withdrawal():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "success": False, "message": "User not authenticated"}), 401

    data = request.get_json() or {}
    withdraw_type = str(data.get('type', 'profit')).strip()
    address = str(data.get('address', '')).strip()
    network = str(data.get('network', 'TRC20')).strip().upper()

    try:
        amount = Decimal(str(data.get('amount', 0)))
    except Exception:
        return jsonify({"status": "error", "success": False, "message": "Invalid withdrawal amount"}), 400

    if withdraw_type not in ('profit', 'principal') or amount <= Decimal('0.0000') or len(address) < 6:
        return jsonify({"status": "error", "success": False, "message": "Invalid withdrawal details"}), 400

    if network not in ('TRC20', 'BEP20'):
        network = 'TRC20'

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            from home import unlock_matured_lots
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
                return jsonify({"status": "error", "success": False, "message": "Account inactive or not found"}), 403

            if withdraw_type == 'profit':
                if amount > Decimal(str(bal_row['withdrawable_profit'] or '0.0000')):
                    conn.rollback()
                    return jsonify({"status": "error", "success": False, "message": "Insufficient withdrawable profit"}), 400
                cursor.execute(
                    "CALL sp_request_withdraw_profit(%s, %s, %s, %s, @p_status, @p_msg)",
                    (user_id, amount, network, address)
                )
            else:
                if amount > Decimal(str(bal_row['unlocked_principal'] or '0.0000')):
                    conn.rollback()
                    return jsonify({"status": "error", "success": False, "message": "Amount exceeds unlocked principal"}), 400
                cursor.execute(
                    "CALL sp_request_withdraw_principal(%s, %s, %s, %s, @p_status, @p_msg)",
                    (user_id, amount, network, address)
                )

            cursor.execute("SELECT @p_status AS status_code, @p_msg AS message")
            result = cursor.fetchone()

            status_code = result['status_code'] if result else 500
            message = result['message'] if result else 'Failed to submit withdrawal request'

            if status_code == 200:
                conn.commit()
                return jsonify({
                    "status": "success",
                    "success": True,
                    "message": message
                }), 200
            else:
                conn.rollback()
                return jsonify({
                    "status": "error",
                    "success": False,
                    "message": message
                }), 400

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


# ==============================================================================
# HD Wallet Deposit Address & Recent On-Chain Deposits
# ==============================================================================
@wallet_bp.route('/deposit_address', methods=['GET', 'POST'])
def get_deposit_address():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "success": False, "message": "User not authenticated"}), 401

    conn = None
    try:
        from hd_wallet import get_or_create_user_wallet, generate_qr_svg_data_uri
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT status FROM users WHERE id = %s", (user_id,))
            u = cursor.fetchone()
            if not u or u.get('status') != 'active':
                session.clear()
                return jsonify({"status": "unauthenticated", "success": False, "message": "Account inactive"}), 401

            wallet = get_or_create_user_wallet(cursor, conn, user_id)
            if not wallet:
                return jsonify({"status": "error", "success": False, "message": "Unable to generate deposit wallet"}), 500

            trc20_addr = wallet['trc20_address']
            bep20_addr = wallet['bep20_address']

            cursor.execute("""
                SELECT network, tx_hash, amount, status, detected_at
                FROM blockchain_deposits
                WHERE user_id = %s
                ORDER BY id DESC
                LIMIT 10
            """, (user_id,))
            deposits = cursor.fetchall() or []
            recent_list = []
            for d in deposits:
                dt = d.get('detected_at')
                recent_list.append({
                    "network": d.get('network'),
                    "tx_hash": d.get('tx_hash'),
                    "amount": float(d.get('amount') or 0),
                    "status": d.get('status'),
                    "detected_at": dt.strftime('%Y-%m-%d %H:%M') if isinstance(dt, datetime) else str(dt or '')
                })

            conn.commit()

            return jsonify({
                "status": "success",
                "success": True,
                "data": {
                    "trc20_address": trc20_addr,
                    "bep20_address": bep20_addr,
                    "trc20_qr": generate_qr_svg_data_uri(trc20_addr),
                    "bep20_qr": generate_qr_svg_data_uri(bep20_addr),
                    "min_deposit": 1,
                    "recent_deposits": recent_list
                }
            }), 200
    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()