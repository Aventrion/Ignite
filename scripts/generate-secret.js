/**
 * Generate a secure random secret for NEXTAUTH_SECRET
 * 
 * Usage: node scripts/generate-secret.js
 */

const crypto = require('crypto')

function generateSecret() {
  return crypto.randomBytes(32).toString('base64')
}

const secret = generateSecret()

console.log('')
console.log('🔐 Generated NEXTAUTH_SECRET:')
console.log('')
console.log(secret)
console.log('')
console.log('📝 Add this to your .env file:')
console.log(`NEXTAUTH_SECRET="${secret}"`)
console.log('')
console.log('⚠️  Keep this secret secure and never commit it to version control!')
console.log('')


