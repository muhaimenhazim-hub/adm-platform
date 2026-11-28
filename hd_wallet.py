# -*- coding: utf-8 -*-
"""
ADM Platform - HD Wallet Address Generator (Read-Only xPub)
Derives unique TRC20 (Tron) & BEP20 (BSC) deposit addresses from xPub.
"""

import base64
import hashlib
import hmac
import io
import struct
import base58
import ecdsa
from Crypto.Hash import keccak
import qrcode
import qrcode.image.svg

TRON_XPUB = "xpub6DHZbHdCWHkh3hvrfuSR5ZR6W3uPhNVLu6dA9fK49atzS7nW9sk1StcduoFuBxsPDaE5EfHnByfSaxNdRXstMcbagZRFVqv17F3boXqNaV6"
BSC_XPUB = "xpub6CftCLCZ8fTARKe3VcnhHcRPfLCYEi6gAS74afTp9xcD35zUrBGpf5DqFnG2EsqeMcGxDPRCh7muzSm9qD3LKXJ2EexpYm1PmZxxy1sg5SF"


def _ckd_pub(pub_compressed: bytes, chain_code: bytes, index: int):
    if index >= 0x80000000:
        raise ValueError("Hardened derivation is not supported from xPub")
    data = pub_compressed + struct.pack(">I", index)
    digest = hmac.new(chain_code, data, hashlib.sha512).digest()
    il = int.from_bytes(digest[:32], "big")
    if il >= ecdsa.SECP256k1.order:
        raise ValueError("Invalid child key")
    vk_parent = ecdsa.VerifyingKey.from_string(pub_compressed, curve=ecdsa.SECP256k1)
    child_point = (ecdsa.SECP256k1.generator * il) + vk_parent.pubkey.point
    vk_child = ecdsa.VerifyingKey.from_public_point(child_point, curve=ecdsa.SECP256k1)
    return vk_child, digest[32:]


def _derive_pubkey_uncompressed_64(xpub: str, index: int) -> bytes:
    raw = base58.b58decode_check(xpub)
    if len(raw) != 78:
        raise ValueError("Invalid xPub length")
    chain_code = raw[13:45]
    pub_compressed = raw[45:78]
    vk0, c0 = _ckd_pub(pub_compressed, chain_code, 0)
    vk_final, _ = _ckd_pub(vk0.to_string("compressed"), c0, int(index))
    return vk_final.to_string("uncompressed")[1:]


def _keccak256(data: bytes) -> bytes:
    k = keccak.new(digest_bits=256)
    k.update(data)
    return k.digest()


def _to_eip55_checksum(addr_hex: str) -> str:
    addr = addr_hex.lower().replace("0x", "")
    h = _keccak256(addr.encode("ascii")).hex()
    out = "0x"
    for i, ch in enumerate(addr):
        if ch in "0123456789":
            out += ch
        else:
            out += ch.upper() if int(h[i], 16) >= 8 else ch.lower()
    return out


def derive_tron_address(index: int) -> str:
    pub64 = _derive_pubkey_uncompressed_64(TRON_XPUB, index)
    addr20 = _keccak256(pub64)[-20:]
    return base58.b58encode_check(b"\x41" + addr20).decode("ascii")


def derive_bsc_address(index: int) -> str:
    pub64 = _derive_pubkey_uncompressed_64(BSC_XPUB, index)
    addr20 = _keccak256(pub64)[-20:]
    return _to_eip55_checksum(addr20.hex())


def get_or_create_user_wallet(cursor, conn, user_id: int) -> dict:
    cursor.execute(
        "SELECT user_id, derivation_index, trc20_address, bep20_address FROM user_wallets WHERE user_id = %s",
        (user_id,),
    )
    row = cursor.fetchone()
    if row:
        return row

    idx = int(user_id)
    trc20_addr = derive_tron_address(idx)
    bep20_addr = derive_bsc_address(idx)

    cursor.execute(
        """
        INSERT IGNORE INTO user_wallets (user_id, derivation_index, trc20_address, bep20_address)
        VALUES (%s, %s, %s, %s)
        """,
        (user_id, idx, trc20_addr, bep20_addr),
    )
    if conn:
        conn.commit()

    cursor.execute(
        "SELECT user_id, derivation_index, trc20_address, bep20_address FROM user_wallets WHERE user_id = %s",
        (user_id,),
    )
    return cursor.fetchone()


def generate_qr_svg_data_uri(text: str) -> str:
    img = qrcode.make(text, image_factory=qrcode.image.svg.SvgPathImage, box_size=8, border=2)
    buf = io.BytesIO()
    img.save(buf)
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/svg+xml;base64,{b64}"
