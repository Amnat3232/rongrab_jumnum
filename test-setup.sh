#!/bin/bash

# 🔴 PAWN SHOP TESTING ENVIRONMENT
echo "🚀 Starting Pawn Shop Test Environment..."

# สร้างโฟลเดอร์สำหรับทดสอบ
mkdir -p ./test-ledger ./test-logs

echo "📋 Phase 1: Start Solana Validator..."
solana-test-validator \
  --reset \
  --bpf-program target/deploy/pawn_shop.so \
  --rpc-port 8899 \
  --tpu-port 9000 \
  --gossip-port 8001 \
  --limit 200000000 \
  --faucet-port 9900 \
  --entrypoint 127.0.0.1 \
  --ledger ./test-ledger \
  --dynamic-port-range 8100-8150 \
  > ./test-logs/validator.log 2>&1 &

VALIDATOR_PID=$!
echo "✅ Validator started (PID: $VALIDATOR_PID)"

# รอให้ validator เริ่มทำงาน
echo "⏳ Waiting for validator to start..."
sleep 10

# ตรวจสอบ validator
echo "🔍 Checking validator status..."
curl -s http://127.0.0.1:8899 > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Validator is running"
else
    echo "❌ Validator failed to start"
    exit 1
fi

# เชื่อมต่อ RPC
solana config set --url http://127.0.0.1:8899

echo "📋 Phase 2: Deploy Smart Contract..."
# Deploy program ไปยัง validator
anchor deploy target/deploy/pawn_shop.so \
  --provider.cluster localnet \
  > ./test-logs/deploy.log 2>&1

if [ $? -eq 0 ]; then
    echo "✅ Smart Contract deployed successfully"
else
    echo "❌ Smart Contract deployment failed"
    exit 1
fi

echo "📋 Phase 3: Run Tests..."
# รัน test suite บน localnet
anchor test --skip-local-validator \
  > ./test-logs/test.log 2>&1

if [ $? -eq 0 ]; then
    echo "✅ All tests passed!"
else
    echo "❌ Some tests failed"
fi

echo "📋 Phase 4: Health Check..."
# ตรวจสอบ health ของระบบ
echo "📊 Validator Health:"
solana cluster-version

echo "📊 Program Account:"
PROGRAM_ID=$(anchor keys list | grep "pawn_shop" | awk '{print $3}')
solana account $PROGRAM_ID

echo "📋 Phase 5: Cleanup..."
# สั่ง cleanup
echo "🧹 Stopping validator..."
kill $VALIDATOR_PID
sleep 3

echo "🧹 Cleaning up test files..."
rm -rf ./test-ledger ./test-logs

echo "✅ Test environment setup complete!"
echo ""
echo "📋 Usage:"
echo "  start:   ./test-setup.sh"
echo "  deploy:  anchor deploy --provider.cluster localnet target/deploy/pawn_shop.so"  
echo "  test:    anchor test --skip-local-validator"
echo "  stop:     pkill -f solana-test-validator"