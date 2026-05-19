import { Campaign, CampaignWithAreas } from '@/types/campaign';
import { Distributor } from '@/types/distributor';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

let currentDistributor: Distributor | null = null;

// Set the current distributor context
export const setDistributorContext = (distributor: Distributor | null) => {
  currentDistributor = distributor;
  console.log('🔐 Distributor context set:', distributor?.id);
};

const logWithContext = (message: string, ...args: any[]) => {
  const contextStr = currentDistributor 
    ? `[Distributor ${currentDistributor.id}] ` 
    : '[No Distributor] ';
  console.log(contextStr + message, ...args);
};

console.log('📡 API URL:', API_BASE_URL);

export const campaignApi = {
  // Fetch all campaigns
  getCampaigns: async (): Promise<Campaign[]> => {
    try {
      logWithContext('🔄 Fetching campaigns from:', `${API_BASE_URL}/api/campaigns`);
      const response = await fetch(`${API_BASE_URL}/api/campaigns`);
      logWithContext('Response status:', response.status);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch campaigns`);
      }
      const data = await response.json();
      logWithContext('✅ Campaigns fetched:', data.campaigns.length);
      return data.campaigns;
    } catch (error) {
      logWithContext('❌ getCampaigns error:', error);
      throw error;
    }
  },

  // Fetch single campaign with areas
  getCampaignWithAreas: async (campaignId: number): Promise<CampaignWithAreas> => {
    try {
      logWithContext('🔄 Fetching campaign:', campaignId);
      const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch campaign details`);
      }
      const data = await response.json();
      logWithContext('✅ Campaign fetched:', campaignId);
      return data;
    } catch (error) {
      logWithContext('❌ getCampaignWithAreas error:', error);
      throw error;
    }
  },

  // Accept a campaign
  acceptCampaign: async (campaignId: number): Promise<Campaign> => {
    try {
      logWithContext('✅ Accepting campaign:', campaignId);
      const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          distributorId: currentDistributor?.id,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to accept campaign`);
      }
      const data = await response.json();
      logWithContext('✅ Campaign accepted:', campaignId);
      return data.campaign;
    } catch (error) {
      logWithContext('❌ acceptCampaign error:', error);
      throw error;
    }
  },

  // Decline a campaign
  declineCampaign: async (campaignId: number): Promise<Campaign> => {
    try {
      logWithContext('❌ Declining campaign:', campaignId);
      const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}/decline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          distributorId: currentDistributor?.id,
        }),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to decline campaign`);
      }
      const data = await response.json();
      logWithContext('✅ Campaign declined:', campaignId);
      return data.campaign;
    } catch (error) {
      logWithContext('❌ declineCampaign error:', error);
      throw error;
    }
  },
};
