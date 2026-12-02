@echo off
rem Deploys the current code to the live site (project appelectric-510209).
cd /d "%~dp0"
gcloud run deploy appelectric --source . --region me-west1 --project appelectric-510209 --account appelectric42@gmail.com --billing-project appelectric-510209
pause
