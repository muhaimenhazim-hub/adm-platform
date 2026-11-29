# -*- coding: utf-8 -*-
"""
==============================================================================
ADM Investment Platform - Central Configuration Hub
File: config.py
Database: MySQL 8 (Local VPS / Configurable via Environment Variables)
==============================================================================
"""

import os
import ssl
import pymysql
import pymysql.cursors

# ==================== ۱. تنظیمات دامنه‌ها و هاست (CORS) ====================
CORS_ORIGINS = [
    "http://localhost:5000",
    "http://127.0.0.1:5000",
    "http://localhost",
    "http://127.0.0.1",
    "https://adm-platform-eta.vercel.app",
    "https://aadmf.casa",
    "https://www.aadmf.casa"
]

ENV_DOMAIN = os.getenv('APP_DOMAIN')
if ENV_DOMAIN and ENV_DOMAIN not in CORS_ORIGINS:
    CORS_ORIGINS.append(ENV_DOMAIN)

# ==================== ۲. کلید امنیتی و تنظیمات سشن ====================
SECRET_KEY = os.getenv('SECRET_KEY', 'ADM_BINANCE_PRO_SECRET_KEY_#2026!@$')

SESSION_CONFIG = {
    'PERMANENT_SESSION_LIFETIME_DAYS': 30,
    'SESSION_COOKIE_NAME': 'adm_session',
    'SESSION_COOKIE_HTTPONLY': True,
    'SESSION_COOKIE_SAMESITE': 'Lax',
    'SESSION_COOKIE_SECURE': os.getenv('SESSION_COOKIE_SECURE', 'False').lower() in ('true', '1', 't')
}

# ==================== ۳. تنظیمات اجرای سرور ====================
SERVER_HOST = os.getenv('SERVER_HOST', '0.0.0.0')
SERVER_PORT = int(os.getenv('SERVER_PORT', 5000))
DEBUG_MODE = os.getenv('FLASK_DEBUG', 'False').lower() in ('true', '1', 't')

# ==================== ۴. تنظیمات اتصال به دیتابیس MySQL ====================
DB_CONFIG = {
    'host': os.getenv('DB_HOST', '127.0.0.1'),
    'port': int(os.getenv('DB_PORT', 3306)),
    'user': os.getenv('DB_USER', 'adm_db_sincedogup'),
    'password': os.getenv('DB_PASSWORD', 'f595fffbd94bb8cae82dba5424d3fcc0e02e5f45'),
    'database': os.getenv('DB_NAME', 'adm_db_sincedogup'),
    'charset': 'utf8mb4'
}

def get_db():
    """
    تابع مرکزی اتصال پایدار به دیتابیس جهت استفاده در تمام ماژول‌ها.
    حالت autocommit=False فعال است تا قفل‌های FOR UPDATE و تراکنش‌های اتمی
    (Commit / Rollback) به صورت واقعی و ایمن عمل کنند.
    """
    conn_params = DB_CONFIG.copy()
    conn_params['cursorclass'] = pymysql.cursors.DictCursor
    conn_params['autocommit'] = False
    conn_params['connect_timeout'] = 20

    try:
        return pymysql.connect(**conn_params)
    except Exception:
        try:
            ssl_ctx = ssl.create_default_context()
            ssl_ctx.check_hostname = False
            ssl_ctx.verify_mode = ssl.CERT_NONE
            conn_params['ssl'] = ssl_ctx
            return pymysql.connect(**conn_params)
        except Exception as e:
            raise e