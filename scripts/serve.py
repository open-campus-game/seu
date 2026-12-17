"""Local game server with negotiated gzip for geometry, code and styles."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import lru_cache
from io import BytesIO
import gzip,os

ROOT = Path(__file__).resolve().parents[1]

@lru_cache(maxsize=32)
def compressed(path,mtime,size):
    return gzip.compress(path.read_bytes(),compresslevel=3,mtime=0)

class Preview(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        if path.startswith('/play/'):
            path = path[len('/play'):]
        return super().translate_path(path)

    def send_head(self):
        path=Path(self.translate_path(self.path))
        encodings=[s.strip() for s in self.headers.get('Accept-Encoding','').split(',')]
        if 'gzip' in encodings and path.suffix in ('.js','.css','.glb') and path.is_file():
            info=path.stat()
            body=compressed(path,info.st_mtime_ns,info.st_size)
            self.send_response(200)
            self.send_header('Content-Type',self.guess_type(str(path)))
            self.send_header('Content-Encoding','gzip')
            self.send_header('Content-Length',str(len(body)))
            self.end_headers()
            return BytesIO(body)
        return super().send_head()

    def end_headers(self):
        self.send_header('Vary','Accept-Encoding')
        self.send_header('Cache-Control','no-store')
        super().end_headers()

if __name__ == '__main__':
    def handler(*args, **kwargs):
        return Preview(*args,directory=str(ROOT),**kwargs)
    ThreadingHTTPServer(('127.0.0.1',int(os.getenv('PORT','8769'))),handler).serve_forever()
