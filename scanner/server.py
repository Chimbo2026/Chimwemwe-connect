import json
import os
import socket
import struct
import subprocess
import time
from http.server import BaseHTTPRequestHandler, HTTPServer

MAX_BYTES = 15 * 1024 * 1024
SOCKET = "/tmp/clamd.sock"


def scan(data):
    with socket.socket(socket.AF_UNIX, socket.SOCK_STREAM) as connection:
        connection.settimeout(75)
        connection.connect(SOCKET)
        connection.sendall(b"zINSTREAM\0")
        for offset in range(0, len(data), 65536):
            chunk = data[offset:offset + 65536]
            connection.sendall(struct.pack("!I", len(chunk)) + chunk)
        connection.sendall(struct.pack("!I", 0))
        reply = b""
        while not reply.endswith(b"\0"):
            part = connection.recv(4096)
            if not part:
                raise RuntimeError("Incomplete scanner response")
            reply += part
        if reply == b"stream: OK\0":
            return "clean"
        if reply.endswith(b" FOUND\0"):
            return "infected"
        raise RuntimeError("Scanner error")


class Handler(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path != "/scan":
            self.send_error(404)
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if not 0 < length <= MAX_BYTES:
                self.send_error(413)
                return
            data = self.rfile.read(length)
            if len(data) != length:
                raise RuntimeError("Incomplete request")
            result = json.dumps({"status": scan(data)}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(result)
        except Exception:
            self.send_error(503)

    def log_message(self, *_):
        pass


daemon = subprocess.Popen(["clamd", "--config-file=/etc/chimwemwe-clamd.conf"])
for _ in range(180):
    if daemon.poll() is not None:
        raise RuntimeError("ClamAV exited")
    if os.path.exists(SOCKET):
        break
    time.sleep(1)
else:
    raise RuntimeError("ClamAV startup timed out")
subprocess.Popen(["freshclam", "--daemon", "--foreground=true"])
HTTPServer(("0.0.0.0", int(os.environ.get("PORT", "8080"))), Handler).serve_forever()
