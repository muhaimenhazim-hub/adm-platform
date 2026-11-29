# -*- coding: utf-8 -*-
"""
ADM Platform - Real-Time Free HD Wallet Deposit Watcher
Monitors BOTH Tron (TRC20 USDT) and BNB Smart Chain (BEP20 USDT) 24/7.
Uses 100% free public JSON-RPC nodes (zero API key needed, zero HTTP 429).
Includes:
  - Atomic deposit crediting + First-Deposit Referral Bonus (8% / 2% / 1%)
  - Zero missed blocks during downtime (sequential catch-up without skipping)
  - Background 1-hour auto-KYC evaluation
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

TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"

TRON_USDT_EVM_HEX = "0xa614f803b6fd780986a42c78ec9c7f77e6ded13c"
TRON_RPCS = [
    "https://tron-rpc.publicnode.com/jsonrpc",
]
TRON_CONFIRMATIONS = 19

BSC_USDT_CONTRACT = "0x55d398326f99059fF775485246999027B3197955"
BSC_RPCS = [
    "https://bsc-dataseed.binance.org/",
    "https://bsc-dataseed1.defibit.io/",
    "https://bsc-dataseed1.ninicoin.io/",
    "https://bsc-rpc.publicnode.com",
]
BSC_CONFIRMATIONS = 12

MIN_DEPOSIT_USDT = Decimal("1.0")
POLL_INTERVAL_SECONDS = 8
MAX_BLOCKS_PER_CYCLE = 1000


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
    conn.commit()
    return trc20_map, bep20_map


def credit_user_deposit(conn, user_id: int, network: str, to_address: str, from_address: str, tx_hash: str, block_number: int, amount: Decimal) -> str:
    tx_hash_clean = tx_hash.strip()
    if network == "BEP20":
        tx_hash_clean = tx_hash_clean.lower()
    elif network == "TRC20" and tx_hash_clean.startswith("0x"):
        tx_hash_clean = tx_hash_clean[2:]

    conn.autocommit(False)
    try:
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT id FROM blockchain_deposits WHERE network = %s AND tx_hash = %s",
                (network, tx_hash_clean),
            )
            if cursor.fetchone():
                conn.rollback()
                return "duplicate"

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
                return "ignored"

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

            try:
                from team import try_distribute_first_deposit_bonus
                try_distribute_first_deposit_bonus(cursor, conn, user_id, credit_amt, auto_commit=False)
            except Exception as bonus_exc:
                log.warning(f"[{network}] Direct bonus check notice for user_id={user_id}: {bonus_exc}")

        conn.commit()
        log.info(f"[{network}] CREDITED {credit_amt} USDT to user_id={user_id} (tx={tx_hash_clean})")
        return "credited"
    except Exception as exc:
        try:
            conn.rollback()
        except Exception:
            pass
        log.error(f"[{network}] Failed crediting tx={tx_hash_clean}: {exc}")
        return "error"


def rpc_call(rpc_urls: list, method: str, params: list):
    payload = {"jsonrpc": "2.0", "id": 1, "method": method, "params": params}
    for url in rpc_urls:
        try:
            r = requests.post(url, json=payload, timeout=12)
            if r.status_code == 200:
                data = r.json()
                if "result" in data and data["result"] is not None:
                    return data["result"]
        except Exception:
            continue
    return None


def scan_evm_usdt(conn, network: str, rpc_urls: list, contract_addr: str, decimals: int, confirmations: int, chunk_size: int, addr_map: dict):
    if not addr_map:
        return

    latest_hex = rpc_call(rpc_urls, "eth_blockNumber", [])
    if not latest_hex:
        log.warning(f"[{network}] Unable to fetch latest block from RPCs")
        return

    latest_block = int(latest_hex, 16)
    safe_block = max(0, latest_block - confirmations)

    with conn.cursor() as cursor:
        cursor.execute("SELECT last_block FROM blockchain_sync_state WHERE network = %s", (network,))
        row = cursor.fetchone()
        if not row or not row.get("last_block"):
            start_block = max(0, safe_block - 20)
            cursor.execute(
                "INSERT INTO blockchain_sync_state (network, last_block) VALUES (%s, %s) ON DUPLICATE KEY UPDATE last_block = VALUES(last_block)",
                (network, start_block),
            )
            conn.commit()
            return
        last_block = int(row["last_block"])
    conn.commit()

    if safe_block <= last_block:
        return

    scan_from = last_block + 1
    cycle_end = min(safe_block, scan_from + MAX_BLOCKS_PER_CYCLE - 1)

    chunk_start = scan_from
    while chunk_start <= cycle_end:
        chunk_end = min(chunk_start + chunk_size - 1, cycle_end)
        logs = rpc_call(
            rpc_urls,
            "eth_getLogs",
            [{
                "fromBlock": hex(chunk_start),
                "toBlock": hex(chunk_end),
                "address": contract_addr,
                "topics": [TRANSFER_TOPIC],
            }],
        )
        if logs is None:
            log.warning(f"[{network}] RPC failed for blocks {chunk_start}-{chunk_end}")
            break

        chunk_failed = False
        for item in logs:
            topics = item.get("topics") or []
            if len(topics) < 3:
                continue
            to_hex = ("0x" + topics[2][-40:]).lower()
            if to_hex in addr_map:
                user_id, to_addr = addr_map[to_hex]
                from_raw = "0x" + topics[1][-40:].lower()
                from_addr = evm_hex_to_tron_b58(from_raw) if network == "TRC20" else from_raw
                raw_val = int(item.get("data", "0x0"), 16)
                amount = (Decimal(raw_val) / Decimal(10 ** decimals)).quantize(Decimal("0.000001"))
                tx_hash = item.get("transactionHash", "")
                block_num = int(item.get("blockNumber", "0x0"), 16)
                if tx_hash:
                    res_status = credit_user_deposit(conn, user_id, network, to_addr, from_addr, tx_hash, block_num, amount)
                    if res_status == "error":
                        chunk_failed = True
                        break

        if chunk_failed:
            log.warning(f"[{network}] Halted advancing sync state at block {chunk_start - 1} due to DB error")
            break

        with conn.cursor() as cursor:
            cursor.execute(
                "UPDATE blockchain_sync_state SET last_block = %s WHERE network = %s",
                (chunk_end, network),
            )
        conn.commit()

        chunk_start = chunk_end + 1


def run_forever():
    log.info("ADM HD Wallet Auto-Deposit Watcher started (TRC20 + BEP20 via Free Public RPC).")
    while True:
        conn = None
        try:
            conn = get_db()
            trc20_map, bep20_map = load_user_address_maps(conn)
            scan_evm_usdt(conn, "BEP20", BSC_RPCS, BSC_USDT_CONTRACT, 18, BSC_CONFIRMATIONS, 40, bep20_map)
            scan_evm_usdt(conn, "TRC20", TRON_RPCS, TRON_USDT_EVM_HEX, 6, TRON_CONFIRMATIONS, 15, trc20_map)

            try:
                from profile import evaluate_expired_kyc_batch
                evaluate_expired_kyc_batch(conn)
            except Exception as kyc_exc:
                log.warning(f"Background KYC check notice: {kyc_exc}")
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