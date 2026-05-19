import { useState, useEffect, useRef } from 'react';
import { StyleSheet, View, ActivityIndicator, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { CampaignWithAreas } from '@/types/campaign';
import { campaignApi } from '@/services/campaign-api';
import { useLocalSearchParams } from 'expo-router';

const MAP_HTML = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        html, body, #map {
            width: 100%;
            height: 100%;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: system-ui, -apple-system, sans-serif;
            background: #ffffff;
        }
        .debug-log {
            position: fixed;
            top: 10px;
            right: 10px;
            background: rgba(0,0,0,0.8);
            color: #0f0;
            font-family: monospace;
            font-size: 11px;
            padding: 10px;
            max-width: 350px;
            max-height: 250px;
            overflow-y: auto;
            z-index: 999;
            border-radius: 4px;
            border: 1px solid #0f0;
        }
    </style>
</head>
<body>
    <div id="map" style="width:100%; height:100%;"></div>
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"><\/script>
    
    <script>
        let map = null;
        const logs = [];
        
        function log(msg) {
            console.log('[MAP]', msg);
            logs.push(new Date().toLocaleTimeString() + ' ' + msg);
            if (logs.length > 25) logs.shift();
            const debugDiv = document.getElementById('debug');
            if (debugDiv) {
                debugDiv.innerHTML = logs.map((l, i) => '<div style="margin:2px 0">' + l + '<\/div>').join('');
            }
        }
        
        // Initialize map immediately
        function createMap() {
            log('Creating map...');
            try {
                const mapDiv = document.getElementById('map');
                if (!mapDiv) {
                    log('ERROR: No map div found!');
                    return false;
                }
                
                log('Map div size: ' + mapDiv.clientWidth + 'x' + mapDiv.clientHeight);
                
                map = L.map('map', {
                    attributionControl: true,
                    zoomControl: true,
                    preferCanvas: true
                });
                
                log('Map object created');
                
                // Set initial view
                map.setView([20, 0], 2);
                log('View set to [20,0] zoom 2');
                
                // Add OSM tiles
                const tileLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                    attribution: '© OpenStreetMap contributors',
                    maxZoom: 19,
                });
                tileLayer.addTo(map);
                log('Tile layer added');
                
                return true;
            } catch (e) {
                log('ERROR creating map: ' + e.message);
                return false;
            }
        }
        
        function initMap(data) {
            log('=== initMap called ===');
            
            log('Data type: ' + typeof data);
            log('Data keys: ' + (data ? Object.keys(data).join(',') : 'null'));
            
            if (!data) {
                log('ERROR: data is null/undefined');
                return;
            }
            
            if (!data.areas) {
                log('ERROR: No areas in data');
                log('Available keys: ' + Object.keys(data).join(','));
                return;
            }
            
            log('✓ Data received with ' + data.areas.length + ' areas');
            
            if (!map) {
                log('Map not created yet, creating now...');
                if (!createMap()) return;
            }
            
            log('Processing ' + data.areas.length + ' areas');
            const allCoords = [];
            
            data.areas.forEach((area, idx) => {
                try {
                    log('--- Area ' + idx + ' ---');
                    
                    if (!area.geometry) {
                        log('Area ' + idx + ': NO GEOMETRY');
                        return;
                    }
                    
                    log('Geometry type: ' + area.geometry.type);
                    
                    if (!area.geometry.coordinates) {
                        log('Area ' + idx + ': NO COORDINATES');
                        return;
                    }
                    
                    log('Coords array length: ' + area.geometry.coordinates.length);
                    
                    const coords = area.geometry.coordinates[0];
                    if (!Array.isArray(coords)) {
                        log('Area ' + idx + ': coords[0] not array, type: ' + typeof coords);
                        return;
                    }
                    
                    log('Points in polygon: ' + coords.length);
                    log('First point: [' + coords[0][0] + ',' + coords[0][1] + ']');
                    log('Last point: [' + coords[coords.length-1][0] + ',' + coords[coords.length-1][1] + ']');
                    
                    // Convert GeoJSON [lng,lat] to Leaflet [lat,lng]
                    const leafletCoords = coords.map(c => [c[1], c[0]]);
                    
                    log('Converted to Leaflet format');
                    log('First Leaflet: [' + leafletCoords[0][0] + ',' + leafletCoords[0][1] + ']');
                    
                    allCoords.push(...leafletCoords);
                    
                    log('Creating polygon with ' + leafletCoords.length + ' points...');
                    
                    const poly = L.polygon(leafletCoords, {
                        color: '#FF0000',           // Red border
                        weight: 3,                 // Thicker border
                        opacity: 1.0,              // Full opacity
                        fillColor: '#FFFF00',      // Yellow fill
                        fillOpacity: 0.5,          // 50% fill opacity
                        className: 'campaign-area'
                    });
                    
                    poly.addTo(map);
                    poly.bindPopup('Area ' + (idx + 1) + '<br>' + (area.area_km2 || 0).toFixed(2) + ' km²<br>Units: ' + (area.units || 0));
                    
                    log('✓ Polygon added to map');
                    
                    // Add marker at first point
                    L.circleMarker([leafletCoords[0][0], leafletCoords[0][1]], {
                        radius: 6,
                        fillColor: '#FF0000',
                        color: '#000',
                        weight: 2,
                        opacity: 1,
                        fillOpacity: 0.8
                    }).addTo(map).bindPopup('Start Point');
                    
                    log('✓ Marker added');
                    
                } catch (e) {
                    log('✗ Area ' + idx + ' error: ' + e.message);
                    console.error(e);
                }
            });
            
            log('Total coords collected: ' + allCoords.length);
            
            if (allCoords.length > 2) {
                try {
                    log('Creating bounds from ' + allCoords.length + ' coords...');
                    const bounds = L.latLngBounds(allCoords);
                    log('Bounds NE: [' + bounds.getNorthEast().lat + ',' + bounds.getNorthEast().lng + ']');
                    log('Bounds SW: [' + bounds.getSouthWest().lat + ',' + bounds.getSouthWest().lng + ']');
                    
                    log('Fitting bounds with padding...');
                    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
                    log('✓ Bounds fitted, zoom now: ' + map.getZoom());
                } catch (e) {
                    log('✗ Bounds error: ' + e.message);
                    console.error(e);
                }
            } else {
                log('Not enough coords to fit bounds: ' + allCoords.length);
            }
        }
        
        // Create map on page load
        window.addEventListener('DOMContentLoaded', () => {
            log('Page loaded');
            createMap();
        });
    <\/script>
</body>
</html>
`;

export default function ExploreScreen() {
  const params = useLocalSearchParams();
  const insets = useSafeAreaInsets();
  const campaignId = params.campaignId ? Number(params.campaignId) : null;
  
  const [campaignData, setCampaignData] = useState<CampaignWithAreas | null>(null);
  const [loading, setLoading] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const webViewRef = useRef<WebView>(null);

  useEffect(() => {
    if (campaignId) {
      fetchCampaignData(campaignId);
    }
  }, [campaignId]);

  const fetchCampaignData = async (id: number) => {
    try {
      setLoading(true);
      const data = await campaignApi.getCampaignWithAreas(id);
      console.log('Campaign data fetched:', data);
      setCampaignData(data);
    } catch (error) {
      console.error('Failed to fetch campaign data:', error);
      Alert.alert('Error', 'Failed to load campaign data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleWebViewMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      console.log('Received from WebView:', message.type);
    } catch (error) {
      console.error('Error handling WebView message:', error);
    }
  };

  if (!campaignId) {
    return (
      <ThemedView style={styles.container}>
        <View style={styles.messageContainer}>
          <ThemedText type="title">Map View</ThemedText>
          <ThemedText style={styles.messageText}>
            Click on a campaign from the home screen to view its areas on the map.
          </ThemedText>
        </View>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      {campaignData && (
        <View style={styles.infoBar}>
          <ThemedText type="subtitle" numberOfLines={1}>
            {campaignData.campaign.campaign_name}
          </ThemedText>
          <ThemedText style={styles.infoText}>
            {campaignData.areas.length} area{campaignData.areas.length !== 1 ? 's' : ''} • {campaignData.campaign.total_area_km2.toFixed(2)} km²
          </ThemedText>
        </View>
      )}

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
          <ThemedText style={styles.loadingText}>Loading map...</ThemedText>
        </View>
      )}

      <WebView
        key={campaignData ? `map-${campaignData.campaign.id}` : 'map-loading'}
        ref={webViewRef}
        source={{ html: MAP_HTML }}
        style={styles.webView}
        onMessage={handleWebViewMessage}
        scalesPageToFit={false}
        scrollEnabled={true}
        javaScriptEnabled={true}
        startInLoadingState={true}
        injectedJavaScript={
          campaignData
            ? `
          (function() {
            console.log('[INJECT] Setup starting');
            
            // Store the campaign data
            window.injectedCampaignData = ${JSON.stringify({
              ...campaignData,
              areas: campaignData.areas.map(area => ({
                ...area,
                geometry: typeof area.geometry === 'string' ? JSON.parse(area.geometry) : area.geometry
              }))
            })};
            
            console.log('[INJECT] Data stored: ' + (window.injectedCampaignData.areas ? window.injectedCampaignData.areas.length : 0) + ' areas');
            
            // Try to init map immediately, or wait for it
            function tryInitMap() {
              if (window.initMap && typeof window.initMap === 'function' && window.injectedCampaignData) {
                console.log('[INJECT] Calling initMap with ' + window.injectedCampaignData.areas.length + ' areas');
                window.injectedCampaignData.__initialized = true;
                window.initMap(window.injectedCampaignData);
              } else {
                console.log('[INJECT] Not ready yet: initMap=' + (typeof window.initMap) + ', data=' + (window.injectedCampaignData ? 'yes' : 'no'));
                setTimeout(tryInitMap, 100);
              }
            }
            
            // Wait a bit for map to load
            setTimeout(tryInitMap, 500);
          })();
          true;
        `
            : undefined
        }
        onLoadEnd={() => {
          console.log('[WEBVIEW] Page loaded');
        }}
        renderLoading={() => (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
        )}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  messageText: {
    marginTop: 16,
    textAlign: 'center',
    opacity: 0.7,
  },
  infoBar: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoText: {
    fontSize: 14,
    opacity: 0.7,
    marginTop: 4,
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
});
