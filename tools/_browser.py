import os, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = (ROOT / 'test' / 'index.html').as_uri()
def launch_args():
    """Software WebGL so it runs headless anywhere. Set CHROME_PATH to use an installed Chrome instead of Playwright's Chromium."""
    kw = {'args': ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}
    if os.environ.get('CHROME_PATH'): kw['executable_path'] = os.environ['CHROME_PATH']
    return kw
