#!/bin/bash

# Test script for end-to-end workflow

API_URL="http://localhost:8000"
FABRIC_URL="http://localhost:3001"

echo "🧪 Testing Vehicle Insurance System Workflow..."
echo ""

# Test 1: Health checks
echo "1️⃣ Testing health endpoints..."
curl -s "$API_URL/health" | jq .
curl -s "$FABRIC_URL/fabric/health" | jq .
echo ""

# Test 2: Upload test image to IPFS
echo "2️⃣ Uploading test image to IPFS..."
# Create a dummy image file
echo "dummy image data" > /tmp/test-image.jpg
UPLOAD_RESPONSE=$(curl -s -X POST "$API_URL/upload-ipfs" -F "file=@/tmp/test-image.jpg")
CID=$(echo $UPLOAD_RESPONSE | jq -r '.cid')
echo "IPFS CID: $CID"
echo ""

# Test 3: Run ML analysis
echo "3️⃣ Running ML analysis..."
ML_RESPONSE=$(curl -s -X POST "$API_URL/run-ml" -H "Content-Type: application/json" -d "{\"ipfs_cid\": \"$CID\"}")
echo "$ML_RESPONSE" | jq .
SEVERITY=$(echo $ML_RESPONSE | jq -r '.severity')
echo "Severity: $SEVERITY"
echo ""

# Test 4: Fabric verification
echo "4️⃣ Testing Fabric verification..."
FABRIC_RESPONSE=$(curl -s -X POST "$FABRIC_URL/fabric/verify" -H "Content-Type: application/json" -d "{\"claimId\": 1, \"severity\": $SEVERITY}")
echo "$FABRIC_RESPONSE" | jq .
echo ""

echo "✅ Workflow test complete!"

