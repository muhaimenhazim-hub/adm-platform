# -*- coding: utf-8 -*-
"""
ADM Platform - Real-Time Free HD Wallet Deposit Watcher
Monitors BOTH Tron (TRC20 USDT) and BNB Smart Chain (BEP20 USDT) 24/7.
Scans contract events in batches (100% free, supports hundreds+ daily txns).
"""

import logging
import random
import time
from decimal import Decimal
import base58
import requests
from config import get_db

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
log = logging.getLogger("adm-watcher")

TRON_USDT_CONTRACT = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"
TRONGRID_URL = f"https://api.trongrid.io/v1/contracts/{TRON_USDT_CONTRACT}/events"

BSC_USDT_CONTRACT = "0x55d398326f99059fF775485246999027B3197955"
TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"
BSC_RPCS = [
    "https://bsc-dataseed.binance.org/",
    "https://bsc-dataseed1.defibit.io/",
    "https://bsc-dataseed1.ninicoin.io/",
    "https://bsc-rpc.publicnode.com",
]
BSC_CONFIRMATIONS = 12
MIN_DEPOSIT_USDT = Decimal("1.0")
POLL_INTERVAL_SECONDS = 8


def tron_b58_to_evm_hex(t_addr: str) -> str:
    raw = base58.b58decode_check(t_addr)
    return "0x" + raw[1:].hex().lower()


def evm_hex_to_tron_b58(hex_addr: str) -> str:
    clean = hex_addr.lower().replace("0x", "")
    if len(clean) < 40:
        return hex_addr
    return base58.b58encode_check(b"\x41" + bytes.fromhex(clean[-40:])).decode("ascii")


def load_user_address_maps(conn):
    trc20_map = {}
    bep20_map = {}
    with conn.cursor() as cursor:
        cursor.execute("SELECT user_id, trc20_address, bep20_address FROM user_wallets")
        for row in cursor.fetchall() or []:
            uid = int(row["user_id"])
            t_addr = (row.get("trc20_address") or "").strip()
            b_addr = (row.get("bep20_address") or "").strip()
            if t_addr:
                try:
                    trc20_map[tron_b58_to_evm_hex(t_addr)] = (uid, t_addr)
                except Exception:
                    pass
            if b_addr:
                bep20_map[b_addr.lower()] = (uid, b_addr)
    return trc20_map, bep20_map


def credit_user_deposit(conn, user_id: int, network: str, to_address: str, from_address: str, tx_hash: str, block_number: int, amount: Decimal) -> bool:
    tx_hash_clean = tx_hash.strip()
    if network == "BEP20":
        tx_hash_clean = tx_hash_clean.lower()

    conn.autocommit(False)
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM blockchain_deposits WHERE network = %s AND tx_hash = %s",
                (network, tx_hash_clean),
            )
            if cursor.fetchone():
                conn.rollback()
                return False

            if amount < MIN_DEPOSIT_USDT:
                cursor.execute(
                    """
                    INSERT INTO blockchain_deposits
                    (user_id, network, to_address, from_address, tx_hash, block_number, amount, status)
                    VALUES (%s, %s, %s, %s, %s, %s, %s, 'ignored')
                    """,
                    (user_id, network, to_address, from_address, tx_hash_clean, block_number, str(amount)),
                )
                conn.commit()
                log.info(f"[{network}] Ignored dust deposit {amount} USDT for user {user_id} (tx={tx_hash_clean})")
                return False

            credit_amt = amount.quantize(Decimal("0.0001"))

            cursor.execute(
                """
                INSERT INTO blockchain_deposits
                (user_id, network, to_address, from_address, tx_hash, block_number, amount, status)
                VALUES (%s, %s, %s, %s, %s, %s, %s, 'credited')
                """,
                (user_id, network, to_address, from_address, tx_hash_clean, block_number, str(amount)),
            )

            cursor.execute(
                """
                INSERT INTO user_balances
                (user_id, active_capital, locked_principal, unlocked_principal, withdrawable_profit, total_lifetime_profit)
                VALUES (%s, %s, %s, 0.0000, 0.0000, 0.0000)
                ON DUPLICATE KEY UPDATE
                  active_capital = active_capital + VALUES(active_capital),
                  locked_principal = locked_principal + VALUES(locked_principal)
                """,
                (user_id, str(credit_amt), str(credit_amt)),
            )

            cursor.execute(
                """
                INSERT INTO investment_lots (user_id, amount, source, start_date, unlock_date, status, created_at)
                VALUES (%s, %s, 'deposit', NOW(), DATE_ADD(NOW(), INTERVAL 90 DAY), 'locked', NOW())
                """,
                (user_id, str(credit_amt)),
            )

            tx_id = f"TX-DEP-{int(time.time())}-{random.randint(1000, 9999)}"
            cursor.execute(
                """
                INSERT INTO transactions
                (tx_id, user_id, type, amount, fee, bonus_amount, net_amount, network, dest_address, tx_hash, status, admin_note, created_at)
                VALUES (%s, %s, 'deposit', %s, 0.0000, 0.0000, %s, %s, %s, %s, 'completed', 'Auto HD Wallet Deposit', NOW())
                """,
                (tx_id, user_id, str(credit_amt), str(credit_amt), network, to_address, tx_hash_clean),
            )

        conn.commit()
        log.info(f"[{network}] CREDITED {credit_amt} USDT to user_id={user_id} (tx={tx_hash_clean})")
        return True
    except Exception as exc:
        conn.rollback()
        log.error(f"[{network}] Failed crediting tx={tx_hash_clean}: {exc}")
        return False


def bsc_rpc_call(method: str, params: list):
    payload = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    for url in BSC_RPCS:
        try:
            r = requests.post(url, json=payload, timeout=10)
            if r.status_code == 200:
                data = r.json()
                if "result" in data and data["result"] is not None:
                    return data["result"]
        except Exception:
            continue
    return None


def scan_bep20(conn, bep20_map):
    if not bep20_map:
        return

    latest_hex = bsc_rpc_call("eth_blockNumber", [])
    if not latest_hex:
        log.warning("[BEP20] Unable to fetch latest block from BSC RPCs")
        return

    latest_block = int(latest_hex, 16)
    safe_block = max(0, latest_block - BSC_CONFIRMATIONS)

    with conn.cursor() as cursor:
        cursor.execute("SELECT last_block FROM blockchain_sync_state WHERE network = 'BEP20'")
        row = cursor.fetchone()
        if not row or not row.get("last_block"):
            start_block = max(0, safe_block - 20)
            cursor.execute(
                "INSERT INTO blockchain_sync_state (network, last_block) VALUES ('BEP20', %s) ON DUPLICATE KEY UPDATE last_block = VALUES(last_block)",
                (start_block,),
            )
            conn.commit()
            return
        last_block = int(row["last_block"])

    if safe_block <= last_block:
        return

    scan_from = last_block + 1
    if safe_block - scan_from > 400:
        scan_from = safe_block - 400

    chunk_start = scan_from
    while chunk_start <= safe_block:
        chunk_end = min(chunk_start + 39, safe_block)
        logs = bsc_rpc_call(
            "eth_getLogs",
            [{
                "fromBlock": hex(chunk_start),
                "toBlock": hex(chunk_end),
                "address": BSC_USDT_CONTRACT,
                "topics": [TRANSFER_TOPIC],
            }],
        )
        if logs is None:
            log.warning(f"[BEP20] RPC failed for blocks {chunk_start}-{chunk_end}")
            break

        for item in logs:
            topics = item.get("topics") or []
            if len(topics) < 3:
                continue
            to_hex = ("0x" + topics[2][-40:]).lower()
            if to_hex in bep20_map:
                user_id, to_addr = bep20_map[to_hex]
                from_hex = ("0x" + topics[1][-40:]).lower()
                raw_val = int(item.get("data", "0x0"), 16)
                amount = Decimal(raw_val) / Decimal(10 ** 18)
                tx_hash = item.get("transactionHash", "")
                block_num = int(item.get("blockNumber", "0x0"), 16)
                if tx_hash:
                    credit_user_deposit(conn, user_id, "BEP20", to_addr, from_hex, tx_hash, block_num, amount)

        with conn.cursor() as cursor:
            cursor.execute(
                "UPDATE blockchain_sync_state SET last_block = %s WHERE network = 'BEP20'",
                (chunk_end,),
            )
            conn.commit()

        chunk_start = chunk_end + 1


def scan_trc20(conn, trc20_map):
    if not trc20_map:
        return

    with conn.cursor() as cursor:
        cursor.execute("SELECT last_timestamp_ms FROM blockchain_sync_state WHERE network = 'TRC20'")
        row = cursor.fetchone()
        if not row or not row.get("last_timestamp_ms"):
            init_ts = int(time.time() * 1000) - 60000
            cursor.execute(
                "INSERT INTO blockchain_sync_state (network, last_timestamp_ms) VALUES ('TRC20', %s) ON DUPLICATE KEY UPDATE last_timestamp_ms = VALUES(last_timestamp_ms)",
                (init_ts,),
            )
            conn.commit()
            return
        last_ts = int(row["last_timestamp_ms"])

    max_ts = last_ts
    fingerprint = None
    for _ in range(10):
        params = {
            "event_name": "Transfer",
            "only_confirmed": "true",
            "limit": 200,
            "order_by": "block_timestamp,asc",
            "min_block_timestamp": last_ts + 1,
        }
        if fingerprint:
            params["fingerprint"] = fingerprint

        try:
            r = requests.get(TRONGRID_URL, params=params, timeout=12)
            if r.status_code != 200:
                log.warning(f"[TRC20] TronGrid HTTP {r.status_code}")
                break
            body = r.json()
        except Exception as exc:
            log.warning(f"[TRC20] TronGrid error: {exc}")
            break

        events = body.get("data") or []
        if not events:
            break

        for ev in events:
            bts = int(ev.get("block_timestamp") or 0)
            if bts > max_ts:
                max_ts = bts

            res = ev.get("result") or {}
            to_raw = str(res.get("to") or res.get("1") or "").lower()
            if len(to_raw) < 40:
                continue
            to_hex = "0x" + to_raw[-40:]
            if to_hex in trc20_map:
                user_id, to_addr = trc20_map[to_hex]
                from_raw = str(res.get("from") or res.get("0") or "")
                from_b58 = evm_hex_to_tron_b58(from_raw) if len(from_raw) >= 40 else from_raw
                raw_val = int(res.get("value") or res.get("2") or 0)
                amount = (Decimal(raw_val) / Decimal(10 ** 6)).quantize(Decimal("0.000001"))
                tx_hash = ev.get("transaction_id", "")
                block_num = int(ev.get("block_number") or 0)
                if tx_hash:
                    credit_user_deposit(conn, user_id, "TRC20", to_addr, from_b58, tx_hash, block_num, amount)

        fingerprint = (body.get("meta") or {}).get("fingerprint")
        if not fingerprint:
            break

    if fingerprint and max_ts > last_ts:
        max_ts = max(last_ts, max_ts - 1)

    if max_ts > last_ts:
        with conn.cursor() as cursor:
            cursor.execute(
                "UPDATE blockchain_sync_state SET last_timestamp_ms = %s WHERE network = 'TRC20'",
                (max_ts,),
            )
            conn.commit()


def run_forever():
    log.info("ADM HD Wallet Auto-Deposit Watcher started (TRC20 + BEP20).")
    while True:
        conn = None
        try:
            conn = get_db()
            trc20_map, bep20_map = load_user_address_maps(conn)
            scan_bep20(conn, bep20_map)
            scan_trc20(conn, trc20_map)
        except Exception as exc:
            log.error(f"Watcher cycle error: {exc}")
        finally:
            if conn:
                try:
                    conn.close()
                except Exception:
                    pass
        time.sleep(POLL_INTERVAL_SECONDS)


if __name__ == "__main__":
    run_forever()
