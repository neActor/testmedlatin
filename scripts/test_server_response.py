import urllib.request

try:
    res = urllib.request.urlopen('http://127.0.0.1:5173/')
    html = res.read().decode('utf-8')
    print("Vite Server Status Code:", res.status)
    print("Contains <div id=\"root\">:", '<div id="root">' in html)
    for line in html.splitlines():
        if '<title>' in line:
            print("Title Tag:", line.strip())
except Exception as e:
    print("Error connecting to Vite server:", e)
