import dotenv from 'dotenv';
dotenv.config();

const keys = [
  'MOMO_API_KEY', 
  'MOMO_SECRET_KEY', 
  'MOMO_API_SECRET', 
  'MOMO_KEY',
  'MOMO_MERCHANT_ID',
  'MOMO_MERCHANT_KEY'
];

console.log('Checking MoMo Environment Variables:');
keys.forEach(key => {
  const value = process.env[key];
  if (value) {
    console.log(`✅ ${key} is set: ${value.substring(0, 4)}...`);
  } else {
    console.log(`❌ ${key} is NOT set.`);
  }
});
