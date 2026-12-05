@echo off
rem Called by the Demco substation workbook macro PublishStatus: push status_*.js to GitHub Pages.
cd /d "%~dp0"
git add status_*.js || exit /b 1
git diff --cached --quiet && exit /b 0
git commit -q -m "Update status" || exit /b 1
git push -q origin main
