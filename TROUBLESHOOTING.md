# Troubleshooting Guide

## Profile Page Not Showing Data

If the profile page is blank or not loading, follow these steps:

### 1. Check Browser Console
Open browser DevTools (F12) and check the Console tab for any errors.

### 2. Check Network Tab
- Open DevTools → Network tab
- Navigate to Profile page
- Look for `/api/users/me` request
- Check if it returns 200 status
- View the response to see what data is returned

### 3. Test Session
Visit: `http://localhost:3000/api/test/session`
This will show if your session is working correctly.

### 4. Common Issues

#### Issue: "Unauthorized" Error
**Solution**: 
- Make sure you're signed in
- Clear browser cookies and sign in again
- Check that `NEXTAUTH_SECRET` is set in `.env`

#### Issue: "User not found" Error
**Solution**:
- The user might not exist in the database
- Try signing up again with a new account
- Check database connection

#### Issue: Profile loads but fields are empty
**Solution**:
- This is normal for new accounts
- Click "Edit" to add information
- Save your changes

#### Issue: API returns 500 error
**Solution**:
- Check server console for error messages
- Verify database connection
- Run `npm run db:generate` to ensure Prisma Client is up to date

### 5. Database Issues

If you see database errors:

```bash
# Regenerate Prisma Client
npm run db:generate

# Reset database (WARNING: This deletes all data)
npx prisma migrate reset

# Or push schema again
npm run db:push
```

### 6. Session Issues

If authentication isn't working:

1. Check `.env` file has:
   ```
   NEXTAUTH_SECRET="your-secret-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

2. Clear browser cookies

3. Restart the development server

### 7. Development Mode

In development mode:
- Users are auto-verified (no need to verify manually)
- Unverified users can still see other users in discover
- More detailed error messages are shown

## API Endpoints Status

All API endpoints should return proper responses:

- ✅ `GET /api/users/me` - Get current user profile
- ✅ `PATCH /api/users/me` - Update user profile
- ✅ `GET /api/users/discover` - Get potential matches
- ✅ `POST /api/swipes` - Swipe on a user
- ✅ `GET /api/matches` - Get all matches
- ✅ `GET /api/messages?matchId=...` - Get messages
- ✅ `POST /api/messages` - Send a message
- ✅ `POST /api/auth/signup` - Create account
- ✅ `GET /api/test/session` - Test session (debug)

## Still Having Issues?

1. Check all environment variables are set
2. Verify database is running and connected
3. Check server console for detailed error messages
4. Ensure all dependencies are installed: `npm install`
5. Try clearing `.next` folder and rebuilding: `rm -rf .next && npm run build`


