import { Campaign, CampaignWithAreas } from '@/types/campaign';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

console.log('📡 API URL:', API_BASE_URL);

export const campaignApi = {
  // Fetch all campaigns
  getCampaigns: async (): Promise<Campaign[]> => {
    try {
      console.log('🔄 Fetching campaigns from:', `${API_BASE_URL}/api/campaigns`);
      const response = await fetch(`${API_BASE_URL}/api/campaigns`);
      console.log('Response status:', response.status);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch campaigns`);
      }
      const data = await response.json();
      console.log('✅ Campaigns fetched:', data.campaigns.length);
      return data.campaigns;
    } catch (error) {
      console.error('❌ getCampaigns error:', error);
      throw error;
    }
  },

  // Fetch single campaign with areas
  getCampaignWithAreas: async (campaignId: number): Promise<CampaignWithAreas> => {
    try {
      console.log('🔄 Fetching campaign:', campaignId);
      const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}`);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to fetch campaign details`);
      }
      const data = await response.json();
      console.log('✅ Campaign fetched:', campaignId);
      return data;
    } catch (error) {
      console.error('❌ getCampaignWithAreas error:', error);
      throw error;
    }
  },

  // Accept a campaign
  acceptCampaign: async (campaignId: number): Promise<Campaign> => {
    try {
      console.log('✅ Accepting campaign:', campaignId);
      const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}/accept`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to accept campaign`);
      }
      const data = await response.json();
      console.log('✅ Campaign accepted:', campaignId);
      return data.campaign;
    } catch (error) {
      console.error('❌ acceptCampaign error:', error);
      throw error;
    }
  },

  // Decline a campaign
  declineCampaign: async (campaignId: number): Promise<Campaign> => {
    try {
      console.log('❌ Declining campaign:', campaignId);
      const response = await fetch(`${API_BASE_URL}/api/campaign/${campaignId}/decline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Failed to decline campaign`);
      }
      const data = await response.json();
      console.log('✅ Campaign declined:', campaignId);
      return data.campaign;
    } catch (error) {
      console.error('❌ declineCampaign error:', error);
      throw error;
    }
  },
};
