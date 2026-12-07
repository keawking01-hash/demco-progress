@echo off
rem Called by the Demco workbook macros PublishStatus / PublishPlan: push status_*.js and plan_data.js to GitHub Pages.
cd /d "%~dp0"
git add status_*.js || exit /b 1
if exist plan_data.js git add plan_data.js progress.html || exit /b 1
git diff --cached --quiet && exit /b 0
git commit -q -m "Update status" || exit /b 1
rem the photo-sync GitHub Action also commits to main: rebase onto it before pushing
git pull -q --rebase --autostash origin main || exit /b 1
git push -q origin main
