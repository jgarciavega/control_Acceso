#!/usr/bin/env python3
import http.server
import socketserver
import os
import sys
import socket

# Cambiar al directorio dist
os.chdir('dist')

PORT = 9000

# Obtener IP automáticamente
def get_ip():
    try:
        # Crear un socket temporal para obtener la IP local
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except:
        return "localhost"

Handler = http.server.SimpleHTTPServer if sys.version_info[0] < 3 else http.server.SimpleHTTPRequestHandler

class MyHTTPRequestHandler(Handler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', '*')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

local_ip = get_ip()

with socketserver.TCPServer(("", PORT), MyHTTPRequestHandler) as httpd:
    print(f"🚢 Control de Acceso - Puerto")
    print(f"📱 Servidor corriendo en:")
    print(f"  💻 Local:   http://localhost:{PORT}/")
    print(f"  📱 Network: http://{local_ip}:{PORT}/")
    print(f"")
    print(f"📋 Para acceder desde tu móvil:")
    print(f"   1. Conecta tu móvil a la misma WiFi")
    print(f"   2. Abre el navegador en tu móvil")
    print(f"   3. Ve a: http://{local_ip}:{PORT}/")
    print(f"")
    print(f"🔴 Presiona Ctrl+C para detener")
    print("-" * 50)
    httpd.serve_forever()
