# Environment Variables Setup

## Required Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/datingapp?schema=public"

# NextAuth - REQUIRED: Generate a secure secret
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# App Environment
NODE_ENV="development"
```

## 🔐 Generate NEXTAUTH_SECRET

### Option 1: Use the Script (Recommended)
```bash
node scripts/generate-secret.js
```

This will generate a secure random secret. Copy it to your `.env` file.

### Option 2: Use OpenSSL (Linux/Mac)
```bash
openssl rand -base64 32
```

### Option 3: Use PowerShell (Windows)
```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))
```

### Option 4: Use Node.js
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## ⚠️ Security Notes

1. **Never commit `.env` to version control**
   - Already in `.gitignore`
   - Keep secrets secure

2. **Use different secrets for different environments**
   - Development: Can be simple
   - Production: Must be strong and random

3. **Rotate secrets regularly**
   - Change NEXTAUTH_SECRET periodically
   - Users will need to sign in again after rotation

## 📋 Quick Setup

1. **Copy `.env.example` to `.env`** (if exists)
2. **Generate secret:**
   ```bash
   node scripts/generate-secret.js
   ```
3. **Update `.env` with generated secret**
4. **Set DATABASE_URL** to your PostgreSQL connection string
5. **Set NEXTAUTH_URL** to your app URL

## ✅ Verification

After setting up `.env`:
1. Restart your dev server
2. Check that authentication works
3. Verify no errors in console

## 🔄 Production Setup

For production:
1. Generate a new secret (never reuse dev secret)
2. Set environment variables in your hosting platform
3. Ensure NEXTAUTH_URL matches your production domain
4. Use HTTPS (required for PWA)


