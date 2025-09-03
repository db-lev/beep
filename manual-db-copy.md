# Manual Database Copy Instructions

Since the Database tab isn't showing in your deployment, here's how to manually copy your development database to production:

## Step 1: Export Development Database

Run this command in the Shell to export your development database:

```bash
pg_dump $DATABASE_URL --no-owner --no-acl --clean --if-exists > dev_backup.sql
```

## Step 2: Get Production Database URL

1. Go to your deployment's Settings tab
2. Look for the `DATABASE_URL` environment variable
3. Copy the entire URL (it should start with `postgresql://`)

## Step 3: Import to Production

Run this command, replacing `YOUR_PROD_URL` with your actual production database URL:

```bash
psql 'YOUR_PROD_URL' < dev_backup.sql
```

## Alternative: Using npm scripts

You can also add this to your package.json for easier migration:

```json
"scripts": {
  "db:export": "pg_dump $DATABASE_URL --no-owner --no-acl --clean --if-exists > dev_backup.sql",
  "db:import-prod": "psql $PROD_DATABASE_URL < dev_backup.sql"
}
```

Then set PROD_DATABASE_URL as an environment variable and run:
```bash
npm run db:export
PROD_DATABASE_URL='your-production-url' npm run db:import-prod
```

## Important Notes:

- This will REPLACE all data in your production database
- Make sure you have the correct production URL before running import
- The production database needs to exist (even if empty) before importing
- If you get permission errors, you may need to contact Replit support

## Checking if it worked:

After migration, your deployed app should have all the same data as your development environment. Test by:
1. Visiting your deployed app URL
2. Checking that all your deals, files, and users are present
3. Verifying that login works with the same credentials