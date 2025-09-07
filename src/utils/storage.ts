import AsyncStorage from '@react-native-async-storage/async-storage';
import { EmergencyContact, AlertConfig, EmergencyAlert } from '../types';

const STORAGE_KEYS = {
  EMERGENCY_CONTACTS: '@BatSignal:emergency_contacts',
  ALERT_CONFIG: '@BatSignal:alert_config',
  ALERT_HISTORY: '@BatSignal:alert_history',
} as const;

export class StorageService {
  // Contatos de emergência
  static async getEmergencyContacts(): Promise<EmergencyContact[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.EMERGENCY_CONTACTS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar contatos de emergência:', error);
      return [];
    }
  }

  static async saveEmergencyContacts(contacts: EmergencyContact[]): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.EMERGENCY_CONTACTS, JSON.stringify(contacts));
    } catch (error) {
      console.error('Erro ao salvar contatos de emergência:', error);
    }
  }

  static async addEmergencyContact(contact: EmergencyContact): Promise<void> {
    const contacts = await this.getEmergencyContacts();
    contacts.push(contact);
    await this.saveEmergencyContacts(contacts);
  }

  static async removeEmergencyContact(contactId: string): Promise<void> {
    const contacts = await this.getEmergencyContacts();
    const filteredContacts = contacts.filter(contact => contact.id !== contactId);
    await this.saveEmergencyContacts(filteredContacts);
  }

  // Configurações de alerta
  static async getAlertConfig(): Promise<AlertConfig> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ALERT_CONFIG);
      return data ? JSON.parse(data) : {
        sound: true,
        vibration: true,
        flashlight: true,
        duration: 30,
      };
    } catch (error) {
      console.error('Erro ao carregar configurações de alerta:', error);
      return {
        sound: true,
        vibration: true,
        flashlight: true,
        duration: 30,
      };
    }
  }

  static async saveAlertConfig(config: AlertConfig): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ALERT_CONFIG, JSON.stringify(config));
    } catch (error) {
      console.error('Erro ao salvar configurações de alerta:', error);
    }
  }

  // Histórico de alertas
  static async getAlertHistory(): Promise<EmergencyAlert[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.ALERT_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Erro ao carregar histórico de alertas:', error);
      return [];
    }
  }

  static async addAlert(alert: EmergencyAlert): Promise<void> {
    const history = await this.getAlertHistory();
    history.unshift(alert); // Adiciona no início da lista
    
    // Manter apenas os últimos 50 alertas
    const limitedHistory = history.slice(0, 50);
    
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ALERT_HISTORY, JSON.stringify(limitedHistory));
    } catch (error) {
      console.error('Erro ao salvar alerta no histórico:', error);
    }
  }

  static async updateAlert(alertId: string, updates: Partial<EmergencyAlert>): Promise<void> {
    const history = await this.getAlertHistory();
    const alertIndex = history.findIndex(alert => alert.id === alertId);
    
    if (alertIndex !== -1) {
      history[alertIndex] = { ...history[alertIndex], ...updates };
      try {
        await AsyncStorage.setItem(STORAGE_KEYS.ALERT_HISTORY, JSON.stringify(history));
      } catch (error) {
        console.error('Erro ao atualizar alerta:', error);
      }
    }
  }
}
