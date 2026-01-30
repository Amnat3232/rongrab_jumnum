#!/bin/bash

# 🔴 PAWN SHOP LOCAL TESTING - SIMPLE MODE
echo "🚀 Simple Local Testing for Pawn Shop..."

# สร้าง test environment ง่าย ๆ
mkdir -p ./test-ledger

echo "📋 Step 1: Start Basic Validator..."
# ใช้ minimal config ให้มีปัญหาน้อย
solana-test-validator \
  --reset \
  --rpc-port 8899 \
  --bpf-program target/deploy/pawn_shop.so \
  --entrypoint 127.0.0.1 \
  --ledger ./test-ledger \
  > ./test-logs/validator.log 2>&1 &

VALIDATOR_PID=$!
echo "✅ Validator PID: $VALIDATOR_PID"

# รอ 5 วินาที
echo "⏳ Waiting for validator to initialize..."
sleep 10

# ตั้งค่า RPC
echo "🔧 Setting up RPC connection..."
solana config set --url http://127.0.0.1:8899

# ทดสอบ validator
if curl -s http://127.0.0.1:8899 > /dev/null; then
    echo "✅ Validator is responding"
    
    echo "📋 Step 2: Deploy Smart Contract..."
    # Deploy program
    if anchor deploy --provider.cluster localnet --program-name pawn_shop > ./test-logs/deploy.log 2>&1; then
        echo "✅ Deploy successful!"
    else
        echo "❌ Deploy failed"
        exit 1
    fi
    
    echo "📋 Step 3: Run Basic Tests..."
    if anchor test > ./test-logs/test.log 2>&1; then
        echo "✅ Tests passed!"
    else
        echo "❌ Tests failed"
    fi
else
    echo "❌ Validator not responding"
    exit 1
fi

echo "📋 Local Test Environment Ready!"
echo ""
echo "🎯 Usage:"
echo "  start:  ./simple-test.sh"
echo "  stop:   pkill -f solana-test-validator"
echo ""
echo "📋 Notes:"
echo "  - This is basic local testing mode"
echo "  - For advanced features, use docker-compose"
echo "  - Check logs in ./test-logs/"

# Cleanup function
trap 'echo "🧹 Cleaning up..."; kill $VALIDATOR_PID 2>/dev/null; sleep 2' EXIT