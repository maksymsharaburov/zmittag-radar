#!/usr/bin/env python3
"""Lokaler Server für Zmittag-Radar.

Liefert nur diesen Ordner aus, nur auf diesem Computer (127.0.0.1),
und verbietet dem Browser das Zwischenspeichern. So ist nach jedem
Neuladen sofort die aktuelle Version sichtbar.

Start:  python3 server.py            (Port 8000)
        python3 server.py --port 5500
"""
import argparse
import functools
import http.server
from pathlib import Path

ROOT = Path(__file__).resolve().parent
HOST = "127.0.0.1"
DEFAULT_PORT = 8000


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    """Statischer Datei-Server, der jede Antwort als nicht cachebar markiert."""

    def end_headers(self) -> None:
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


def parse_port() -> int:
    parser = argparse.ArgumentParser(description="Zmittag-Radar lokal starten")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT, help="Port (Standard: 8000)")
    port = parser.parse_args().port
    if not 1024 <= port <= 65535:
        parser.error("Port muss zwischen 1024 und 65535 liegen.")
    return port


def main() -> None:
    port = parse_port()
    handler = functools.partial(NoCacheHandler, directory=str(ROOT))
    try:
        server = http.server.ThreadingHTTPServer((HOST, port), handler)
    except OSError as err:
        raise SystemExit(f"Port {port} ist schon belegt ({err.strerror}). Anderen Port mit --port wählen.")
    with server:
        print(f"Zmittag-Radar läuft auf http://localhost:{port}  (Beenden mit Ctrl+C)", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nServer beendet.")


if __name__ == "__main__":
    main()
