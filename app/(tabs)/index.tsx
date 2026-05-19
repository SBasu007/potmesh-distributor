import { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Campaign } from '@/types/campaign';
import { campaignApi, setDistributorContext } from '@/services/campaign-api';
import { useAuth } from '@/contexts/AuthContext';
import { router } from 'expo-router';

export default function HomeScreen() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const { distributor, logout } = useAuth();
  const insets = useSafeAreaInsets();

  // Set distributor context in campaignApi
  useEffect(() => {
    if (distributor) {
      console.log('📍 Setting distributor context:', distributor.id);
      setDistributorContext(distributor);
    }
  }, [distributor]);

  const fetchCampaigns = async () => {
    try {
      const data = await campaignApi.getCampaigns();
      setCampaigns(data);
    } catch (error) {
      console.error('Failed to fetch campaigns:', error);
      Alert.alert('Error', 'Failed to load campaigns. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCampaigns();
  };

  const handleAccept = async (campaignId: number) => {
    try {
      setActionLoading(campaignId);
      await campaignApi.acceptCampaign(campaignId);
      Alert.alert('Success', 'Campaign accepted! View it on the map.', [
        {
          text: 'View Map',
          onPress: () => router.push(`/(tabs)/explore?campaignId=${campaignId}`),
        },
        {
          text: 'OK',
          style: 'cancel',
        },
      ]);
      fetchCampaigns();
    } catch (error) {
      console.error('Failed to accept campaign:', error);
      Alert.alert('Error', 'Failed to accept campaign. Please try again.');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (campaignId: number) => {
    Alert.alert(
      'Decline Campaign',
      'Are you sure you want to decline this campaign?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: async () => {
            try {
              setActionLoading(campaignId);
              await campaignApi.declineCampaign(campaignId);
              Alert.alert('Success', 'Campaign declined.');
              fetchCampaigns();
            } catch (error) {
              console.error('Failed to decline campaign:', error);
              Alert.alert('Error', 'Failed to decline campaign. Please try again.');
            } finally {
              setActionLoading(null);
            }
          },
        },
      ]
    );
  };

  const handleViewMap = (campaignId: number) => {
    router.push(`/(tabs)/explore?campaignId=${campaignId}`);
  };

  const renderCampaignCard = (campaign: Campaign) => {
    const isProcessing = actionLoading === campaign.id;
    const isPending = campaign.status === 'pending';
    const isAccepted = campaign.status === 'accepted';

    return (
      <TouchableOpacity
        key={campaign.id}
        onPress={() => handleViewMap(campaign.id)}
        activeOpacity={0.7}
      >
        <ThemedView style={styles.card}>
          <View style={styles.cardHeader}>
            <ThemedText type="subtitle">{campaign.campaign_name}</ThemedText>
            <View style={[styles.badge, styles[`badge_${campaign.status}`]]}>
              <Text style={styles.badgeText}>{campaign.status.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.cardDetails}>
            <ThemedText style={styles.detailText}>
              📋 Leaflets: {campaign.leaflet_amount}
            </ThemedText>
            <ThemedText style={styles.detailText}>
              🏘️ Units: {campaign.total_units}
            </ThemedText>
            <ThemedText style={styles.detailText}>
              📏 Area: {campaign.total_area_km2.toFixed(2)} km²
            </ThemedText>
            <ThemedText style={styles.detailText}>
              💰 Price: Rs. {campaign.total_price.toFixed(2)}
            </ThemedText>
            {campaign.distributor_note && (
              <ThemedText style={styles.noteText}>
                📝 {campaign.distributor_note}
              </ThemedText>
            )}
          </View>

          {isPending && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.button, styles.declineButton, isProcessing && styles.buttonDisabled]}
                onPress={() => {
                  handleDecline(campaign.id);
                }}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Decline</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.acceptButton, isProcessing && styles.buttonDisabled]}
                onPress={() => {
                  handleAccept(campaign.id);
                }}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Accept</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          {isAccepted && (
            <TouchableOpacity
              style={[styles.button, styles.mapButton]}
              onPress={() => handleViewMap(campaign.id)}
            >
              <Text style={styles.buttonText}>View on Map 🗺️</Text>
            </TouchableOpacity>
          )}
        </ThemedView>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator size="large" color="#007AFF" />
        <ThemedText style={styles.loadingText}>Loading campaigns...</ThemedText>
      </ThemedView>
    );
  }

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              console.log('🔄 Logout initiated for distributor:', distributor?.id);
              await logout();
              console.log('✅ Logout successful');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            {distributor && (
              <>
                <ThemedText style={styles.distributorName}>
                  👤 {distributor.name}
                </ThemedText>
                <ThemedText style={styles.distributorInfo}>
                  ID: {distributor.id.substring(0, 8)}...
                </ThemedText>
              </>
            )}
          </View>
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        </View>
        <ThemedText style={styles.subtitle}>
          {campaigns.length} campaign{campaigns.length !== 1 ? 's' : ''} available
        </ThemedText>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {campaigns.length === 0 ? (
          <ThemedView style={styles.emptyState}>
            <ThemedText style={styles.emptyText}>No campaigns available</ThemedText>
          </ThemedView>
        ) : (
          campaigns.map(renderCampaignCard)
        )}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
  },
  header: {
    padding: 16,
    paddingTop: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  distributorName: {
    fontSize: 16,
    fontWeight: '600',
  },
  distributorInfo: {
    fontSize: 11,
    marginTop: 2,
    opacity: 0.6,
  },
  logoutButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15,
    shadowRadius: 2,
    elevation: 2,
  },
  logoutButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  subtitle: {
    marginTop: 0,
    opacity: 0.65,
    fontSize: 13,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 0.5,
    borderColor: '#e0e0e0',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
    minWidth: 70,
    alignItems: 'center',
  },
  badge_pending: {
    backgroundColor: '#FFA500',
  },
  badge_accepted: {
    backgroundColor: '#4CAF50',
  },
  badge_declined: {
    backgroundColor: '#F44336',
  },
  badge_completed: {
    backgroundColor: '#2196F3',
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  cardDetails: {
    gap: 10,
    marginBottom: 16,
  },
  detailText: {
    fontSize: 13,
    lineHeight: 20,
  },
  noteText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 6,
    opacity: 0.75,
    paddingLeft: 8,
    borderLeftWidth: 2,
    borderLeftColor: '#0891b2',
    paddingVertical: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  acceptButton: {
    backgroundColor: '#10b981',
  },
  declineButton: {
    backgroundColor: '#ef4444',
  },
  mapButton: {
    backgroundColor: '#0891b2',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
    marginTop: 48,
  },
  emptyText: {
    opacity: 0.6,
    fontSize: 16,
  },
});
