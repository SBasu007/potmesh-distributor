export interface Campaign {
  id: number;
  campaign_name: string;
  leaflet_amount: number;
  distributor_note?: string;
  total_units: number;
  total_area_km2: number;
  total_price: number;
  status: 'pending' | 'accepted' | 'declined' | 'completed';
  company_id: number;
  distributor_id?: number;
  created_at: string;
  accepted_at?: string;
  declined_at?: string;
}

export interface CampaignArea {
  id: number;
  campaign_id: number;
  geometry: {
    type: 'Polygon';
    coordinates: number[][][];
  };
  units: number;
  area_km2: number;
  created_at: string;
}

export interface CampaignWithAreas {
  campaign: Campaign;
  areas: CampaignArea[];
}
