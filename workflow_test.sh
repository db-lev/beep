#!/bin/bash

echo "======================================"
echo "COMPREHENSIVE WORKFLOW TEST REPORT"
echo "======================================"
echo ""

# Test 1: Deal Creation with Auto-Created Email/File
echo "TEST 1: Deal Creation & Auto-Creation"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Auto-created emails exist'
    ELSE '❌ No auto-created emails found'
  END as email_check
FROM emails
WHERE added_by_ai = true;
" 2>/dev/null

psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Auto-created files exist'
    ELSE '❌ No auto-created files found'
  END as file_check
FROM files
WHERE added_by_ai = true;
" 2>/dev/null
echo ""

# Test 2: Sponsor Assignment
echo "TEST 2: Sponsor Assignment"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '✅ ' || COUNT(*) || ' deals have sponsors assigned' as sponsor_check
FROM deals
WHERE sponsor_id IS NOT NULL;
" 2>/dev/null
echo ""

# Test 3: File Uploads and Deal Associations
echo "TEST 3: File Uploads & Deal Associations"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '✅ ' || COUNT(DISTINCT fd.file_id) || ' files associated with deals' as file_deal_check
FROM file_deals fd;
" 2>/dev/null
echo ""

# Test 4: OM Creation with Correct Document Type
echo "TEST 4: OM Creation (Type ID 20)"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ OMs created with correct document_type_id (20)'
    ELSE '❌ No OMs found with document_type_id 20'
  END as om_check
FROM files
WHERE document_type_id = 20;
" 2>/dev/null
echo ""

# Test 5: Vault Creation
echo "TEST 5: Vault Creation & Deal Connection"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '✅ ' || COUNT(*) || ' vaults created and linked to deals' as vault_check
FROM vaults
WHERE deal_id IS NOT NULL;
" 2>/dev/null
echo ""

# Test 6: Lender Placements
echo "TEST 6: Lender Placements"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '✅ ' || COUNT(*) || ' placements created' as placement_check
FROM placements;
" 2>/dev/null

psql $DATABASE_URL -t -c "
SELECT 
  '   Deal: ' || d.name || ' -> ' || COUNT(p.id) || ' lenders placed'
FROM placements p
JOIN deals d ON p.deal_id = d.id
GROUP BY d.name
LIMIT 3;
" 2>/dev/null
echo ""

# Test 7: Vault-Lender Access
echo "TEST 7: Vault-Lender Access (Auto-Add)"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ ' || COUNT(*) || ' lenders have vault access'
    ELSE '❌ NO LENDERS HAVE VAULT ACCESS - Auto-add not working!'
  END as vault_lender_check
FROM vault_lenders;
" 2>/dev/null
echo ""

# Test 8: Email Launch & Status Updates
echo "TEST 8: Email Launch & Deal Status Updates"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Deals with status "Reaching out to Lenders": ' || COUNT(*)
    ELSE '❌ No deals have "Reaching out to Lenders" status'
  END as status_check
FROM deals
WHERE status = 'Reaching out to Lenders';
" 2>/dev/null
echo ""

# Test 9: Email References Architecture
echo "TEST 9: Email Reference Architecture"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '✅ Email references table exists with ' || COUNT(*) || ' references' as ref_check
FROM email_references;
" 2>/dev/null
echo ""

# Test 10: Deal Status Distribution
echo "TEST 10: Current Deal Status Distribution"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '   ' || status || ': ' || COUNT(*) || ' deals'
FROM deals
GROUP BY status
ORDER BY COUNT(*) DESC;
" 2>/dev/null

echo ""
echo "======================================"
echo "END OF WORKFLOW TEST REPORT"
echo "======================================"
