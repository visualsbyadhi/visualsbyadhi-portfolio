"""Windows DPAPI helper for encrypting sensitive admin fields at rest.

Uses only the standard library via ctypes. On non-Windows systems it falls
back to base64 with a clear marker so the data is obviously not protected.
"""

import base64
import ctypes
from ctypes import wintypes

try:
    _crypt32 = ctypes.WinDLL("crypt32", use_last_error=True)
    _kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
except (AttributeError, OSError):  # pragma: no cover - non-Windows
    _crypt32 = None
    _kernel32 = None


class DATA_BLOB(ctypes.Structure):
    _fields_ = [
        ("cbData", wintypes.DWORD),
        ("pbData", ctypes.POINTER(ctypes.c_char)),
    ]


def available():
    return _crypt32 is not None


def encrypt(text):
    """Return a prefixed, stored form of *text*."""
    value = "" if text is None else str(text)
    if not value:
        return ""
    if not _crypt32:
        return "plain:" + base64.b64encode(value.encode("utf-8")).decode("ascii")
    raw = value.encode("utf-8")
    buffer = ctypes.create_string_buffer(raw)
    blob_in = DATA_BLOB(len(raw), ctypes.cast(buffer, ctypes.POINTER(ctypes.c_char)))
    blob_out = DATA_BLOB()
    ok = _crypt32.CryptProtectData(
        ctypes.byref(blob_in), None, None, None, None, 0, ctypes.byref(blob_out)
    )
    if not ok:
        raise ctypes.WinError(ctypes.get_last_error())
    protected = ctypes.string_at(blob_out.pbData, blob_out.cbData)
    _kernel32.LocalFree(blob_out.pbData)
    return "dpapi:" + base64.b64encode(protected).decode("ascii")


def decrypt(stored):
    """Reverse :func:`encrypt`. Never exposes data to the client API."""
    if not stored:
        return ""
    if stored.startswith("plain:"):
        return base64.b64decode(stored[6:]).decode("utf-8", "replace")
    if not stored.startswith("dpapi:"):
        return stored  # legacy plain value
    if not _crypt32:
        return "[encrypted — Windows DPAPI unavailable on this machine]"
    raw = base64.b64decode(stored[6:])
    buffer = ctypes.create_string_buffer(raw)
    blob_in = DATA_BLOB(len(raw), ctypes.cast(buffer, ctypes.POINTER(ctypes.c_char)))
    blob_out = DATA_BLOB()
    ok = _crypt32.CryptUnprotectData(
        ctypes.byref(blob_in), None, None, None, None, 0, ctypes.byref(blob_out)
    )
    if not ok:
        return "[could not decrypt on this Windows account]"
    clear = ctypes.string_at(blob_out.pbData, blob_out.cbData)
    _kernel32.LocalFree(blob_out.pbData)
    return clear.decode("utf-8", "replace")
