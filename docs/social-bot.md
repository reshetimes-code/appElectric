# בוט "המלצת היום" — פייסבוק ואינסטגרם

## 1. הכנה
1. חשבון אינסטגרם app.electric1 מוגדר כ"עסקי" או "יוצר".
2. האינסטגרם מקושר לעמוד הפייסבוק (Meta Business Suite ← הגדרות ← חשבונות מקושרים).
3. בביו של האינסטגרם מופיע הקישור https://appelectric.co.il

## 2. טוקן
1. ב-https://developers.facebook.com/apps יוצרים אפליקציה מסוג Business.
2. ב-Graph API Explorer בוחרים את האפליקציה, ומבקשים User Token עם ההרשאות:
   `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `business_management`
3. ב-Access Token Debugger לוחצים Extend Access Token (טוקן ארוך טווח).
4. חוזרים ל-Explorer עם הטוקן הארוך ומריצים:
   `me/accounts?fields=name,id,access_token,instagram_business_account`
5. מהתוצאה:
   - `id` = META_PAGE_ID
   - `access_token` = META_PAGE_TOKEN
   - `instagram_business_account.id` = META_IG_USER_ID

## 3. הגדרה בשרת
ממציאים מחרוזת אקראית ארוכה עבור CRON_SECRET. **את הטוקן והסוד לא שולחים בצ'אט ולא שומרים בקוד.**

```
gcloud run services update appelectric --region me-west1 --project appelectric-510209 --account appelectric42@gmail.com --update-env-vars META_PAGE_ID=...,META_IG_USER_ID=...,META_PAGE_TOKEN=...,CRON_SECRET=...
```

## 4. בדיקה בלי לפרסם (PowerShell)
```
Invoke-RestMethod -Method Post -Uri "https://appelectric.co.il/api/cron/social-post?dry=1" -Headers @{ "x-cron-secret" = "..." }
```
אותה פקודה בלי `?dry=1` מפרסמת באמת.

## 5. תזמון יומי (כל יום ב-10:00)
```
gcloud services enable cloudscheduler.googleapis.com --project appelectric-510209 --account appelectric42@gmail.com
gcloud scheduler jobs create http social-daily-post --location europe-west1 --project appelectric-510209 --account appelectric42@gmail.com --schedule "0 10 * * *" --time-zone "Asia/Jerusalem" --uri "https://appelectric.co.il/api/cron/social-post" --http-method POST --headers "x-cron-secret=..." --attempt-deadline 180s
```
