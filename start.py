"""Uruchamia lokalny Wykrojnik oraz wykrywa Blender na tym komputerze."""
from pathlib import Path
import importlib.util
import os
import runpy
import shlex
import shutil
import sys
import threading
import time
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get('WK_PORT', '8765'))
URL = f'http://127.0.0.1:{PORT}/'

def find_blender():
    paths = [shutil.which('blender'), '/Applications/Blender.app/Contents/MacOS/Blender']
    if sys.platform == 'win32':
        folder = Path(os.environ.get('ProgramFiles', 'C:/Program Files')) / 'Blender Foundation'
        paths.extend(sorted(folder.glob('Blender*/blender.exe'), reverse=True))
    return next((str(p) for p in paths if p and Path(p).is_file()), None)

def open_ready():
    for _ in range(100):
        try:
            with urllib.request.urlopen(URL, timeout=.3) as response:
                if 'Wykrojnik' in response.read(4096).decode('utf-8'):
                    if not os.environ.get('WK_NO_BROWSER'):
                        webbrowser.open(URL)
                    return
        except OSError:
            pass
        time.sleep(.15)

if __name__ == '__main__':
    os.chdir(ROOT)
    os.environ.update(WK_STATIC=str(ROOT), WK_PORT=str(PORT), WK_HOST='127.0.0.1')
    if not os.environ.get('WK_BLENDER'):
        binary = find_blender()
        if binary:
            os.environ['WK_BLENDER'] = shlex.join([binary,'-b','-t','4','-P',str(ROOT/'server/wykrojnik_render.py')])
        elif importlib.util.find_spec('bpy') is None:
            os.environ['WK_NO_RENDER']='1'
    print(f'Wykrojnik · {URL}\nZostaw to okno otwarte podczas pracy.',flush=True)
    threading.Thread(target=open_ready,daemon=True).start()
    try:
        runpy.run_path(str(ROOT/'server/serwer.py'), run_name='__main__')
    except KeyboardInterrupt:
        pass
    except OSError as err:
        print(f'Nie udało się uruchomić serwera na porcie {PORT}: {err}', file=sys.stderr)
        sys.exit(1)
