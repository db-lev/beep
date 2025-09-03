#!/bin/bash

# Database migration script from development to production
# This script exports your development database and imports it to production

echo "==================================="
echo "Database Migration Tool"
echo "Development → Production"
echo "==================================="

# Check if production database URL is provided
if [ -z "$1" ]; then
    echo "❌ Error: Please provide your production DATABASE_URL as an argument"
    echo ""
    echo "Usage: ./migrate-to-production.sh 'postgresql://user:password@host/database'"
    echo ""
    echo "You can find your production DATABASE_URL in your deployment's environment variables"
    exit 1
fi

PROD_DATABASE_URL=$1

echo ""
echo "📦 Step 1: Exporting development database..."
echo "This may take a few moments depending on your database size..."

# Export the development database (schema + data)
pg_dump $DATABASE_URL --no-owner --no-acl --clean --if-exists > dev_database_backup.sql

if [ $? -eq 0 ]; then
    echo "✅ Development database exported successfully!"
else
    echo "❌ Failed to export development database"
    exit 1
fi

echo ""
echo "📥 Step 2: Importing to production database..."
echo "This will replace all data in your production database..."

# Import to production database
psql $PROD_DATABASE_URL < dev_database_backup.sql

if [ $? -eq 0 ]; then
    echo "✅ Production database populated successfully!"
    echo ""
    echo "🎉 Migration Complete!"
    echo "Your production database now has all the data from your development database."
    
    # Clean up backup file
    rm dev_database_backup.sql
    echo ""
    echo "🧹 Cleaned up temporary files"
else
    echo "❌ Failed to import to production database"
    echo "Backup file saved as: dev_database_backup.sql"
    exit 1
fi

echo ""
echo "==================================="
echo "✨ Migration successful!"
echo "==================================="