#!/usr/bin/env python3
"""Write integrity.json: size + SHA-256 of every code file players or the servers run.
Run before every commit that changes the site, the game files or a server:  python3 tools/mkintegrity.py
Player data is not in this repo, so it is never listed."""
import hashlib, json, os, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
www = json.load(open('www.json'))
paths = ['index.html', 'privacy.html', 'www.json', www['zip'], 'server.js', 'server-cf/src/index.js']
for base, _, names in os.walk('play'):
    paths += [os.path.join(base, n) for n in names]
files = {}
for p in sorted(set(paths)):
    if not os.path.isfile(p):
        sys.exit('missing ' + p)
    b = open(p, 'rb').read()
    files[p.replace(os.sep, '/')] = {'size': len(b), 'sha256': hashlib.sha256(b).hexdigest()}
json.dump({'made': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'files': files}, open('integrity.json', 'w'), indent=1, sort_keys=True)
print(len(files), 'files listed in integrity.json')
