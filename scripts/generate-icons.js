/**
 * Icon Generator Script
 * 
 * This script helps generate app icons for PWA and native apps.
 * 
 * Usage:
 * 1. Place a 1024x1024 source image as 'icon-source.png' in public/
 * 2. Run: node scripts/generate-icons.js
 * 
 * Note: Requires sharp package (npm install sharp --save-dev)
 */

const fs = require('fs')
const path = require('path')

// Icon sizes needed
const iconSizes = [
  { name: 'icon-192x192.png', size: 192 },
  { name: 'icon-512x512.png', size: 512 },
  { name: 'apple-touch-icon.png', size: 180 },
]

console.log('📱 Icon Generator')
console.log('================')
console.log('')
console.log('To generate icons:')
console.log('1. Install sharp: npm install sharp --save-dev')
console.log('2. Place a 1024x1024 image as public/icon-source.png')
console.log('3. Run: node scripts/generate-icons.js')
console.log('')
console.log('Or use an online tool:')
console.log('https://realfavicongenerator.net/')
console.log('https://www.pwabuilder.com/imageGenerator')
console.log('')

// Check if sharp is available
try {
  require('sharp')
  console.log('✅ Sharp is installed')
} catch (e) {
  console.log('❌ Sharp not found. Install with: npm install sharp --save-dev')
  console.log('')
  console.log('Alternatively, use online tools to generate icons.')
}


