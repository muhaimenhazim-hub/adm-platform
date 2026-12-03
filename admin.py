# -*- coding: utf-8 -*-
"""
================================================================================
ADM Binance Pro - Official Administrator Blueprint
File: admin.py
Blueprint: admin_bp
Prefix: /api/admin
Database: Configured centrally via config.py (Unified Connection Hub)
Full compliance with all security & financial rules:
  - Strict Cryptographic Session Check + Live DB Role & Active Status Check
  - Manual Adjustment for all 5 Financial Buckets with Unique TX IDs
  - Atomic Withdrawal Approvals & Full Principal/Profit Refunds on Rejection
  - Unified Daily Yield Distribution (No Rate Override After Distribution)
  - Full Transaction Atomicity (commit / rollback)
================================================================================
"""

import math
import random
from functools import wraps
from datetime import datetime, date, timezone, timedelta
from decimal import Decimal
import pymysql
from flask import Blueprint, request, jsonify, session
from config import get_db

admin_bp = Blueprint('admin_bp', __name__)


def _format_admin_contact(raw_email, raw_phone):
    email_str = (raw_email or '').strip()
    phone_str = (raw_phone or '').strip()
    if email_str and not email_str.endswith('@adm.local'):
        return email_str
    if phone_str:
        return phone_str
    if email_str.endswith('@adm.local'):
        return email_str[:-10]
    return ''


def _extract_unhashed_password(pw_val):
    s = (pw_val or '').strip()
    if not s:
        return None
    if s.startswith(('scrypt:', 'pbkdf2:', '$2a$', '$2b$', '$2y$', '$argon2')):
        return None
    return s


def get_afghanistan_datetime():
    afghan_tz = timezone(timedelta(hours=4, minutes=30))
    return datetime.now(afghan_tz)


def admin_required(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({
                "status": "error",
                "success": False,
                "message": "Access Denied: Administrator authentication required."
            }), 403

        conn = None
        is_valid_admin = False
        try:
            conn = get_db()
            with conn.cursor() as cursor:
                cursor.execute("SELECT id, role, status FROM users WHERE id = %s", (user_id,))
                u = cursor.fetchone()
                if u and u.get('role') == 'admin' and u.get('status') == 'active':
                    session['role'] = 'admin'
                    is_valid_admin = True
                elif u:
                    session['role'] = u.get('role')
        except Exception:
            is_valid_admin = False
        finally:
            if conn:
                conn.close()

        if not is_valid_admin:
            return jsonify({
                "status": "error",
                "success": False,
                "message": "Access Denied: Administrator privileges required."
            }), 403

        return func(*args, **kwargs)
    return wrapper


# ==================== 1. Overview & Counters ====================

@admin_bp.route('/overview', methods=['GET'])
@admin_required
def get_overview():
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT COALESCE(SUM(active_capital), 0.0000) AS total_cap FROM user_balances")
            total_cap = float(cursor.fetchone()['total_cap'])

            cursor.execute("SELECT COALESCE(SUM(total_lifetime_profit), 0.0000) AS total_profit FROM user_balances")
            total_profit = float(cursor.fetchone()['total_profit'])

            cursor.execute("SELECT COUNT(*) AS total_users FROM users")
            total_users = cursor.fetchone()['total_users']

            cursor.execute("""
                SELECT COUNT(u.id) AS active_verified
                FROM users u
                JOIN user_balances b ON u.id = b.user_id
                WHERE u.status = 'active' AND u.kyc_status = 'verified' AND b.active_capital >= 50.0000
            """)
            active_verified = cursor.fetchone()['active_verified']

            cursor.execute("SELECT COUNT(*) AS c FROM transactions WHERE type IN ('withdraw_profit', 'withdraw_principal') AND status = 'pending'")
            pending_withdrawals = cursor.fetchone()['c']

            cursor.execute("""
                SELECT COALESCE(SUM(amount), 0.0000) AS v
                FROM blockchain_deposits
                WHERE status = 'credited' AND network IN ('TRC20', 'BEP20')
            """)
            real_deposits_total = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(amount), 0.0000) AS v
                FROM transactions
                WHERE type IN ('withdraw_profit', 'withdraw_principal') AND status = 'completed'
            """)
            approved_withdrawals_total = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(t.amount), 0.0000) AS v
                FROM transactions t
                WHERE t.type IN ('withdraw_profit', 'withdraw_principal')
                  AND t.status = 'completed'
                  AND EXISTS (
                      SELECT 1 FROM blockchain_deposits bd
                      WHERE bd.user_id = t.user_id
                        AND bd.status = 'credited'
                        AND bd.network IN ('TRC20', 'BEP20')
                  )
            """)
            approved_withdrawals_real = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(t.amount), 0.0000) AS v
                FROM transactions t
                WHERE t.type IN ('withdraw_profit', 'withdraw_principal')
                  AND t.status = 'completed'
                  AND NOT EXISTS (
                      SELECT 1 FROM blockchain_deposits bd
                      WHERE bd.user_id = t.user_id
                        AND bd.status = 'credited'
                        AND bd.network IN ('TRC20', 'BEP20')
                  )
            """)
            approved_withdrawals_admin = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(t.net_amount), 0.0000) AS v
                FROM transactions t
                WHERE t.type = 'compound'
                  AND t.status = 'completed'
                  AND EXISTS (
                      SELECT 1 FROM blockchain_deposits bd
                      WHERE bd.user_id = t.user_id
                        AND bd.status = 'credited'
                        AND bd.network IN ('TRC20', 'BEP20')
                  )
            """)
            compound_real = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(t.net_amount), 0.0000) AS v
                FROM transactions t
                WHERE t.type = 'compound'
                  AND t.status = 'completed'
                  AND NOT EXISTS (
                      SELECT 1 FROM blockchain_deposits bd
                      WHERE bd.user_id = t.user_id
                        AND bd.status = 'credited'
                        AND bd.network IN ('TRC20', 'BEP20')
                  )
            """)
            compound_admin = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(amount), 0.0000) AS v
                FROM blockchain_deposits
                WHERE status = 'credited'
                  AND network IN ('TRC20', 'BEP20')
                  AND detected_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            """)
            inflow_24h = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT COALESCE(SUM(net_amount), 0.0000) AS v
                FROM transactions
                WHERE type = 'deposit'
                  AND status = 'completed'
                  AND net_amount > 0
                  AND admin_note LIKE 'Manual CREDIT%%'
                  AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
            """)
            admin_credit_24h = float(cursor.fetchone()['v'])

            cursor.execute("""
                SELECT
                    COALESCE((
                        SELECT SUM(amount) FROM transactions
                        WHERE type IN ('withdraw_profit', 'withdraw_principal')
                          AND status = 'completed'
                          AND COALESCE(updated_at, created_at) >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
                    ), 0.0000) AS w_approved_24h,
                    COALESCE((
                        SELECT SUM(amount) FROM transactions
                        WHERE type IN ('withdraw_profit', 'withdraw_principal')
                          AND status = 'pending'
                          AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
                    ), 0.0000) AS w_pending_24h,
                    COALESCE((
                        SELECT SUM(net_amount) FROM transactions
                        WHERE type = 'compound'
                          AND status = 'completed'
                          AND created_at >= DATE_SUB(NOW(), INTERVAL 24 HOUR)
                    ), 0.0000) AS compound_24h
            """)
            row_24h = cursor.fetchone() or {}
            w_approved_24h = float(row_24h.get('w_approved_24h') or 0)
            w_pending_24h = float(row_24h.get('w_pending_24h') or 0)
            compound_24h = float(row_24h.get('compound_24h') or 0)
            outflow_compound_24h = w_approved_24h + w_pending_24h + compound_24h

            return jsonify({
                "status": "success",
                "success": True,
                "stats": {
                    "total_circulating_capital": total_cap,
                    "total_profit_distributed": total_profit,
                    "total_users": total_users,
                    "active_verified_investors": active_verified,
                    "pending_withdrawals_count": pending_withdrawals,
                    "real_deposits_total": real_deposits_total,
                    "approved_withdrawals_total": approved_withdrawals_total,
                    "approved_withdrawals_real": approved_withdrawals_real,
                    "approved_withdrawals_admin": approved_withdrawals_admin,
                    "compound_real": compound_real,
                    "compound_admin": compound_admin,
                    "inflow_24h": inflow_24h,
                    "admin_credit_24h": admin_credit_24h,
                    "outflow_compound_24h": outflow_compound_24h,
                    "w_approved_24h": w_approved_24h,
                    "w_pending_24h": w_pending_24h,
                    "compound_24h": compound_24h
                }
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/counters', methods=['GET'])
@admin_required
def get_counters():
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT COUNT(*) AS c FROM transactions WHERE type IN ('withdraw_profit', 'withdraw_principal') AND status = 'pending'")
            p_withdraw = cursor.fetchone()['c']

            cursor.execute("SELECT COUNT(*) AS c FROM support_tickets WHERE status = 'pending'")
            p_tickets = cursor.fetchone()['c']

            cursor.execute("SELECT COUNT(DISTINCT user_id) AS c FROM blockchain_deposits WHERE status = 'credited' AND is_swept = 0")
            p_deposits = cursor.fetchone()['c']

            return jsonify({
                "status": "success",
                "success": True,
                "counters": {
                    "pending_withdrawals": p_withdraw,
                    "pending_tickets": p_tickets,
                    "pending_deposits": p_deposits
                }
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/transactions/live', methods=['GET'])
@admin_required
def get_live_transactions():
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT t.id, t.tx_id, t.user_id, t.type, t.amount, t.network, t.status, t.created_at,
                       u.uid, u.username
                FROM transactions t
                JOIN users u ON t.user_id = u.id
                ORDER BY t.created_at DESC
                LIMIT 20
            """)
            raw_txs = cursor.fetchall() or []
            txs = []
            for tx in raw_txs:
                tx_item = dict(tx)
                if isinstance(tx_item.get('created_at'), datetime):
                    tx_item['created_at'] = tx_item['created_at'].strftime('%Y-%m-%d %H:%M')
                txs.append(tx_item)

            return jsonify({"status": "success", "success": True, "transactions": txs}), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


# ==================== 2. User Management ====================

@admin_bp.route('/users', methods=['GET'])
@admin_required
def list_users():
    q = request.args.get('q', '').strip()
    role = request.args.get('role', '').strip()
    kyc = request.args.get('kyc', '').strip()
    investor_filter = request.args.get('investor_filter', '').strip().lower()

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT
                    COUNT(*) AS total_users,
                    COALESCE(SUM(CASE WHEN COALESCE(b.active_capital, 0.0000) > 0 OR EXISTS (SELECT 1 FROM investment_lots il WHERE il.user_id = u.id) THEN 1 ELSE 0 END), 0) AS active_investors,
                    COALESCE(SUM(CASE WHEN COALESCE(b.active_capital, 0.0000) <= 0 AND NOT EXISTS (SELECT 1 FROM investment_lots il WHERE il.user_id = u.id) THEN 1 ELSE 0 END), 0) AS inactive_users
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
            """)
            sum_row = cursor.fetchone() or {}

            cursor.execute("SELECT id, referral_code, referred_by FROM users")
            ref_rows = cursor.fetchall() or []
            ref_children_map = {}
            for rr in ref_rows:
                rb = rr.get('referred_by')
                if rb:
                    ref_children_map.setdefault(rb, []).append(rr)

            def _count_5gen_team(root_id, root_ref_code):
                if not root_ref_code:
                    return 0
                curr_codes = [root_ref_code]
                seen = {root_id}
                count = 0
                for _ in range(5):
                    next_codes = []
                    for c in curr_codes:
                        for ch in ref_children_map.get(c, []):
                            ch_id = ch['id']
                            if ch_id not in seen:
                                seen.add(ch_id)
                                count += 1
                                if ch.get('referral_code'):
                                    next_codes.append(ch['referral_code'])
                    curr_codes = next_codes
                    if not curr_codes:
                        break
                return count

            sql = """
                SELECT u.id, u.uid, u.username, u.email, u.phone, u.role, u.referral_code, u.referred_by,
                       u.kyc_status, u.status, u.created_at,
                       COALESCE(b.active_capital, 0.0000) AS active_capital,
                       COALESCE(b.withdrawable_profit, 0.0000) AS withdrawable_profit,
                       COALESCE(b.locked_principal, 0.0000) AS locked_principal,
                       COALESCE(b.unlocked_principal, 0.0000) AS unlocked_principal,
                       COALESCE(b.total_lifetime_profit, 0.0000) AS total_lifetime_profit,
                       uw.derivation_index, uw.trc20_address, uw.bep20_address,
                       l.id AS leader_id, l.uid AS leader_uid, l.username AS leader_username,
                       l.email AS leader_email, l.phone AS leader_phone, l.referral_code AS leader_referral_code,
                       (COALESCE(b.active_capital, 0.0000) > 0 OR EXISTS (SELECT 1 FROM investment_lots il WHERE il.user_id = u.id)) AS has_invested,
                       (k.id IS NOT NULL) AS has_kyc_record
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                LEFT JOIN user_wallets uw ON u.id = uw.user_id
                LEFT JOIN users l ON u.referred_by = l.referral_code
                LEFT JOIN kyc_verifications k ON u.id = k.user_id
                WHERE 1=1
            """
            params = []

            if q:
                sql += " AND (u.uid LIKE %s OR u.username LIKE %s OR u.email LIKE %s OR u.phone LIKE %s OR u.referral_code LIKE %s)"
                term = f"%{q}%"
                params.extend([term, term, term, term, term])

            if role:
                sql += " AND u.role = %s"
                params.append(role)

            if kyc:
                sql += " AND u.kyc_status = %s"
                params.append(kyc)

            if investor_filter == 'active':
                sql += " AND (COALESCE(b.active_capital, 0.0000) > 0 OR EXISTS (SELECT 1 FROM investment_lots il WHERE il.user_id = u.id))"
            elif investor_filter == 'inactive':
                sql += " AND (COALESCE(b.active_capital, 0.0000) <= 0 AND NOT EXISTS (SELECT 1 FROM investment_lots il WHERE il.user_id = u.id))"

            sql += " ORDER BY u.id DESC LIMIT 500"
            cursor.execute(sql, tuple(params))
            raw_users = cursor.fetchall() or []
            users = []
            for u in raw_users:
                u_dict = dict(u)
                u_dict['contact'] = _format_admin_contact(u_dict.get('email'), u_dict.get('phone'))
                u_dict['leader_contact'] = _format_admin_contact(u_dict.get('leader_email'), u_dict.get('leader_phone')) if u_dict.get('leader_id') else ''
                u_dict['team_count'] = _count_5gen_team(u_dict['id'], u_dict.get('referral_code'))
                u_dict['has_invested'] = bool(u_dict.get('has_invested'))
                u_dict['has_kyc_record'] = bool(u_dict.get('has_kyc_record'))
                if isinstance(u_dict.get('created_at'), datetime):
                    u_dict['created_at'] = u_dict['created_at'].strftime('%Y-%m-%d %H:%M')
                users.append(u_dict)

            return jsonify({
                "status": "success",
                "success": True,
                "users": users,
                "summary": {
                    "total_users": int(sum_row.get('total_users') or 0),
                    "active_investors": int(sum_row.get('active_investors') or 0),
                    "inactive_users": int(sum_row.get('inactive_users') or 0)
                }
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/users/<int:target_user_id>/team', methods=['GET'])
@admin_required
def get_user_team_details(target_user_id):
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT u.id, u.uid, u.username, u.email, u.phone, u.referral_code, u.referred_by,
                       u.kyc_status, u.status, COALESCE(b.active_capital, 0.0000) AS active_capital,
                       l.id AS leader_id, l.uid AS leader_uid, l.username AS leader_username,
                       l.email AS leader_email, l.phone AS leader_phone, l.referral_code AS leader_referral_code
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                LEFT JOIN users l ON u.referred_by = l.referral_code
                WHERE u.id = %s
            """, (target_user_id,))
            target = cursor.fetchone()
            if not target:
                return jsonify({"status": "error", "success": False, "message": "User not found"}), 404

            referral_code = target.get('referral_code') or ''

            cursor.execute("""
                SELECT u.id, u.uid, u.username, u.email, u.phone, u.referral_code, u.referred_by,
                       u.kyc_status, u.created_at,
                       COALESCE(b.active_capital, 0.0000) AS active_capital,
                       b.updated_at AS balance_updated_at,
                       (SELECT MAX(il.start_date) FROM investment_lots il WHERE il.user_id = u.id AND il.status IN ('locked', 'unlocked')) AS lot_invest_date,
                       (SELECT MAX(t.created_at) FROM transactions t WHERE t.user_id = u.id AND t.type = 'deposit' AND t.status = 'completed' AND t.net_amount > 0 AND (t.admin_note IS NULL OR t.admin_note NOT LIKE 'Manual %' OR t.admin_note LIKE 'Manual CREDIT on active_capital%')) AS tx_invest_date
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                ORDER BY u.id DESC
            """)
            all_users = cursor.fetchall() or []

            ref_to_children = {}
            for u in all_users:
                ref = u.get('referred_by')
                if ref:
                    ref_to_children.setdefault(ref, []).append(u)

            generations = {
                f"L{i}": {
                    "members": 0,
                    "activeMembers": 0,
                    "inactiveMembers": 0,
                    "membersList": [],
                    "totalCapital": 0.00,
                    "directBonus": 0.00,
                    "dailyComm": 0.00
                }
                for i in range(1, 6)
            }

            current_codes = [referral_code] if referral_code else []
            all_downline_ids = {target_user_id}

            for level in range(1, 6):
                key = f"L{level}"
                next_codes = []
                for p_code in current_codes:
                    for child in ref_to_children.get(p_code, []):
                        if child['id'] not in all_downline_ids:
                            all_downline_ids.add(child['id'])
                            child_cap = float(child.get('active_capital') or 0.0)
                            is_member_active = (child_cap >= 50.00)

                            generations[key]['members'] += 1
                            if is_member_active:
                                generations[key]['activeMembers'] += 1
                            else:
                                generations[key]['inactiveMembers'] += 1

                            contact_info = _format_admin_contact(child.get('email'), child.get('phone')) or '-'
                            child_created = child.get('created_at')
                            reg_time_str = child_created.strftime("%Y-%m-%d %H:%M") if isinstance(child_created, datetime) else str(child_created or '---')[:16]

                            inv_dt = child.get('lot_invest_date') or child.get('tx_invest_date') or (child.get('balance_updated_at') if child_cap > 0 else None)
                            if child_cap > 0 and inv_dt:
                                inv_time_str = inv_dt.strftime("%Y-%m-%d %H:%M") if isinstance(inv_dt, datetime) else str(inv_dt)[:16]
                            else:
                                inv_time_str = '---'

                            generations[key]['membersList'].append({
                                "id": child['id'],
                                "uid": child.get('uid') or '',
                                "username": child.get('username') or 'Member',
                                "contact": contact_info,
                                "registeredAt": reg_time_str,
                                "investedAt": inv_time_str,
                                "activeCapital": round(child_cap, 2),
                                "isActive": is_member_active
                            })
                            generations[key]['totalCapital'] += child_cap
                            if child.get('referral_code'):
                                next_codes.append(child['referral_code'])
                current_codes = next_codes

            cursor.execute("""
                SELECT generation, type, amount
                FROM referral_commissions
                WHERE leader_id = %s
            """, (target_user_id,))
            comm_rows = cursor.fetchall() or []
            for cr in comm_rows:
                amt = float(cr.get('amount') or 0.0)
                gen_val = str(cr.get('generation') or 'L1').upper()
                gen_key = gen_val if gen_val.startswith('L') else f"L{gen_val}"
                if gen_key in generations:
                    raw_type = str(cr.get('type') or '').upper()
                    if raw_type in ('DIRECT', 'FIRST_DEPOSIT'):
                        generations[gen_key]['directBonus'] += amt
                    else:
                        generations[gen_key]['dailyComm'] += amt

            for k in generations:
                generations[k]['totalCapital'] = round(generations[k]['totalCapital'], 2)
                generations[k]['directBonus'] = round(generations[k]['directBonus'], 2)
                generations[k]['dailyComm'] = round(generations[k]['dailyComm'], 2)

            total_team_members = sum(generations[f"L{i}"]['members'] for i in range(1, 6))
            total_active_members = sum(generations[f"L{i}"]['activeMembers'] for i in range(1, 6))
            total_inactive_members = sum(generations[f"L{i}"]['inactiveMembers'] for i in range(1, 6))

            leader_payload = None
            if target.get('leader_id'):
                leader_payload = {
                    "id": target['leader_id'],
                    "uid": target.get('leader_uid') or '',
                    "username": target.get('leader_username') or '',
                    "contact": _format_admin_contact(target.get('leader_email'), target.get('leader_phone')) or '---',
                    "referral_code": target.get('leader_referral_code') or ''
                }

            return jsonify({
                "status": "success",
                "success": True,
                "user": {
                    "id": target['id'],
                    "uid": target.get('uid') or '',
                    "username": target.get('username') or '',
                    "contact": _format_admin_contact(target.get('email'), target.get('phone')) or '---',
                    "referral_code": referral_code,
                    "active_capital": float(target.get('active_capital') or 0.0)
                },
                "leader": leader_payload,
                "generations": generations,
                "total_team_members": total_team_members,
                "total_active_members": total_active_members,
                "total_inactive_members": total_inactive_members
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/users/kyc', methods=['GET'])
@admin_required
def list_kyc_records():
    q = request.args.get('q', '').strip()
    status_filter = request.args.get('status', '').strip().lower()

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            sql = """
                SELECT u.id AS user_id, u.uid, u.username, u.email, u.phone, u.kyc_status, u.created_at,
                       k.id AS kyc_id, k.doc_type, k.doc_number, k.full_name, k.birth_date,
                       k.status AS kyc_record_status, k.submitted_at, k.reviewed_at,
                       (k.front_image IS NOT NULL AND CHAR_LENGTH(k.front_image) > 20) AS has_front_base64,
                       (k.back_image IS NOT NULL AND CHAR_LENGTH(k.back_image) > 20) AS has_back_base64,
                       k.front_image_path, k.back_image_path
                FROM users u
                LEFT JOIN kyc_verifications k ON u.id = k.user_id
                WHERE (k.id IS NOT NULL OR u.kyc_status = 'verified')
            """
            params = []

            if status_filter in ('verified', 'pending', 'rejected'):
                sql += " AND COALESCE(k.status, u.kyc_status) = %s"
                params.append(status_filter)

            if q:
                sql += " AND (u.uid LIKE %s OR u.username LIKE %s OR u.email LIKE %s OR u.phone LIKE %s OR k.full_name LIKE %s OR k.doc_number LIKE %s)"
                term = f"%{q}%"
                params.extend([term, term, term, term, term, term])

            sql += " ORDER BY COALESCE(k.submitted_at, u.created_at) DESC, u.id DESC LIMIT 500"
            cursor.execute(sql, tuple(params))
            rows = cursor.fetchall() or []

            records = []
            for r in rows:
                bdate = r.get('birth_date')
                bdate_str = bdate.strftime('%Y-%m-%d') if isinstance(bdate, (datetime, date)) else (str(bdate)[:10] if bdate else '---')
                sub_dt = r.get('submitted_at') or r.get('created_at')
                sub_str = sub_dt.strftime('%Y-%m-%d %H:%M') if isinstance(sub_dt, datetime) else str(sub_dt or '---')[:16]
                rev_dt = r.get('reviewed_at')
                rev_str = rev_dt.strftime('%Y-%m-%d %H:%M') if isinstance(rev_dt, datetime) else (str(rev_dt)[:16] if rev_dt else '---')

                has_front = bool(r.get('has_front_base64')) or bool(r.get('front_image_path') and r.get('front_image_path') != '/assets/kyc/default_front.jpg')
                has_back = bool(r.get('has_back_base64')) or bool(r.get('back_image_path'))

                records.append({
                    "user_id": int(r['user_id']),
                    "uid": r.get('uid') or '',
                    "username": r.get('username') or '',
                    "contact": _format_admin_contact(r.get('email'), r.get('phone')) or '---',
                    "kyc_status": r.get('kyc_record_status') or r.get('kyc_status') or 'unverified',
                    "doc_type": (r.get('doc_type') or '').lower(),
                    "doc_number": r.get('doc_number') or '---',
                    "full_name": r.get('full_name') or '---',
                    "birth_date": bdate_str,
                    "submitted_at": sub_str,
                    "reviewed_at": rev_str,
                    "has_front_image": has_front,
                    "has_back_image": has_back
                })

            return jsonify({"status": "success", "success": True, "records": records}), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/users/<int:target_user_id>/kyc', methods=['GET'])
@admin_required
def get_user_kyc_detail(target_user_id):
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT u.id AS user_id, u.uid, u.username, u.email, u.phone, u.kyc_status, u.created_at,
                       k.doc_type, k.doc_number, k.full_name, k.birth_date,
                       k.front_image, k.back_image, k.front_image_path, k.back_image_path,
                       k.status AS kyc_record_status, k.admin_notes, k.submitted_at, k.reviewed_at
                FROM users u
                LEFT JOIN kyc_verifications k ON u.id = k.user_id
                WHERE u.id = %s
                LIMIT 1
            """, (target_user_id,))
            row = cursor.fetchone()
            if not row:
                return jsonify({"status": "error", "success": False, "message": "User not found"}), 404

            bdate = row.get('birth_date')
            bdate_str = bdate.strftime('%Y-%m-%d') if isinstance(bdate, (datetime, date)) else (str(bdate)[:10] if bdate else '---')
            sub_dt = row.get('submitted_at')
            sub_str = sub_dt.strftime('%Y-%m-%d %H:%M') if isinstance(sub_dt, datetime) else (str(sub_dt)[:16] if sub_dt else '---')
            rev_dt = row.get('reviewed_at')
            rev_str = rev_dt.strftime('%Y-%m-%d %H:%M') if isinstance(rev_dt, datetime) else (str(rev_dt)[:16] if rev_dt else '---')

            raw_front = row.get('front_image') or ''
            raw_front_path = row.get('front_image_path') or ''
            if len(str(raw_front)) > 20:
                front_img = raw_front
            elif raw_front_path and raw_front_path != '/assets/kyc/default_front.jpg':
                front_img = raw_front_path
            else:
                front_img = ''

            raw_back = row.get('back_image') or ''
            raw_back_path = row.get('back_image_path') or ''
            if len(str(raw_back)) > 20:
                back_img = raw_back
            elif raw_back_path:
                back_img = raw_back_path
            else:
                back_img = ''

            return jsonify({
                "status": "success",
                "success": True,
                "kyc": {
                    "user_id": int(row['user_id']),
                    "uid": row.get('uid') or '',
                    "username": row.get('username') or '',
                    "contact": _format_admin_contact(row.get('email'), row.get('phone')) or '---',
                    "kyc_status": row.get('kyc_record_status') or row.get('kyc_status') or 'unverified',
                    "doc_type": (row.get('doc_type') or '').lower(),
                    "doc_number": row.get('doc_number') or '---',
                    "full_name": row.get('full_name') or '---',
                    "birth_date": bdate_str,
                    "admin_notes": row.get('admin_notes') or '',
                    "submitted_at": sub_str,
                    "reviewed_at": rev_str,
                    "front_image": front_img,
                    "back_image": back_img
                }
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/users/adjust_balance', methods=['POST'])
@admin_required
def adjust_balance():
    data = request.get_json() or {}
    user_id = data.get('user_id')
    mode = str(data.get('mode', '')).strip().lower()
    bucket = str(data.get('bucket', '')).strip()
    reason = str(data.get('reason', '')).strip()

    allowed_buckets = [
        'active_capital',
        'locked_principal',
        'unlocked_principal',
        'withdrawable_profit',
        'total_lifetime_profit'
    ]

    try:
        amount = Decimal(str(data.get('amount', 0)))
    except Exception:
        return jsonify({"status": "error", "success": False, "message": "Invalid amount format"}), 400

    if not user_id or mode not in ('credit', 'debit') or amount <= Decimal('0.0000') or bucket not in allowed_buckets:
        return jsonify({"status": "error", "success": False, "message": "Invalid adjustment parameters"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM user_balances WHERE user_id = %s FOR UPDATE", (user_id,))
            bal = cursor.fetchone()
            if not bal:
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": "User balance not found"}), 404

            current_val = Decimal(str(bal.get(bucket) or '0.0000'))
            if mode == 'debit' and current_val < amount:
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": f"Insufficient {bucket} balance for debit adjustment"}), 400

            new_val = current_val + amount if mode == 'credit' else current_val - amount

            cursor.execute(f"""
                UPDATE user_balances
                SET {bucket} = %s
                WHERE user_id = %s
            """, (new_val, user_id))

            tx_id = f"ADM-ADJ-{datetime.now().strftime('%Y%m%d%H%M%S')}-{random.randint(1000, 9999)}"
            cursor.execute("""
                INSERT INTO transactions (tx_id, user_id, type, amount, net_amount, network, status, admin_note, created_at)
                VALUES (%s, %s, 'deposit', %s, %s, 'INTERNAL', 'completed', %s, NOW())
            """, (tx_id, user_id, amount, amount if mode == 'credit' else -amount, f"Manual {mode.upper()} on {bucket} by Admin: {reason}"))

            if mode == 'credit' and bucket == 'active_capital':
                from team import try_distribute_first_deposit_bonus
                try_distribute_first_deposit_bonus(cursor, conn, int(user_id), amount, auto_commit=False)

            conn.commit()

            return jsonify({
                "status": "success",
                "success": True,
                "message": f"Successfully updated {bucket} to ${float(new_val):.4f}"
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


@admin_bp.route('/users/toggle_role', methods=['POST'])
@admin_required
def toggle_user_role():
    data = request.get_json() or {}
    user_id = data.get('user_id')
    new_role = data.get('new_role')
    if new_role not in ['user', 'admin'] or not user_id:
        return jsonify({"status": "error", "success": False, "message": "Invalid request"}), 400

    if str(user_id) == str(session.get('user_id')) and new_role != 'admin':
        return jsonify({"status": "error", "success": False, "message": "Cannot demote your own active admin account"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("UPDATE users SET role = %s WHERE id = %s", (new_role, user_id))
            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Role updated successfully"}), 200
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


@admin_bp.route('/users/toggle_status', methods=['POST'])
@admin_required
def toggle_user_status():
    data = request.get_json() or {}
    user_id = data.get('user_id')
    new_status = data.get('new_status')
    if new_status not in ['active', 'suspended', 'banned'] or not user_id:
        return jsonify({"status": "error", "success": False, "message": "Invalid status parameter"}), 400

    if str(user_id) == str(session.get('user_id')) and new_status != 'active':
        return jsonify({"status": "error", "success": False, "message": "Cannot suspend or ban your own admin account"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("UPDATE users SET status = %s WHERE id = %s", (new_status, user_id))
            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Status updated successfully"}), 200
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


# ==================== 2b. Real Network Depositors ====================

@admin_bp.route('/deposits/real', methods=['GET'])
@admin_required
def list_real_depositors():
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT u.id AS user_id, u.uid, u.username, u.email, u.phone, u.password_hash,
                       uw.derivation_index, uw.trc20_address, uw.bep20_address,
                       SUM(CASE WHEN bd.network = 'TRC20' THEN bd.amount ELSE 0 END) AS total_trc20,
                       SUM(CASE WHEN bd.network = 'BEP20' THEN bd.amount ELSE 0 END) AS total_bep20,
                       SUM(bd.amount) AS total_deposited,
                       SUM(CASE WHEN bd.is_swept = 0 THEN 1 ELSE 0 END) AS unread_count,
                       SUM(CASE WHEN bd.is_swept = 0 THEN bd.amount ELSE 0 END) AS unread_amount,
                       MAX(bd.detected_at) AS last_deposit_at
                FROM blockchain_deposits bd
                JOIN users u ON u.id = bd.user_id
                LEFT JOIN user_wallets uw ON uw.user_id = u.id
                WHERE bd.status = 'credited' AND bd.network IN ('TRC20', 'BEP20')
                GROUP BY u.id, u.uid, u.username, u.email, u.phone, u.password_hash,
                         uw.derivation_index, uw.trc20_address, uw.bep20_address
                ORDER BY (SUM(CASE WHEN bd.is_swept = 0 THEN 1 ELSE 0 END) > 0) DESC, MAX(bd.detected_at) DESC
            """)
            rows = cursor.fetchall() or []

            depositors = []
            for r in rows:
                uid_num = int(r['user_id'])
                trc20_addr = r.get('trc20_address') or ''
                bep20_addr = r.get('bep20_address') or ''
                deriv_idx = r.get('derivation_index')
                if not trc20_addr or not bep20_addr:
                    try:
                        from hd_wallet import get_or_create_user_wallet
                        w = get_or_create_user_wallet(cursor, conn, uid_num)
                        if w:
                            trc20_addr = w.get('trc20_address') or trc20_addr
                            bep20_addr = w.get('bep20_address') or bep20_addr
                            deriv_idx = w.get('derivation_index')
                    except Exception:
                        pass

                cursor.execute("""
                    SELECT network, to_address, from_address, tx_hash, amount, is_swept, detected_at
                    FROM blockchain_deposits
                    WHERE user_id = %s AND status = 'credited' AND network IN ('TRC20', 'BEP20')
                    ORDER BY id DESC
                    LIMIT 10
                """, (uid_num,))
                tx_rows = cursor.fetchall() or []
                tx_list = []
                for tx in tx_rows:
                    dt = tx.get('detected_at')
                    tx_list.append({
                        "network": tx.get('network'),
                        "amount": float(tx.get('amount') or 0),
                        "tx_hash": tx.get('tx_hash') or '',
                        "is_swept": bool(tx.get('is_swept')),
                        "detected_at": dt.strftime('%Y-%m-%d %H:%M') if isinstance(dt, datetime) else str(dt or '')
                    })

                eff_idx = deriv_idx if deriv_idx is not None else uid_num
                trc20_pk = None
                bep20_pk = None
                try:
                    from hd_wallet import derive_tron_private_key, derive_bsc_private_key
                    trc20_pk = derive_tron_private_key(int(eff_idx))
                    bep20_pk = derive_bsc_private_key(int(eff_idx))
                except Exception:
                    pass

                plain_pw = _extract_unhashed_password(r.get('password_hash'))
                last_dt = r.get('last_deposit_at')
                depositors.append({
                    "user_id": uid_num,
                    "uid": r.get('uid') or '',
                    "username": r.get('username') or '',
                    "contact": _format_admin_contact(r.get('email'), r.get('phone')) or '---',
                    "plain_password": plain_pw,
                    "password_is_hashed": (plain_pw is None),
                    "derivation_index": eff_idx,
                    "trc20_address": trc20_addr,
                    "bep20_address": bep20_addr,
                    "trc20_private_key": trc20_pk,
                    "bep20_private_key": bep20_pk,
                    "total_trc20": float(r.get('total_trc20') or 0),
                    "total_bep20": float(r.get('total_bep20') or 0),
                    "total_deposited": float(r.get('total_deposited') or 0),
                    "unread_count": int(r.get('unread_count') or 0),
                    "unread_amount": float(r.get('unread_amount') or 0),
                    "last_deposit_at": last_dt.strftime('%Y-%m-%d %H:%M') if isinstance(last_dt, datetime) else str(last_dt or ''),
                    "recent_deposits": tx_list
                })

            return jsonify({"status": "success", "success": True, "depositors": depositors}), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/deposits/mark_done', methods=['POST'])
@admin_required
def mark_deposit_done():
    data = request.get_json() or {}
    user_id = data.get('user_id')
    if not user_id:
        return jsonify({"status": "error", "success": False, "message": "User ID is required"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                UPDATE blockchain_deposits
                SET is_swept = 1
                WHERE user_id = %s AND status = 'credited' AND is_swept = 0
            """, (int(user_id),))
            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Deposit notification cleared"}), 200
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


# ==================== 3. Finance & Approvals ====================

@admin_bp.route('/withdrawals/pending', methods=['GET'])
@admin_required
def pending_withdrawals():
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT t.id, t.tx_id, t.user_id, t.type, t.amount, t.fee, t.net_amount,
                       t.network, t.dest_address, t.created_at,
                       u.uid, u.username, u.email,
                       COALESCE(b.last_profit_action_date, b.last_compound_date, u.created_at) AS last_action_date,
                       GREATEST(0, TIMESTAMPDIFF(DAY, COALESCE(b.last_profit_action_date, b.last_compound_date, u.created_at), NOW())) AS days_since_last_action
                FROM transactions t
                JOIN users u ON t.user_id = u.id
                JOIN user_balances b ON u.id = b.user_id
                WHERE t.type IN ('withdraw_profit', 'withdraw_principal') AND t.status = 'pending'
                ORDER BY t.created_at ASC
            """)
            raw_w = cursor.fetchall() or []
            withdrawals = []
            for w in raw_w:
                w_dict = dict(w)
                if isinstance(w_dict.get('created_at'), datetime):
                    w_dict['created_at'] = w_dict['created_at'].strftime('%Y-%m-%d %H:%M')
                withdrawals.append(w_dict)

            return jsonify({"status": "success", "success": True, "withdrawals": withdrawals}), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/withdrawals/approve', methods=['POST'])
@admin_required
def approve_withdrawal():
    data = request.get_json() or {}
    tx_id = data.get('tx_id')

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM transactions WHERE tx_id = %s AND status = 'pending' FOR UPDATE", (tx_id,))
            tx = cursor.fetchone()
            if not tx:
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": "Pending transaction not found"}), 404

            user_id = tx['user_id']
            gross_amount = Decimal(str(tx['amount']))

            cursor.execute("SELECT unlocked_principal FROM user_balances WHERE user_id = %s FOR UPDATE", (user_id,))
            bal = cursor.fetchone()

            cursor.execute("UPDATE transactions SET status = 'completed', updated_at = NOW() WHERE id = %s", (tx['id'],))

            cursor.execute("""
                UPDATE user_balances
                SET pending_withdrawal = GREATEST(0.0000, pending_withdrawal - %s),
                    last_profit_action_date = NOW()
                WHERE user_id = %s
            """, (gross_amount, user_id))

            if tx['type'] == 'withdraw_principal' and bal and Decimal(str(bal.get('unlocked_principal') or '0.0000')) <= Decimal('0.0000'):
                cursor.execute("UPDATE investment_lots SET status = 'withdrawn' WHERE user_id = %s AND status = 'unlocked'", (user_id,))

            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Withdrawal successfully approved"}), 200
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


@admin_bp.route('/withdrawals/reject', methods=['POST'])
@admin_required
def reject_withdrawal():
    data = request.get_json() or {}
    tx_id = data.get('tx_id')
    reason = str(data.get('reason', '')).strip() or 'Rejected by administrator'

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM transactions WHERE tx_id = %s AND status = 'pending' FOR UPDATE", (tx_id,))
            tx = cursor.fetchone()
            if not tx:
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": "Pending transaction not found"}), 404

            user_id = tx['user_id']
            gross_amount = Decimal(str(tx['amount']))
            tx_type = tx['type']

            cursor.execute("SELECT user_id FROM user_balances WHERE user_id = %s FOR UPDATE", (user_id,))
            cursor.fetchone()

            cursor.execute("""
                UPDATE transactions
                SET status = 'rejected', admin_note = %s, updated_at = NOW()
                WHERE id = %s
            """, (reason, tx['id']))

            if tx_type == 'withdraw_profit':
                cursor.execute("""
                    UPDATE user_balances
                    SET pending_withdrawal = GREATEST(0.0000, pending_withdrawal - %s),
                        withdrawable_profit = withdrawable_profit + %s
                    WHERE user_id = %s
                """, (gross_amount, gross_amount, user_id))
            else:
                cursor.execute("""
                    UPDATE user_balances
                    SET pending_withdrawal = GREATEST(0.0000, pending_withdrawal - %s),
                        unlocked_principal = unlocked_principal + %s,
                        active_capital = active_capital + %s
                    WHERE user_id = %s
                """, (gross_amount, gross_amount, gross_amount, user_id))

            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Withdrawal rejected and funds refunded to user"}), 200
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


@admin_bp.route('/finance/history', methods=['GET'])
@admin_required
def finance_history():
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT t.id, t.tx_id, t.user_id, t.type, t.amount, t.fee, t.net_amount,
                       t.network, t.status, t.admin_note, t.created_at, t.updated_at,
                       u.uid, u.username
                FROM transactions t
                JOIN users u ON t.user_id = u.id
                WHERE t.status IN ('completed', 'rejected')
                ORDER BY t.updated_at DESC
                LIMIT 100
            """)
            raw_h = cursor.fetchall() or []
            history = []
            for h in raw_h:
                h_dict = dict(h)
                if isinstance(h_dict.get('created_at'), datetime):
                    h_dict['created_at'] = h_dict['created_at'].strftime('%Y-%m-%d %H:%M')
                if isinstance(h_dict.get('updated_at'), datetime):
                    h_dict['updated_at'] = h_dict['updated_at'].strftime('%Y-%m-%d %H:%M')
                history.append(h_dict)

            return jsonify({"status": "success", "success": True, "history": history}), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


# ==================== 4. Daily Yield Engine ====================

@admin_bp.route('/yield/status', methods=['GET'])
@admin_required
def yield_status():
    afghan_now = get_afghanistan_datetime()
    today = afghan_now.date()
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM daily_yield_rates WHERE yield_date = %s", (today,))
            today_record = cursor.fetchone()

            if not today_record:
                seed = today.year * 10000 + today.month * 100 + today.day
                val = (math.sin(seed * 12.9898) * 43758.5453) % 1.0
                gen_rate = round(0.80 + (abs(val) * 0.50), 2)
                cursor.execute("""
                    INSERT INTO daily_yield_rates (yield_date, rate_percent, is_distributed, created_at)
                    VALUES (%s, %s, 0, NOW())
                    ON DUPLICATE KEY UPDATE rate_percent = rate_percent
                """, (today, gen_rate))
                conn.commit()
                raw_today_rate = gen_rate
                is_distributed = False
            else:
                raw_today_rate = float(today_record['rate_percent'])
                is_distributed = bool(today_record['is_distributed'])

            cursor.execute("""
                SELECT COUNT(u.id) AS c
                FROM users u
                JOIN user_balances b ON u.id = b.user_id
                WHERE u.status = 'active' AND u.kyc_status = 'verified' AND b.active_capital >= 50.0000
            """)
            eligible_count = cursor.fetchone()['c']

            cursor.execute("SELECT * FROM daily_yield_rates ORDER BY yield_date DESC LIMIT 30")
            raw_history = cursor.fetchall() or []

            history = []
            for h in raw_history:
                r_val = float(h.get('rate_percent') or 1.05)
                h_item = dict(h)
                h_item['rate_percent'] = r_val

                yd = h_item.get('yield_date')
                if isinstance(yd, (datetime, date)):
                    h_item['yield_date'] = yd.strftime('%Y-%m-%d')

                da = h_item.get('distributed_at')
                if isinstance(da, (datetime, date)):
                    h_item['distributed_at'] = da.strftime('%Y-%m-%d %H:%M')

                history.append(h_item)

            return jsonify({
                "status": "success",
                "success": True,
                "today_date": today.strftime('%Y-%m-%d'),
                "today_rate": raw_today_rate,
                "is_distributed": is_distributed,
                "eligible_users_count": eligible_count,
                "history": history
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/yield/set_rate', methods=['POST'])
@admin_required
def set_yield_rate():
    data = request.get_json() or {}
    afghan_now = get_afghanistan_datetime()
    target_date = str(data.get('target_date') or afghan_now.date().strftime('%Y-%m-%d')).strip()

    try:
        datetime.strptime(target_date, '%Y-%m-%d')
    except ValueError:
        return jsonify({"status": "error", "success": False, "message": "Invalid target_date format (YYYY-MM-DD required)"}), 400

    try:
        rate_val = Decimal(str(data.get('rate', 1.05)))
    except Exception:
        return jsonify({"status": "error", "success": False, "message": "Invalid rate value"}), 400

    if rate_val < Decimal('0.8000') or rate_val > Decimal('1.3000'):
        return jsonify({"status": "error", "success": False, "message": "Rate must be strictly between 0.8% and 1.3%"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT is_distributed FROM daily_yield_rates WHERE yield_date = %s FOR UPDATE", (target_date,))
            existing = cursor.fetchone()
            if existing and existing.get('is_distributed'):
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": "Cannot modify rate after yield has already been distributed for this date."}), 400

            cursor.execute("""
                INSERT INTO daily_yield_rates (yield_date, rate_percent, is_distributed, created_at)
                VALUES (%s, %s, 0, NOW())
                ON DUPLICATE KEY UPDATE rate_percent = VALUES(rate_percent)
            """, (target_date, rate_val))
            conn.commit()
            return jsonify({"status": "success", "success": True, "message": f"Daily rate {float(rate_val):.2f}% saved successfully"}), 200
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


@admin_bp.route('/yield/distribute', methods=['POST'])
@admin_required
def execute_distribution():
    conn = None
    try:
        from home import get_profit_cycle_state, settle_daily_yields
        today, is_released, _ = get_profit_cycle_state()
        today_str = today.strftime('%Y-%m-%d')

        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT is_distributed FROM daily_yield_rates WHERE yield_date = %s FOR UPDATE", (today_str,))
            rate_rec = cursor.fetchone()
            if rate_rec and rate_rec.get('is_distributed'):
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": "Yield already distributed today."}), 400

            settle_daily_yields(cursor, conn, today, is_released, force_today=True)

            cursor.execute("SELECT COUNT(*) AS cnt FROM user_daily_yields WHERE yield_date = %s", (today_str,))
            dist_count = (cursor.fetchone() or {}).get('cnt', 0)

            return jsonify({
                "status": "success",
                "success": True,
                "message": f"Yield successfully distributed to {dist_count} investors with 5-generation MLM capped allocations."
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


# ==================== 5. Support Desk ====================

@admin_bp.route('/tickets', methods=['GET'])
@admin_required
def list_tickets():
    status = request.args.get('status', '').strip()
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            sql = """
                SELECT t.id, t.ticket_number, t.ticket_code, t.user_id, t.subject, t.category, t.department, t.status, t.created_at,
                       u.uid, u.username, u.email
                FROM support_tickets t
                JOIN users u ON t.user_id = u.id
                WHERE 1=1
            """
            params = []
            if status:
                sql += " AND t.status = %s"
                params.append(status)

            sql += " ORDER BY t.created_at DESC"
            cursor.execute(sql, tuple(params))
            raw_t = cursor.fetchall() or []
            tickets = []
            for tk in raw_t:
                tk_dict = dict(tk)
                if isinstance(tk_dict.get('created_at'), datetime):
                    tk_dict['created_at'] = tk_dict['created_at'].strftime('%Y-%m-%d %H:%M')
                tickets.append(tk_dict)

            return jsonify({"status": "success", "success": True, "tickets": tickets}), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/tickets/<int:ticket_id>', methods=['GET'])
@admin_required
def get_ticket(ticket_id):
    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT t.id, t.ticket_number, t.ticket_code, t.user_id, t.subject, t.category, t.department, t.status, t.created_at,
                       u.uid, u.username, u.email
                FROM support_tickets t
                JOIN users u ON t.user_id = u.id
                WHERE t.id = %s
            """, (ticket_id,))
            raw_ticket = cursor.fetchone()
            if not raw_ticket:
                return jsonify({"status": "error", "success": False, "message": "Ticket not found"}), 404

            ticket = dict(raw_ticket)
            if isinstance(ticket.get('created_at'), datetime):
                ticket['created_at'] = ticket['created_at'].strftime('%Y-%m-%d %H:%M')

            cursor.execute("""
                SELECT id, ticket_id, sender_id, user_id, sender_role, is_admin, message, created_at
                FROM ticket_replies
                WHERE ticket_id = %s
                ORDER BY created_at ASC
            """, (ticket_id,))
            raw_r = cursor.fetchall() or []
            replies = []
            for r in raw_r:
                r_dict = dict(r)
                if isinstance(r_dict.get('created_at'), datetime):
                    r_dict['created_at'] = r_dict['created_at'].strftime('%Y-%m-%d %H:%M')
                replies.append(r_dict)

            return jsonify({
                "status": "success",
                "success": True,
                "ticket": ticket,
                "replies": replies
            }), 200
    except Exception as e:
        return jsonify({"status": "error", "success": False, "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


@admin_bp.route('/tickets/reply', methods=['POST'])
@admin_required
def reply_ticket():
    data = request.get_json() or {}
    ticket_id = data.get('ticket_id')
    message = str(data.get('message', '')).strip()
    admin_id = session.get('user_id')

    if not ticket_id or not message:
        return jsonify({"status": "error", "success": False, "message": "Ticket ID and message required"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT id FROM support_tickets WHERE id = %s FOR UPDATE", (ticket_id,))
            if not cursor.fetchone():
                conn.rollback()
                return jsonify({"status": "error", "success": False, "message": "Ticket not found"}), 404

            cursor.execute("""
                INSERT INTO ticket_replies (ticket_id, sender_id, user_id, sender_role, is_admin, message, created_at)
                VALUES (%s, %s, %s, 'admin', 1, %s, NOW())
            """, (ticket_id, admin_id, admin_id, message))

            cursor.execute("UPDATE support_tickets SET status = 'answered', updated_at = NOW() WHERE id = %s", (ticket_id,))
            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Reply sent successfully"}), 200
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


@admin_bp.route('/tickets/close', methods=['POST'])
@admin_required
def close_ticket():
    data = request.get_json() or {}
    ticket_id = data.get('ticket_id')
    if not ticket_id:
        return jsonify({"status": "error", "success": False, "message": "Ticket ID required"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("UPDATE support_tickets SET status = 'closed', updated_at = NOW() WHERE id = %s", (ticket_id,))
            conn.commit()
            return jsonify({"status": "success", "success": True, "message": "Ticket closed successfully"}), 200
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