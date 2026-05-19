export interface Distributor {
  id: number;
  uuid: string;
  name: string;
  phone: string;
  email: string;
  is_active: boolean;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  distributor: Distributor;
  token?: string;
}
