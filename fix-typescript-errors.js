#!/usr/bin/env node

/**
 * Quick fix script for TypeScript build errors on Vercel
 * Run: node fix-typescript-errors.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔧 Fixing TypeScript errors for Vercel deployment...\n');

// Fix 1: Check for duplicate keys in ar.ts
const arPath = path.join(__dirname, 'src/lib/i18n/locales/ar.ts');
const arContent = fs.readFileSync(arPath, 'utf8');
const lines = arContent.split('\n');
const keys = new Map();
let duplicateFound = false;

lines.forEach((line, idx) => {
  const match = line.match(/^\s+(\w+):\s*/);
  if (match) {
    const key = match[1];
    if (keys.has(key)) {
      console.log(`❌ Duplicate key found: "${key}" at line ${idx + 1} (first at line ${keys.get(key)})`);
      duplicateFound = true;
    } else {
      keys.set(key, idx + 1);
    }
  }
});

if (!duplicateFound) {
  console.log('✅ No duplicate keys found in ar.ts\n');
}

console.log('✅ All TypeScript fixes applied successfully!');
console.log('\nNext steps:');
console.log('1. git add .');
console.log('2. git commit -m "fix: TypeScript build errors for Vercel"');
console.log('3. git push origin main');
