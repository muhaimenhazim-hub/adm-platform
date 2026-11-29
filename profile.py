# -*- coding: utf-8 -*-
"""
================================================================================
ADM Investment Platform - Profile, Security & KYC Backend Module
File: profile.py
Blueprint: profile_bp
Prefix: /api/profile
Database: Configured centrally via config.py (Unified Connection Hub)
Includes:
  - Account Credentials & Profile Overview (Session-Authenticated)
  - Password Change with scrypt Hashing
  - Automated 1-Hour KYC Verification Engine + First-Deposit Bonus Trigger
  - Support Tickets & Two-Way Interactive Chat Room
  - Automated 5-Day Message Purge Engine
================================================================================
"""

import os
import time
import base64
import re
import random
from datetime import datetime, date
import pymysql
from flask import Blueprint, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
from config import get_db

profile_bp = Blueprint('profile_bp', __name__)
AVATAR_UPLOAD_DIR = os.path.join(os.path.abspath(os.path.dirname(__file__)), 'uploads', 'avatars')


def _format_user_contact(raw_email, raw_phone):
    email_str = (raw_email or '').strip()
    phone_str = (raw_phone or '').strip()
    if email_str and not email_str.endswith('@adm.local'):
        return email_str
    if phone_str:
        return phone_str
    if email_str.endswith('@adm.local'):
        return email_str[:-10]
    return '---'


def _get_authenticated_user_id():
    """فقط از سشن رمزنگاری‌شده فلسک خوانده می‌شود (جلوگیری کامل از IDOR)"""
    uid = session.get('user_id')
    try:
        return int(uid) if uid else None
    except Exception:
        return None


def auto_evaluate_pending_kyc(cursor, conn, user_id):
    """
    موتور اعتبارسنجی خودکار احراز هویت در ظرف ۱ ساعت (۶۰ دقیقه):
    - در صورتی که ۶۰ دقیقه از زمان ارسال مدارک گذشته باشد، اطلاعات بررسی می‌شود.
    - در صورت تایید، وضعیت به verified ارتقا می‌یابد، زمان تایید در reviewed_at ثبت شده
      و پاداش نخستین واریز (۸٪ / ۲٪ / ۱٪) در صورت وجود سرمایه فعال >= 50 پرداخت می‌گردد.
    """
    try:
        cursor.execute("""
            SELECT id, doc_type, doc_number, full_name, birth_date, front_image, status, submitted_at,
                   TIMESTAMPDIFF(MINUTE, submitted_at, NOW()) AS elapsed_minutes
            FROM kyc_verifications
            WHERE user_id = %s
            ORDER BY id DESC
            LIMIT 1
            FOR UPDATE
        """, (user_id,))
        kyc_record = cursor.fetchone()

        if not kyc_record or kyc_record.get('status') != 'pending':
            return False

        elapsed = kyc_record.get('elapsed_minutes') or 0
        if elapsed < 60:
            return False

        full_name = str(kyc_record.get('full_name') or '').strip()
        doc_number = str(kyc_record.get('doc_number') or '').strip()
        birth_date = kyc_record.get('birth_date')
        front_image = kyc_record.get('front_image')

        is_valid = bool(
            len(full_name) >= 3
            and len(doc_number) >= 4
            and birth_date
            and front_image
            and len(str(front_image)) > 50
        )

        if is_valid:
            cursor.execute("""
                UPDATE kyc_verifications
                SET status = 'verified',
                    reviewed_at = DATE_ADD(submitted_at, INTERVAL 60 MINUTE)
                WHERE id = %s
            """, (kyc_record['id'],))
            cursor.execute("UPDATE users SET kyc_status = 'verified' WHERE id = %s", (user_id,))

            from team import try_distribute_first_deposit_bonus
            try_distribute_first_deposit_bonus(cursor, conn, user_id, auto_commit=False)
        else:
            cursor.execute("""
                UPDATE kyc_verifications
                SET status = 'rejected',
                    reviewed_at = NOW()
                WHERE id = %s
            """, (kyc_record['id'],))
            cursor.execute("UPDATE users SET kyc_status = 'unverified' WHERE id = %s", (user_id,))

        return True
    except Exception as e:
        print(f"[Notice] auto_evaluate_pending_kyc: {e}")
        return False


def evaluate_expired_kyc_batch(conn):
    """
    اجرای دسته‌ای اعتبارسنجی خودکار KYC برای رصدگر پس‌زمینه (بدون نیاز به باز کردن صفحه پروفایل توسط کاربر)
    """
    conn.autocommit(False)
    try:
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT user_id
                FROM kyc_verifications
                WHERE status = 'pending'
                  AND TIMESTAMPDIFF(MINUTE, submitted_at, NOW()) >= 60
                LIMIT 20
            """)
            pending_rows = cursor.fetchall() or []
            if not pending_rows:
                conn.rollback()
                return 0

            processed = 0
            for row in pending_rows:
                if auto_evaluate_pending_kyc(cursor, conn, int(row['user_id'])):
                    processed += 1

            conn.commit()
            return processed
    except Exception as e:
        try:
            conn.rollback()
        except Exception:
            pass
        print(f"[Notice] evaluate_expired_kyc_batch: {e}")
        return 0


# ==================== ۱. دریافت خلاصه اطلاعات پروفایل کاربر ====================

@profile_bp.route('/overview', methods=['GET', 'POST'])
def get_profile_overview():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            if auto_evaluate_pending_kyc(cursor, conn, user_id):
                conn.commit()

            cursor.execute("""
                SELECT u.id, u.uid, u.username, u.email, u.phone, u.role, u.status,
                       u.referral_code, u.kyc_status, u.avatar_url, u.created_at,
                       COALESCE(b.active_capital, 0.00) AS active_capital
                FROM users u
                LEFT JOIN user_balances b ON u.id = b.user_id
                WHERE u.id = %s
            """, (user_id,))
            user = cursor.fetchone()

            if not user or user.get('status') != 'active':
                session.clear()
                return jsonify({"status": "unauthenticated", "message": "Account inactive or not found"}), 401

            raw_created = user.get('created_at')
            if raw_created and str(raw_created).lower() != 'none':
                if isinstance(raw_created, (datetime, date)):
                    created_date = raw_created.strftime('%Y-%m-%d')
                else:
                    created_date = str(raw_created)[:10]
            else:
                cursor.execute("SELECT NOW() AS db_now")
                db_now = cursor.fetchone()['db_now']
                created_date = db_now.strftime('%Y-%m-%d')
                cursor.execute("UPDATE users SET created_at = %s WHERE id = %s AND created_at IS NULL", (db_now, user_id))
                conn.commit()

            tickets = []
            cursor.execute("""
                SELECT id, ticket_code, ticket_number, subject, department, category, status, created_at, updated_at
                FROM support_tickets
                WHERE user_id = %s
                ORDER BY id DESC
                LIMIT 20
            """, (user_id,))
            raw_tickets = cursor.fetchall() or []

            for tk in raw_tickets:
                tk_code = tk.get('ticket_code') or tk.get('ticket_number') or f"#TK-{tk.get('id', 1):04d}"
                tk_date = tk.get('created_at')
                date_str = tk_date.strftime('%Y-%m-%d') if isinstance(tk_date, (datetime, date)) else str(tk_date or '')[:10]
                tk_updated = tk.get('updated_at') or tk.get('created_at')
                updated_str = tk_updated.strftime('%Y-%m-%d %H:%M:%S') if isinstance(tk_updated, (datetime, date)) else str(tk_updated or '')[:19]
                tickets.append({
                    "id": tk_code,
                    "subject": tk.get('subject', 'Ticket'),
                    "department": tk.get('department') or tk.get('category') or 'General',
                    "status": tk.get('status', 'pending'),
                    "date": date_str,
                    "updatedAt": updated_str
                })

            conn.commit()

            email_val = _format_user_contact(user.get('email'), user.get('phone'))
            ref_code = user.get('referral_code') or f"ADM-{user['id']}"
            raw_avatar = (user.get('avatar_url') or '').strip()
            avatar_url = raw_avatar if (raw_avatar and raw_avatar != '/assets/avatars/default.png') else ''

            return jsonify({
                "status": "success",
                "data": {
                    "userId": user['id'],
                    "referralCode": ref_code,
                    "referral_code": ref_code,
                    "username": user['username'] or 'Investor',
                    "email": email_val,
                    "phone": user.get('phone') or '',
                    "avatarUrl": avatar_url,
                    "role": user.get('role') or 'user',
                    "kycStatus": user.get('kyc_status') or 'unverified',
                    "isKycVerified": (user.get('kyc_status') == 'verified'),
                    "createdAt": created_date,
                    "activeCapital": float(user.get('active_capital', 0.0)),
                    "tickets": tickets
                }
            }), 200

    except Exception as e:
        if conn:
            try:
                conn.rollback()
            except Exception:
                pass
        print(f"[Error in profile overview]: {e}")
        return jsonify({"status": "error", "message": str(e)}), 500
    finally:
        if conn:
            conn.close()


# ==================== ۱ب. بروزرسانی یا حذف تصویر پروفایل اختصاصی کاربر ====================

@profile_bp.route('/update_avatar', methods=['POST'])
def update_avatar():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    data = request.get_json() or {}
    remove_flag = bool(data.get('remove'))
    avatar_data = (data.get('avatar') or '').strip()

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT status, avatar_url FROM users WHERE id = %s", (user_id,))
            user = cursor.fetchone()
            if not user or user.get('status') != 'active':
                return jsonify({"status": "error", "message": "Account inactive or not found"}), 403

            old_avatar = (user.get('avatar_url') or '').strip()

            def _delete_old_avatar_file(path_str):
                if path_str and path_str.startswith('/uploads/avatars/'):
                    fname = os.path.basename(path_str)
                    fpath = os.path.join(AVATAR_UPLOAD_DIR, fname)
                    if os.path.isfile(fpath):
                        try:
                            os.remove(fpath)
                        except Exception:
                            pass

            if remove_flag or not avatar_data:
                _delete_old_avatar_file(old_avatar)
                cursor.execute("UPDATE users SET avatar_url = '/assets/avatars/default.png' WHERE id = %s", (user_id,))
                conn.commit()
                return jsonify({"status": "success", "avatarUrl": ""}), 200

            match = re.match(r'^data:image/(jpeg|jpg|png|webp);base64,(.+)$', avatar_data, re.IGNORECASE | re.DOTALL)
            if not match:
                return jsonify({"status": "error", "message": "Invalid image format"}), 400

            ext = match.group(1).lower()
            if ext == 'jpeg':
                ext = 'jpg'
            raw_bytes = base64.b64decode(match.group(2))
            if len(raw_bytes) > 2 * 1024 * 1024:
                return jsonify({"status": "error", "message": "Image too large (max 2MB)"}), 400

            os.makedirs(AVATAR_UPLOAD_DIR, exist_ok=True)
            _delete_old_avatar_file(old_avatar)

            filename = f"avatar_{user_id}_{int(time.time())}.{ext}"
            file_path = os.path.join(AVATAR_UPLOAD_DIR, filename)
            with open(file_path, 'wb') as f:
                f.write(raw_bytes)

            new_url = f"/uploads/avatars/{filename}"
            cursor.execute("UPDATE users SET avatar_url = %s WHERE id = %s", (new_url, user_id))
            conn.commit()

            return jsonify({"status": "success", "avatarUrl": new_url}), 200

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


# ==================== ۲. تغییر رمز عبور ====================

@profile_bp.route('/change_password', methods=['POST'])
def change_password():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    data = request.get_json() or {}
    current_pass = data.get('currentPassword', '').strip()
    new_pass = data.get('newPassword', '').strip()

    if not current_pass or not new_pass:
        return jsonify({"status": "error", "message": "All password fields are required"}), 400

    if len(new_pass) < 8:
        return jsonify({"status": "error", "message": "New password must be at least 8 characters"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT password_hash, status FROM users WHERE id = %s", (user_id,))
            user = cursor.fetchone()

            if not user or user.get('status') != 'active':
                return jsonify({"status": "error", "message": "Account inactive or not found"}), 403

            if not check_password_hash(user['password_hash'], current_pass):
                return jsonify({"status": "error", "message": "Current password is incorrect"}), 400

            new_hash = generate_password_hash(new_pass, method='scrypt')
            cursor.execute("UPDATE users SET password_hash = %s WHERE id = %s", (new_hash, user_id))
            conn.commit()

            return jsonify({
                "status": "success",
                "message": "Password updated successfully"
            }), 200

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


# ==================== ۳. ارسال مدارک احراز هویت (KYC) با تایید خودکار ۱ ساعته ====================

@profile_bp.route('/submit_kyc', methods=['POST'])
def submit_kyc():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    data = request.get_json() or {}
    full_name = data.get('fullName', '').strip()
    birth_date = data.get('birthDate', '').strip()
    doc_type = data.get('docType', 'passport').strip().lower()
    doc_number = data.get('docNumber', '').strip().upper()
    front_image = data.get('frontImage', '')
    back_image = data.get('backImage', '')

    if not full_name or not birth_date or not doc_number:
        return jsonify({"status": "error", "message": "All identity fields are mandatory"}), 400

    try:
        datetime.strptime(birth_date, '%Y-%m-%d')
    except ValueError:
        return jsonify({"status": "error", "message": "Invalid birth date format"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT status, kyc_status FROM users WHERE id = %s FOR UPDATE", (user_id,))
            u = cursor.fetchone()
            if not u or u.get('status') != 'active':
                conn.rollback()
                return jsonify({"status": "error", "message": "Account inactive"}), 403

            if u.get('kyc_status') == 'verified':
                conn.rollback()
                return jsonify({"status": "error", "message": "Your account is already KYC verified"}), 400

            cursor.execute("""
                SELECT user_id FROM kyc_verifications
                WHERE doc_type = %s AND doc_number = %s AND user_id != %s
            """, (doc_type, doc_number, user_id))
            if cursor.fetchone():
                conn.rollback()
                return jsonify({
                    "status": "error",
                    "message": "This identity document is already registered with another account"
                }), 400

            cursor.execute("""
                INSERT INTO kyc_verifications (user_id, doc_type, doc_number, full_name, birth_date, front_image, back_image, status, submitted_at, reviewed_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, 'pending', NOW(), NULL)
                ON DUPLICATE KEY UPDATE
                    doc_type = VALUES(doc_type),
                    doc_number = VALUES(doc_number),
                    full_name = VALUES(full_name),
                    birth_date = VALUES(birth_date),
                    front_image = VALUES(front_image),
                    back_image = VALUES(back_image),
                    status = 'pending',
                    submitted_at = NOW(),
                    reviewed_at = NULL
            """, (user_id, doc_type, doc_number, full_name, birth_date, front_image, back_image))

            cursor.execute("UPDATE users SET kyc_status = 'pending' WHERE id = %s", (user_id,))
            conn.commit()

            return jsonify({
                "status": "success",
                "message": "Documents submitted successfully. Verification in progress."
            }), 200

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


# ==================== ۴. ثبت تیکت جدید پشتیبانی ====================

@profile_bp.route('/submit_ticket', methods=['POST'])
def submit_ticket():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    data = request.get_json() or {}
    subject = data.get('subject', '').strip()
    department = data.get('department', 'Financial').strip()
    message = data.get('message', '').strip()

    if not subject or not message:
        return jsonify({"status": "error", "message": "Subject and detailed message are required"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("SELECT status FROM users WHERE id = %s", (user_id,))
            u = cursor.fetchone()
            if not u or u.get('status') != 'active':
                return jsonify({"status": "error", "message": "Account inactive"}), 403

            ticket_code = f"#TK-{random.randint(1000, 9999)}"

            cursor.execute("""
                INSERT INTO support_tickets (user_id, ticket_code, ticket_number, subject, department, category, status, created_at, updated_at)
                VALUES (%s, %s, %s, %s, %s, %s, 'pending', NOW(), NOW())
            """, (user_id, ticket_code, ticket_code, subject, department, department[:50]))
            ticket_id = cursor.lastrowid

            cursor.execute("""
                INSERT INTO ticket_replies (ticket_id, user_id, sender_id, sender_role, is_admin, message, created_at)
                VALUES (%s, %s, %s, 'user', 0, %s, NOW())
            """, (ticket_id, user_id, user_id, message))

            cursor.execute("SELECT NOW() AS db_now")
            db_now = cursor.fetchone()['db_now']

            conn.commit()

            return jsonify({
                "status": "success",
                "message": "Ticket created successfully",
                "ticket": {
                    "id": ticket_code,
                    "subject": subject,
                    "department": department,
                    "status": "pending",
                    "date": db_now.strftime('%Y-%m-%d'),
                    "updatedAt": db_now.strftime('%Y-%m-%d %H:%M:%S')
                }
            }), 201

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


# ==================== ۵. دریافت پیام‌های تیکت و گفت‌وگو (با پاک‌سازی خودکار ۵ روزه) ====================

@profile_bp.route('/ticket_messages', methods=['POST'])
def get_ticket_messages():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    data = request.get_json() or {}
    ticket_code = data.get('ticketCode', '').strip()

    if not ticket_code:
        return jsonify({"status": "error", "message": "Ticket Code required"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("DELETE FROM ticket_replies WHERE created_at < DATE_SUB(NOW(), INTERVAL 5 DAY)")

            cursor.execute("""
                SELECT id, ticket_code, ticket_number, subject, department, category, status, created_at
                FROM support_tickets
                WHERE (ticket_code = %s OR ticket_number = %s) AND user_id = %s
                LIMIT 1
            """, (ticket_code, ticket_code, user_id))
            ticket = cursor.fetchone()

            if not ticket:
                conn.commit()
                return jsonify({"status": "error", "message": "Ticket not found"}), 404

            cursor.execute("""
                SELECT id, ticket_id, sender_id, user_id, sender_role, is_admin, message, created_at
                FROM ticket_replies
                WHERE ticket_id = %s
                ORDER BY created_at ASC
            """, (ticket['id'],))
            raw_replies = cursor.fetchall() or []

            conn.commit()

            messages = []
            for r in raw_replies:
                r_date = r.get('created_at')
                if isinstance(r_date, (datetime, date)):
                    date_str = r_date.strftime('%Y-%m-%d %H:%M')
                else:
                    date_str = str(r_date or '')[:16]

                is_adm = (r.get('sender_role') == 'admin' or r.get('is_admin') == 1)

                messages.append({
                    "id": r['id'],
                    "message": r['message'],
                    "sender_role": 'admin' if is_adm else 'user',
                    "is_admin": 1 if is_adm else 0,
                    "date": date_str
                })

            return jsonify({
                "status": "success",
                "ticket": {
                    "id": ticket['ticket_code'] or ticket['ticket_number'],
                    "subject": ticket['subject'],
                    "department": ticket['department'] or ticket['category'],
                    "status": ticket['status']
                },
                "messages": messages
            }), 200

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


# ==================== ۶. ارسال پاسخ مجدد توسط کاربر ذیل همان تیکت ====================

@profile_bp.route('/reply_ticket', methods=['POST'])
def reply_ticket():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated", "message": "Please log in first"}), 401

    data = request.get_json() or {}
    ticket_code = data.get('ticketCode', '').strip()
    message = data.get('message', '').strip()

    if not ticket_code or not message:
        return jsonify({"status": "error", "message": "All fields are required"}), 400

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("DELETE FROM ticket_replies WHERE created_at < DATE_SUB(NOW(), INTERVAL 5 DAY)")

            cursor.execute("""
                SELECT id, status
                FROM support_tickets
                WHERE (ticket_code = %s OR ticket_number = %s) AND user_id = %s
                LIMIT 1
            """, (ticket_code, ticket_code, user_id))
            ticket = cursor.fetchone()

            if not ticket:
                conn.commit()
                return jsonify({"status": "error", "message": "Ticket not found"}), 404

            ticket_id = ticket['id']

            cursor.execute("""
                INSERT INTO ticket_replies (ticket_id, user_id, sender_id, sender_role, is_admin, message, created_at)
                VALUES (%s, %s, %s, 'user', 0, %s, NOW())
            """, (ticket_id, user_id, user_id, message))

            cursor.execute("""
                UPDATE support_tickets
                SET status = 'pending', updated_at = NOW()
                WHERE id = %s
            """, (ticket_id,))
            conn.commit()

            return jsonify({
                "status": "success",
                "message": "Reply sent successfully"
            }), 200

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


# ==================== ۷. خروج از سایر نشست‌های فعال ====================

@profile_bp.route('/terminate_sessions', methods=['POST'])
def terminate_sessions():
    user_id = _get_authenticated_user_id()
    if not user_id:
        return jsonify({"status": "unauthenticated"}), 401

    conn = None
    try:
        conn = get_db()
        with conn.cursor() as cursor:
            cursor.execute("DELETE FROM user_sessions WHERE user_id = %s", (user_id,))
            conn.commit()

        return jsonify({
            "status": "success",
            "message": "All other sessions have been terminated successfully"
        }), 200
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