# Troubleshooting & Reference Guide

## Common Issues & Solutions

### Issue 1: Login Fails with "Invalid credentials"

**Symptoms**:
- Login button shows error after entering credentials
- Alert says: "Invalid email or password"

**Causes**:
1. Distributor doesn't exist in database
2. Password is incorrect
3. Email case mismatch
4. Distributor is inactive (is_active = false)

**Solutions**:
```sql
-- Check if distributor exists
SELECT * FROM distributors WHERE email = 'john@example.com';

-- Verify is_active status
SELECT id, name, email, is_active FROM distributors;

-- Check exact password in DB (for debugging only)
SELECT email, password FROM distributors LIMIT 5;

-- Activate inactive user
UPDATE distributors SET is_active = true 
WHERE email = 'john@example.com';

-- Insert test user if missing
INSERT INTO distributors (name, phone, email, password, is_active)
VALUES ('Test User', '555-0000', 'test@example.com', 'test123', true);
```

---

### Issue 2: Distributor Context Not Logging

**Symptoms**:
- Logs show: `[No Distributor]` instead of `[Distributor 1]`
- Or: `undefined` in logs

**Causes**:
1. `setDistributorContext()` not called
2. Distributor object is null
3. App hasn't fully loaded
4. Wrong function import

**Solutions**:
```typescript
// ❌ WRONG - forgot to set context
const { distributor } = useAuth();
// campaignApi.getCampaigns() - won't have context

// ✅ CORRECT - set context in useEffect
useEffect(() => {
  if (distributor) {
    setDistributorContext(distributor);
    console.log('✅ Context set:', distributor.id);
  }
}, [distributor]);

// ✅ Then use API
const campaigns = await campaignApi.getCampaigns();
```

**Debugging Steps**:
1. Add console.log after login:
```typescript
console.log('Distributor after login:', distributor);
console.log('Is distributor null?', distributor === null);
```

2. Check that `setDistributorContext` was imported:
```typescript
import { setDistributorContext } from '@/services/campaign-api';
```

3. Verify in console:
```
✅ Context set: 1  // Should see this
[Distributor 1] ... // Then see this
```

---

### Issue 3: Session Not Persisting on App Restart

**Symptoms**:
- Login works fine
- Close app completely
- Reopen app
- Shows login screen again (should show campaigns)

**Causes**:
1. expo-secure-store not installed
2. Missing app permissions
3. React Native cache issues
4. .env not loaded correctly

**Solutions**:
```bash
# 1. Verify expo-secure-store installed
npm list expo-secure-store

# 2. If not installed
npm install expo-secure-store

# 3. Clear cache
npm start -- --clear

# 4. For Android: Clear app data
# Settings → Apps → postmesh-distributor → Storage → Clear Data

# 5. For iOS: Delete app and reinstall
```

**Code Check**:
```typescript
// Verify SecureStore calls in AuthContext.tsx
useEffect(() => {
  const restoreSession = async () => {
    try {
      const savedDistributor = await SecureStore.getItemAsync('distributor');
      console.log('🔍 Checking SecureStore...', savedDistributor ? 'Found' : 'Not found');
      // ...
    }
  };
  restoreSession();
}, []);
```

---

### Issue 4: Backend Returns 404 on Login

**Symptoms**:
- Error: "Network error" or "404 Not Found"
- Backend not responding
- API URL issues

**Causes**:
1. Backend not running
2. Wrong API URL in .env
3. CORS issues
4. Network connectivity

**Solutions**:
```bash
# 1. Start backend
cd postmesh-backend
npm start
# Should show: 🚀 Backend running on port 5000

# 2. Test locally
curl http://localhost:5000/api/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'

# 3. Check .env in distributor app
cat .env
# Should show correct API_BASE_URL

# 4. For remote backend
EXPO_PUBLIC_API_URL=https://postmesh-backend.onrender.com
```

**Browser Test**:
```javascript
// Open browser console
fetch('https://postmesh-backend.onrender.com/api/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'john@example.com', password: 'password123' })
})
.then(r => r.json())
.then(d => console.log(d));
```

---

### Issue 5: App Crashes After Login

**Symptoms**:
- Login succeeds
- App navigates to (tabs) route
- App crashes/white screen
- Error in console

**Causes**:
1. Missing (tabs) route
2. Missing required imports
3. useAuth hook used outside AuthProvider
4. State corruption

**Solutions**:
```bash
# Check routes exist
ls -la app/(tabs)/

# Should see: _layout.tsx, index.tsx, etc.

# Verify AuthProvider wraps entire app
# In app/_layout.tsx - check AuthProvider is the outermost wrapper
```

```typescript
// ✅ CORRECT - AuthProvider at root
export default function RootLayout() {
  return (
    <AuthProvider>  {/* Must wrap everything */}
      <RootLayoutContent />
    </AuthProvider>
  );
}

// ❌ WRONG - AuthProvider too deep
export default function RootLayout() {
  return (
    <RootLayoutContent>
      <AuthProvider>  {/* Too deep */}
        ...
      </AuthProvider>
    </RootLayoutContent>
  );
}
```

---

### Issue 6: Console Logs Are Confusing or Missing

**Symptoms**:
- Lots of console noise
- Can't find relevant logs
- Logs in wrong format

**Solutions**:
```javascript
// Filter logs by opening DevTools console:
// Chrome: F12 → Console → Type in search

// Filter for distributor context:
[Distributor

// Filter for API calls:
📡 API

// Filter for errors:
❌

// See all logs in order:
console.clear();
// Then perform action
```

**Add Debug Logs**:
```typescript
// In AuthContext.tsx - add to see flow
console.log('1️⃣ AuthProvider mounted');
console.log('2️⃣ Checking SecureStore...');
console.log('3️⃣ Session found:', !!distributor);

// In home screen
console.log('Home screen mounted');
console.log('Distributor:', distributor);
setDistributorContext(distributor);
console.log('Context set complete');
```

---

### Issue 7: Password Validation Too Strict

**Symptoms**:
- Know the correct password
- Still get "Invalid credentials"
- Works in database tool but not app

**Causes**:
1. Whitespace in password
2. Case sensitivity
3. Special characters
4. Unicode issues

**Solutions**:
```typescript
// Trim whitespace in login component
const handleLogin = async () => {
  const email = email.trim();
  const password = password.trim();
  await login(email, password);
}

// Backend can also trim (but be careful)
const { email, password } = req.body;
const email_trimmed = email.trim();
const password_trimmed = password.trim();
```

**Test Credentials**:
```sql
-- Use simple ASCII for testing
INSERT INTO distributors (name, phone, email, password, is_active)
VALUES 
  ('Test1', '111', 'test1@test.com', 'test123', true),
  ('Test2', '222', 'test2@test.com', 'Pass123', true);

-- Verify exact match
SELECT email, password FROM distributors WHERE id IN (1,2);
```

---

### Issue 8: Logout Doesn't Work

**Symptoms**:
- Click logout button
- Dialog confirms
- Still see campaigns
- Distributor context remains

**Causes**:
1. Navigation not working
2. Promise not awaited
3. Context not actually cleared
4. Timing issue

**Solutions**:
```typescript
// ✅ CORRECT logout handler
const handleLogout = async () => {
  Alert.alert('Logout', 'Sure?', [
    { text: 'Cancel', style: 'cancel' },
    {
      text: 'Logout',
      style: 'destructive',
      onPress: async () => {  // Mark as async
        try {
          await logout();  // Wait for completion
          console.log('✅ Logout done, navigation next');
          // Navigation happens automatically via context
        } catch (error) {
          console.error('Logout failed:', error);
          Alert.alert('Error', 'Failed to logout');
        }
      }
    }
  ]);
};

// In AuthContext - ensure state updates trigger re-render
useEffect(() => {
  console.log('Auth state changed, isLoggedIn:', distributor !== null);
}, [distributor]);
```

---

### Issue 9: Multiple Distributor Contexts Logging

**Symptoms**:
- Multiple overlapping logs
- `[Distributor 1]` and `[No Distributor]` mixed
- Confusing output

**Causes**:
1. setDistributorContext called multiple times
2. API called before context set
3. Component re-rendering excessively

**Solutions**:
```typescript
// Use useEffect with dependency array
useEffect(() => {
  if (distributor) {
    console.log('🔐 Setting context once:', distributor.id);
    setDistributorContext(distributor);
  }
}, [distributor]);  // Only run when distributor changes

// Don't call on every render:
// ❌ WRONG
render() {
  setDistributorContext(distributor);  // Every render
  return ...
}

// ✅ CORRECT
useEffect(() => {
  setDistributorContext(distributor);  // Only when distributor changes
}, [distributor]);
```

---

### Issue 10: TypeScript Errors on Types

**Symptoms**:
- TS2304: Cannot find name 'Distributor'
- Import path errors
- Type mismatch errors

**Solutions**:
```typescript
// ❌ WRONG - wrong import path
import { Distributor } from '@/types/campaign';

// ✅ CORRECT - right import
import { Distributor } from '@/types/distributor';

// ❌ WRONG - missing optional chaining
const id = distributor.id;  // Might be null

// ✅ CORRECT - safe navigation
const id = distributor?.id;

// ❌ WRONG - forgetting interface
const dist: any = ...

// ✅ CORRECT - proper typing
const dist: Distributor = ...
```

---

## Performance Tips

### Optimize Logging
```typescript
// Too much logging = slow console
// Use production flag:
if (__DEV__) {
  console.log('Dev only message');
}

// Or centralize:
const DEBUG = process.env.NODE_ENV === 'development';
const log = (msg: string) => DEBUG && console.log(msg);
```

### Optimize API Calls
```typescript
// Debounce repeated calls
let fetchTimeout: NodeJS.Timeout | null = null;

const debouncedFetch = () => {
  if (fetchTimeout) clearTimeout(fetchTimeout);
  fetchTimeout = setTimeout(() => {
    campaignApi.getCampaigns();
  }, 500);
};
```

### Optimize Re-renders
```typescript
// Use useMemo for expensive computations
const logContext = useMemo(() => {
  return currentDistributor 
    ? `[Distributor ${currentDistributor.id}] ` 
    : '[No Distributor] ';
}, [currentDistributor]);
```

---

## Reference: Log Levels

Use consistent emoji prefixes for log levels:

| Emoji | Level | Usage |
|-------|-------|-------|
| 🔐 | Security | Login/logout events |
| 📡 | Network | API calls, requests |
| ✅ | Success | Operations completed |
| ❌ | Error | Failures, issues |
| 🔄 | Loading | In-progress operations |
| 📍 | Context | State changes |
| 🔍 | Debug | Debugging info |
| 📋 | Info | General information |
| ⚠️ | Warning | Potential issues |

---

## Testing Checklist (Detailed)

```
[ ] Login Screen Appears
    [ ] Email field present
    [ ] Password field present
    [ ] Sign in button clickable
    [ ] Dark/light mode works

[ ] Login Functionality
    [ ] Valid credentials → Success
    [ ] Invalid email → Error message
    [ ] Invalid password → Error message
    [ ] Empty fields → Validation error
    [ ] Inactive user → Cannot login

[ ] Session Persistence
    [ ] Login → Close app → Reopen → Still logged in
    [ ] Logout → Close app → Reopen → Login screen
    [ ] Session restored quickly (no delay)

[ ] Distributor Context
    [ ] Login shows distributor ID
    [ ] All logs prefixed with [Distributor X]
    [ ] Campaign operations show ID
    [ ] Logout clears context

[ ] Campaign Operations
    [ ] Accept campaign records distributor
    [ ] Decline campaign records distributor
    [ ] Campaigns list shows distributor info
    [ ] Backend logs show distributor ID

[ ] Error Handling
    [ ] Network error shows alert
    [ ] Server error shows alert
    [ ] Invalid credentials shows alert
    [ ] Account inactive shows alert

[ ] UI/UX
    [ ] Loading spinner appears during login
    [ ] Loading spinner disappears on complete
    [ ] Buttons disable during loading
    [ ] Logout confirmation shows
    [ ] Errors are clear and helpful
    [ ] Buttons are easy to tap (>44pt)

[ ] Performance
    [ ] App loads quickly
    [ ] No console errors
    [ ] No memory leaks
    [ ] Smooth animations
    [ ] No jank on scroll
```

---

## Useful Commands

```bash
# View real-time logs
npm start

# Clear cache and restart
npm start -- --clear

# Build for production
npm run build

# Run linter
npm run lint

# Test on iOS
npm run ios

# Test on Android
npm run android

# Test on web
npm run web

# Backend startup
cd postmesh-backend && npm start

# Database query
psql -U username -d database_name

# View Supabase tables
# https://app.supabase.com/project/[id]/editor
```

---

## Contact & Support

For issues not covered here:
1. Check full documentation: `LOGIN_IMPLEMENTATION.md`
2. Review code comments
3. Check browser console for errors
4. Check backend logs
5. Verify database connectivity

---

**Last Updated**: January 2026  
**Version**: 1.0  
**Status**: Complete
