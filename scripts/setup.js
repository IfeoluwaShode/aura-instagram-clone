#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up Aura Social Media App...\n');

// Check if .env file exists
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file...');
  const envContent = `# Clerk Authentication
EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key_here

# Convex Backend
EXPO_PUBLIC_CONVEX_URL=your_convex_url_here

# Clerk Frontend API URL (for Convex auth)
VITE_CLERK_FRONTEND_API_URL=your_clerk_frontend_api_url_here
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created');
} else {
  console.log('✅ .env file already exists');
}

// Check if node_modules exists
const nodeModulesPath = path.join(process.cwd(), 'node_modules');
if (!fs.existsSync(nodeModulesPath)) {
  console.log('📦 Installing dependencies...');
  console.log('Run: npm install');
} else {
  console.log('✅ Dependencies already installed');
}

console.log('\n🎉 Setup complete!');
console.log('\n📋 Next steps:');
console.log('1. Get your Clerk publishable key from https://clerk.com');
console.log('2. Get your Convex URL from https://convex.dev');
console.log('3. Update the .env file with your keys');
console.log('4. Run: npx convex dev');
console.log('5. Run: npm start');
console.log('\n🌟 Happy coding!');
