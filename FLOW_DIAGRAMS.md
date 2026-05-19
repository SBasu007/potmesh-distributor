# Login System - Visual Flow Diagrams

## 1. App Startup Flow

```
┌─────────────────────────────────────────────────┐
│         App Starts (expo start)                 │
└────────────────────┬────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────┐
│    RootLayout wraps with AuthProvider           │
└────────────────────┬────────────────────────────┘
                     │
                     ↓
┌─────────────────────────────────────────────────┐
│  useEffect in AuthProvider checks SecureStore   │
└────────────────────┬────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ↓                         ↓
┌───────────────────┐    ┌──────────────────┐
│ Session Found?    │    │ Set isLoading=true│
└─────────┬─────────┘    └──────────────────┘
          │
    ┌─────┴─────┐
    │           │
   YES         NO
    │           │
    ↓           ↓
┌────────┐  ┌──────────────┐
│ Set    │  │ Show Login   │
│distrib │  │ Screen       │
│utor    │  │              │
│state   │  │ isLoading    │
│        │  │ = false      │
└───┬────┘  └──────┬───────┘
    │              │
    └──────┬───────┘
           │
           ↓
    ┌─────────────────┐
    │ Render App      │
    │ (Conditional)   │
    └─────────────────┘
```

## 2. Login Process

```
┌─────────────────────────────────────────────────┐
│  User Opens App (No Session)                    │
└────────────────────┬────────────────────────────┘
                     │
                     ↓
        ┌────────────────────────┐
        │   LOGIN SCREEN         │
        │  ┌──────────────────┐   │
        │  │ Email: [______] │   │
        │  │ Pass:  [______] │   │
        │  │ [Sign In Button]│   │
        │  └──────────────────┘   │
        └────────────┬────────────┘
                     │
                     ↓
        ┌────────────────────────┐
        │ User Enters Credentials│
        └────────────┬────────────┘
                     │
                     ↓
        ┌────────────────────────┐
        │ User Taps "Sign In"    │
        └────────────┬────────────┘
                     │
                     ↓
        ┌────────────────────────────────────────┐
        │ Frontend: login(email, password)       │
        │ POST /api/login                        │
        │ Body: {email, password}                │
        └────────────┬───────────────────────────┘
                     │
         ┌───────────┴───────────┐
         │                       │
         ↓                       ↓
    ┌─────────┐         ┌──────────────┐
    │ 200 OK  │         │ 401/403 Error│
    └────┬────┘         └──────┬───────┘
         │                     │
         ↓                     ↓
    ┌──────────────────┐  ┌──────────────┐
    │ Save distributor │  │ Show Error   │
    │ to SecureStore   │  │ Alert        │
    │                  │  │              │
    │ Set distributor  │  │ Stay on login│
    │ in state         │  │ screen       │
    └────┬─────────────┘  └──────────────┘
         │
         ↓
    ┌──────────────────┐
    │ Set Distributor  │
    │ Context in API   │
    │ campaignApi      │
    └────┬─────────────┘
         │
         ↓
    ┌──────────────────┐
    │ Navigate to      │
    │ (tabs) route     │
    │ Show Campaigns   │
    └──────────────────┘
```

## 3. Distributor Context Logging Flow

```
┌──────────────────────────────────────────────┐
│ User Successfully Logged In (Distributor ID: 1)
└──────────────────────┬───────────────────────┘
                       │
                       ↓
        ┌──────────────────────────┐
        │ setDistributorContext()  │
        │ campaignApi.currentUser  │
        │ = { id: 1, name: "John" }│
        └──────────────┬───────────┘
                       │
                       ↓
        ┌──────────────────────────────────────┐
        │ User Navigates Home Screen           │
        └──────────────┬───────────────────────┘
                       │
                       ↓
        ┌──────────────────────────────────────┐
        │ getCampaigns() called                │
        └──────────────┬───────────────────────┘
                       │
                       ↓
        ┌──────────────────────────────────────┐
        │ logWithContext('🔄 Fetching...')     │
        │                                      │
        │ const ctx = '[Distributor 1] '      │
        │ console.log(ctx + message)          │
        │                                      │
        │ Output:                              │
        │ [Distributor 1] 🔄 Fetching...      │
        └──────────────┬───────────────────────┘
                       │
                       ↓
        ┌──────────────────────────────────────┐
        │ Backend Receives Request             │
        │ Logs: 📡 API called                  │
        └──────────────┬───────────────────────┘
                       │
                       ↓
        ┌──────────────────────────────────────┐
        │ Returns Data to Frontend             │
        │ Frontend logs:                       │
        │ [Distributor 1] ✅ Success           │
        └──────────────────────────────────────┘
```

## 4. Campaign Action with Distributor Tracking

```
┌────────────────────────────────────────┐
│ User Views Campaign (Distributor ID: 1)│
└────────────────────┬───────────────────┘
                     │
                     ↓
        ┌────────────────────────┐
        │  Campaign Card         │
        │  Campaign ID: 5        │
        │  Status: PENDING       │
        │  [Accept] [Decline]    │
        └────────┬───────────────┘
                 │
                 ↓
        ┌────────────────────────┐
        │ User Taps "Accept"     │
        └────────┬───────────────┘
                 │
                 ↓
    ┌────────────────────────────────────┐
    │ Frontend:                          │
    │ acceptCampaign(campaignId: 5)      │
    │                                    │
    │ Logs: [Distributor 1] ✅ Accepting│
    │                                    │
    │ POST /api/campaign/5/accept        │
    │ Body: { distributorId: 1 }         │
    └─────────────┬──────────────────────┘
                  │
                  ↓
    ┌────────────────────────────────────┐
    │ Backend:                           │
    │                                    │
    │ console.log('[Distributor 1]      │
    │  Accepting campaign 5')            │
    │                                    │
    │ Update campaigns table             │
    │ SET distributor_id = 1             │
    │ WHERE id = 5                       │
    │                                    │
    │ console.log('[Distributor 1]      │
    │  Campaign 5 accepted')             │
    └─────────────┬──────────────────────┘
                  │
                  ↓
    ┌────────────────────────────────────┐
    │ Frontend Receives Response          │
    │                                    │
    │ Logs: [Distributor 1] ✅ Success   │
    │                                    │
    │ Show Success Alert                 │
    │ Refresh Campaign List              │
    └────────────────────────────────────┘
```

## 5. Logout Flow

```
┌──────────────────────────────────────┐
│ User Taps "Logout" Button            │
│ (Home Screen - Top Right)            │
└────────────────┬─────────────────────┘
                 │
                 ↓
        ┌────────────────────┐
        │ Confirm Dialog     │
        │ "Logout?"          │
        │ [Cancel] [Logout]  │
        └────────┬───────────┘
                 │
          ┌──────┴──────┐
          │             │
      CANCEL          LOGOUT
          │             │
          ↓             ↓
      ┌─────┐   ┌──────────────┐
      │Close│   │logout() Call  │
      │Dialog  │                │
      └─────┘   └────┬─────────┘
                     │
                     ↓
        ┌────────────────────────────┐
        │ Frontend:                  │
        │ Clear from SecureStore     │
        │ Clear distributor state    │
        │                            │
        │ Logs: ✅ Logout successful │
        └────────┬───────────────────┘
                 │
                 ↓
        ┌────────────────────────────┐
        │ Navigate to /login route   │
        │                            │
        │ Show Login Screen          │
        │ isLoggedIn = false         │
        └────────────────────────────┘
```

## 6. Session Restoration on App Restart

```
┌──────────────────────────────┐
│ User Closes and Reopens App  │
└────────────────┬─────────────┘
                 │
                 ↓
    ┌──────────────────────────┐
    │ App Starts               │
    │ AuthProvider useEffect   │
    │ isLoading = true         │
    └────────┬─────────────────┘
             │
             ↓
    ┌──────────────────────────┐
    │ restoreSession():        │
    │ Read SecureStore         │
    └────────┬─────────────────┘
             │
        ┌────┴────┐
        │          │
       YES        NO
        │          │
        ↓          ↓
    ┌────────┐  ┌──────────┐
    │Parse   │  │Keep null │
    │JSON    │  │           │
    │        │  │           │
    └───┬────┘  └─────┬────┘
        │              │
        └──────┬───────┘
               │
               ↓
    ┌──────────────────────────┐
    │ isLoading = false        │
    │ setState(distributor)    │
    └────────┬─────────────────┘
             │
             ↓
    ┌──────────────────────────┐
    │ If distributor found:    │
    │  → Show Campaigns        │
    │  → Set context in campaignApi
    │ Else:                    │
    │  → Show Login Screen     │
    └──────────────────────────┘
```

## 7. Secure Store Flow

```
┌─────────────────────────────────────┐
│ SecureStore (expo-secure-store)     │
│ Device-Level Encryption             │
└─────────────┬───────────────────────┘
              │
              ↓
  ┌───────────────────────┐
  │ Login Success         │
  └───────────┬───────────┘
              │
              ↓
  ┌───────────────────────────────────┐
  │ setItemAsync('distributor',       │
  │   JSON.stringify(distributorData) │
  │ )                                 │
  └───────────┬───────────────────────┘
              │
              ↓
  ┌───────────────────────────────────┐
  │ Device Stores Encrypted Data      │
  │ (iOS Keychain / Android Keystore) │
  └───────────┬───────────────────────┘
              │
        ┌─────┴──────┐
        │            │
       APP          APP
     CLOSED        RESTARTED
        │            │
        │            ↓
        │  ┌──────────────────┐
        │  │ Secure storage   │
        │  │ still encrypted  │
        │  │ on device        │
        │  └─────────┬────────┘
        │            │
        │            ↓
        │  ┌──────────────────┐
        │  │ getItemAsync()   │
        │  │ retrieves value  │
        │  └─────────┬────────┘
        │            │
        └─────┬──────┘
              │
              ↓
  ┌───────────────────────────────────┐
  │ Logout                            │
  └───────────┬───────────────────────┘
              │
              ↓
  ┌───────────────────────────────────┐
  │ deleteItemAsync('distributor')    │
  └───────────┬───────────────────────┘
              │
              ↓
  ┌───────────────────────────────────┐
  │ Item Securely Removed from Store  │
  └───────────────────────────────────┘
```

## Log Output Examples

### Successful Login
```
📡 API URL: https://postmesh-backend.onrender.com
🔐 Distributor context set: 1
🔄 Attempting login for: john@example.com
📡 Login response status: 200
✅ Login successful for distributor ID: 1
✅ Restored session for distributor: 1
```

### Campaign Operations
```
[Distributor 1] 🔄 Fetching campaigns from: https://postmesh-backend.onrender.com/api/campaigns
[Distributor 1] Response status: 200
[Distributor 1] ✅ Campaigns fetched: 3
[Distributor 1] ✅ Accepting campaign: 5
[Distributor 1] ✅ Campaign accepted: 5
```

### Logout
```
🔄 Logout initiated for distributor: 1
✅ Logout successful
```
