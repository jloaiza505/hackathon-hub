"""Serve the personal dashboard on this computer and open it in a browser."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import webbrowser

ADDRESS = ("127.0.0.1", 8765)
URL = "http://127.0.0.1:8765/"

if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).parent)
    with ThreadingHTTPServer(ADDRESS, handler) as server:
        print(f"Arctic Express Hub: {URL}", flush=True)
        print("Keep this window and the browser tab open while using the hub.", flush=True)
        webbrowser.open(URL)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
