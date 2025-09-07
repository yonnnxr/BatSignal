export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface LocationData {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp: number;
}

export interface AlertConfig {
  sound: boolean;
  vibration: boolean;
  flashlight: boolean;
  duration: number;
}

export interface EmergencyAlert {
  id: string;
  timestamp: number;
  location: LocationData;
  type: 'emergency' | 'help' | 'medical';
  message?: string;
  status: 'active' | 'resolved' | 'cancelled';
}

export type AlertType = 'emergency' | 'help' | 'medical';
