"""Serve the site locally using an API origin without editing its published config."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
import json
from pathlib import Path
from urllib.parse import urlsplit


class LiveHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        if urlsplit(self.path).path != "/config.js":
            return super().send_head()
        config = f"window.VEHICLEDB_API_ORIGIN = {json.dumps(self.server.api_origin)};\n".encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/javascript; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(config)))
        self.end_headers()
        return BytesIO(config)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--api-origin", default="http://localhost:8000")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("localhost", 8080), partial(LiveHandler, directory=str(root))) as server:
        server.api_origin = args.api_origin
        print(f"VehicleDB at http://localhost:8080 using {args.api_origin}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
