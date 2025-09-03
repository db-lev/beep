#!/bin/bash

echo "=============================================="
echo "COMPREHENSIVE WORKFLOW TEST - FINAL VERIFICATION"
echo "=============================================="
echo ""

# Test 1: Deal Creation with Auto-Created Email/File
echo "TEST 1: Deal Creation & Auto-Creation"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Files with AI attribution: ' || COUNT(*)
    ELSE '❌ No files with AI attribution found'
  END as file_check
FROM files
WHERE added_by_ai = true;
" 2>/dev/null

psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Email references with AI metadata: ' || COUNT(*)
    ELSE '⚠️  No email references with AI metadata'
  END as email_ref_check
FROM email_references
WHERE metadata->>'addedByAI' = 'true';
" 2>/dev/null
echo ""

# Test 2: Vault-Lender Access (CRITICAL)
echo "TEST 2: Vault-Lender Access (Auto-Add) - CRITICAL"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ FIXED! ' || COUNT(*) || ' lenders have vault access'
    ELSE '❌ CRITICAL: NO LENDERS HAVE VAULT ACCESS'
  END as vault_lender_check
FROM vault_lenders;
" 2>/dev/null

psql $DATABASE_URL -t -c "
SELECT 
  '   Vault: ' || v.name || ' -> ' || COUNT(vl.lender_id) || ' lenders with access'
FROM vaults v
LEFT JOIN vault_lenders vl ON v.id = vl.vault_id
GROUP BY v.id, v.name;
" 2>/dev/null
echo ""

# Test 3: Deal Status Updates
echo "TEST 3: Deal Status Updates (Launch Workflow)"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Deals "Reaching out to Lenders": ' || COUNT(*)
    ELSE '⚠️  No deals with "Reaching out to Lenders" status'
  END as status_check
FROM deals
WHERE status = 'Reaching out to Lenders';
" 2>/dev/null

psql $DATABASE_URL -t -c "
SELECT 
  '   Status Distribution: ' || status || ' (' || COUNT(*) || ' deals)'
FROM deals
GROUP BY status
ORDER BY COUNT(*) DESC;
" 2>/dev/null
echo ""

# Test 4: Email References Architecture
echo "TEST 4: Email Reference Architecture"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ Email references created: ' || COUNT(*)
    ELSE '⚠️  No email references (launch endpoint may not have been used)'
  END as ref_check
FROM email_references;
" 2>/dev/null

psql $DATABASE_URL -t -c "
SELECT 
  '   ' || entity_type || ' references: ' || COUNT(*)
FROM email_references
GROUP BY entity_type;
" 2>/dev/null
echo ""

# Test 5: Placement Status Updates
echo "TEST 5: Placement Status Updates"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  '   ' || status || ': ' || COUNT(*) || ' placements'
FROM placements
GROUP BY status
ORDER BY COUNT(*) DESC
LIMIT 5;
" 2>/dev/null
echo ""

# Test 6: OM Creation
echo "TEST 6: OM Creation (Document Type ID 20)"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  CASE 
    WHEN COUNT(*) > 0 THEN '✅ OMs with correct type (ID 20): ' || COUNT(*)
    ELSE '⚠️  No OMs with document_type_id 20'
  END as om_check
FROM files
WHERE document_type_id = 20;
" 2>/dev/null
echo ""

# Test 7: Overall Workflow Health
echo "TEST 7: Overall Workflow Health"
echo "--------------------------------------"
psql $DATABASE_URL -t -c "
SELECT 
  'Deals: ' || COUNT(DISTINCT d.id) || 
  ', Vaults: ' || COUNT(DISTINCT v.id) ||
  ', Placements: ' || COUNT(DISTINCT p.id) ||
  ', Emails: ' || COUNT(DISTINCT e.id) as summary
FROM deals d
LEFT JOIN vaults v ON d.id = v.deal_id
LEFT JOIN placements p ON d.id = p.deal_id
LEFT JOIN emails e ON 1=1;
" 2>/dev/null

echo ""
echo "=============================================="
echo "KEY FINDINGS:"
echo "--------------------------------------"
echo "✅ = Working as expected"
echo "⚠️  = Feature exists but may not have been used yet"
echo "❌ = Critical issue needs fixing"
echo ""
echo "WORKFLOW STATUS: Check results above"
echo "=============================================="
