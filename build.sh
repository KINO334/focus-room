#!/bin/sh
# app.html (artifact source) -> index.html (installable PWA)
{ cat <<'H'
<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="Quest Log">
<meta name="theme-color" content="#efe7d7">
H
cat app.html
printf '\n<script>if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js")</script>\n</html>\n'; } > index.html
