import { useState, useEffect } from 'react';
import { StyleSheet, ScrollView, View, Text, TouchableOpacity, ActivityIndicator, Alert, RefreshControl } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Campaign } from '@/types/campaign';
import { campaignApi } from '@/services/campaign-api';
import { router } from 'expo-router';

export default function HomeScreen() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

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
              💰 Price: ${campaign.total_price.toFixed(2)}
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

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title">Campaigns</ThemedText>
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
    padding: 20,
    paddingTop: 60,
  },
  subtitle: {
    marginTop: 4,
    opacity: 0.7,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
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
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailText: {
    fontSize: 14,
  },
  noteText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 4,
    opacity: 0.8,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  declineButton: {
    backgroundColor: '#F44336',
  },
  mapButton: {
    backgroundColor: '#2196F3',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    opacity: 0.6,
  },
});
