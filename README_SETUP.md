# PostMesh Distributor App

React Native mobile app for distributors to manage and view campaign delivery areas.

## Features

- 📋 **Campaign List**: View all available campaigns with details
- ✅ **Accept/Decline**: Accept or decline campaigns with action buttons
- 🗺️ **Map View**: View accepted campaign areas on an interactive map
- 🔄 **Real-time Updates**: Pull to refresh campaign list
- 📍 **Location Display**: See campaign areas as polygons on the map

## Setup

### Prerequisites

- Node.js installed
- Expo CLI installed (`npm install -g expo-cli`)
- iOS Simulator or Android Emulator (or physical device with Expo Go app)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Update `EXPO_PUBLIC_API_URL` with your backend URL
   - For local development:
     - iOS Simulator: `http://localhost:5000`
     - Android Emulator: `http://10.0.2.2:5000`
     - Physical Device: `http://YOUR_COMPUTER_IP:5000`

3. (Optional) For Android with Google Maps:
   - Get a Google Maps API key from [Google Cloud Console](https://console.cloud.google.com/)
   - Update `app.json` with your API key in `android.config.googleMaps.apiKey`

### Running the App

Start the development server:
```bash
npm start
```

Then press:
- `i` for iOS Simulator
- `a` for Android Emulator
- Scan QR code with Expo Go app for physical device

## Backend Setup

Make sure the backend server is running:

```bash
cd ../postmesh-backend
npm install
npm start
```

The backend should be running on `http://localhost:5000`

## Usage

### Campaign List (Home Tab)
- View all available campaigns
- See campaign details (leaflets, units, area, price)
- Campaign status badges (PENDING, ACCEPTED, DECLINED)
- Pull to refresh the list
- **Accept** a pending campaign to start delivery
- **Decline** a pending campaign to reject it
- **View on Map** for accepted campaigns

### Map View (Map Tab)
- Accept a campaign from the home tab
- Navigate to the Map tab to see campaign areas
- Campaign areas are displayed as blue polygons
- Pan and zoom to explore the delivery areas
- View campaign info at the top (name, area count, total km²)

## API Endpoints Used

- `GET /api/campaigns` - Fetch all campaigns
- `GET /api/campaign/:id` - Fetch campaign with areas
- `POST /api/campaign/:id/accept` - Accept a campaign
- `POST /api/campaign/:id/decline` - Decline a campaign

## Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **TypeScript** - Type safety
- **React Native Maps** - Map display and polygon rendering
- **Expo Router** - Navigation

## Project Structure

```
postmesh-distributor/
├── app/
│   └── (tabs)/
│       ├── index.tsx      # Campaign list screen
│       ├── explore.tsx    # Map view screen
│       └── _layout.tsx    # Tab navigation
├── components/            # Reusable UI components
├── services/
│   └── campaign-api.ts    # API service layer
├── types/
│   └── campaign.ts        # TypeScript types
└── .env                   # Environment variables
```

## Troubleshooting

### Cannot connect to backend
- Make sure backend is running on the correct port
- Check your `.env` file has the correct API URL
- For Android emulator, use `10.0.2.2` instead of `localhost`
- For physical device, use your computer's local IP address

### Map not showing on Android
- Make sure you have a valid Google Maps API key in `app.json`
- The API key must have Maps SDK for Android enabled

### Campaign areas not displaying
- Check that the campaign has been accepted
- Verify the campaign has area data in the backend
- Check console logs for any API errors

## Future Enhancements

- Authentication and user management
- Push notifications for new campaigns
- Offline support for accepted campaigns
- Route optimization for delivery
- Photo uploads for delivery proof
- Real-time delivery tracking
