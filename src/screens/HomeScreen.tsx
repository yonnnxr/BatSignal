import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { BatSignalButton } from '../components/BatSignalButton';
import { ContactModal } from '../components/ContactModal';
import { LocationService } from '../utils/location';
import { StorageService } from '../utils/storage';
import { EmergencyAlert, LocationData, EmergencyContact } from '../types';

export const HomeScreen: React.FC = () => {
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    loadEmergencyContacts();
    getCurrentLocation();
  }, []);

  const loadEmergencyContacts = async () => {
    const contacts = await StorageService.getEmergencyContacts();
    setEmergencyContacts(contacts);
  };

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    const location = await LocationService.getCurrentLocation();
    setCurrentLocation(location);
    setIsLoadingLocation(false);
  };

  const handleAlertActivated = async (alert: EmergencyAlert) => {
    // Enviar notificações para contatos de emergência
    await notifyEmergencyContacts(alert);
  };

  const notifyEmergencyContacts = async (alert: EmergencyAlert) => {
    if (emergencyContacts.length === 0) {
      Alert.alert(
        'Sem Contatos',
        'Você não possui contatos de emergência cadastrados. Deseja adicionar agora?',
        [
          { text: 'Não', style: 'cancel' },
          { text: 'Sim', onPress: () => setShowContactModal(true) },
        ]
      );
      return;
    }

    // Preparar mensagem de emergência
    const locationText = alert.location.address || 
      LocationService.formatCoordinates(alert.location);
    const mapsUrl = LocationService.getGoogleMapsUrl(alert.location);
    
    const message = `🚨 ALERTA DE EMERGÊNCIA 🚨\n\nEu preciso de ajuda!\n\nLocalização: ${locationText}\n\nMapa: ${mapsUrl}\n\nEnviado pelo BatSignal às ${new Date(alert.timestamp).toLocaleString()}`;

    // Mostrar opções de contato
    const contactButtons = emergencyContacts.map((contact, index) => ({
      text: `Ligar para ${contact.name}`,
      onPress: () => callContact(contact.phone),
    }));

    Alert.alert(
      'Notificar Contatos',
      'Como deseja contatar seus contatos de emergência?',
      [
        ...contactButtons,
        {
          text: 'Enviar SMS',
          onPress: () => sendSMSToContacts(message),
        },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const callContact = async (phoneNumber: string) => {
    try {
      const url = `tel:${phoneNumber}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Erro', 'Não foi possível fazer a ligação');
      }
    } catch (error) {
      console.error('Erro ao fazer ligação:', error);
      Alert.alert('Erro', 'Não foi possível fazer a ligação');
    }
  };

  const sendSMSToContacts = async (message: string) => {
    try {
      const phoneNumbers = emergencyContacts.map(contact => contact.phone).join(',');
      const url = `sms:${phoneNumbers}?body=${encodeURIComponent(message)}`;
      const canOpen = await Linking.canOpenURL(url);
      if (canOpen) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Erro', 'Não foi possível abrir o aplicativo de SMS');
      }
    } catch (error) {
      console.error('Erro ao enviar SMS:', error);
      Alert.alert('Erro', 'Não foi possível enviar SMS');
    }
  };

  const handleSaveContact = async (name: string, phone: string) => {
    try {
      const newContact: EmergencyContact = {
        id: Date.now().toString(),
        name,
        phone,
        relationship: 'Emergência',
      };
      await StorageService.addEmergencyContact(newContact);
      await loadEmergencyContacts();
      Alert.alert('Sucesso', 'Contato adicionado com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar contato:', error);
      Alert.alert('Erro', 'Não foi possível salvar o contato');
    }
  };

  const openLocationInMaps = () => {
    if (currentLocation) {
      const url = LocationService.getGoogleMapsUrl(currentLocation);
      Linking.openURL(url);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#000" />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>BAT SIGNAL</Text>
          <Text style={styles.subtitle}>Sistema de Emergência</Text>
        </View>

        {/* Botão Principal */}
        <View style={styles.buttonSection}>
          <BatSignalButton onAlertActivated={handleAlertActivated} />
        </View>

        {/* Informações de Localização */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Localização Atual</Text>
          {isLoadingLocation ? (
            <Text style={styles.loadingText}>Obtendo localização...</Text>
          ) : currentLocation ? (
            <TouchableOpacity onPress={openLocationInMaps} style={styles.locationContainer}>
              <Text style={styles.locationText}>
                {currentLocation.address || LocationService.formatCoordinates(currentLocation)}
              </Text>
              <Text style={styles.locationHint}>Toque para abrir no mapa</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={getCurrentLocation} style={styles.retryButton}>
              <Text style={styles.retryText}>Tentar obter localização</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Contatos de Emergência */}
        <View style={styles.infoSection}>
          <Text style={styles.sectionTitle}>Contatos de Emergência</Text>
          {emergencyContacts.length > 0 ? (
            emergencyContacts.map((contact) => (
              <View key={contact.id} style={styles.contactItem}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <Text style={styles.contactPhone}>{contact.phone}</Text>
              </View>
            ))
          ) : (
            <TouchableOpacity onPress={() => setShowContactModal(true)} style={styles.addContactButton}>
              <Text style={styles.addContactText}>+ Adicionar Contato</Text>
            </TouchableOpacity>
          )}
          
          {emergencyContacts.length > 0 && (
            <TouchableOpacity onPress={() => setShowContactModal(true)} style={styles.addMoreButton}>
              <Text style={styles.addMoreText}>+ Adicionar Mais</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Instruções */}
        <View style={styles.instructionsSection}>
          <Text style={styles.instructionsTitle}>Como Usar</Text>
          <Text style={styles.instructionsText}>
            1. Toque no botão para ativar o alerta{'\n'}
            2. O alerta será ativado com vibração{'\n'}
            3. Sua localização será registrada{'\n'}
            4. Contatos de emergência serão notificados{'\n'}
            5. Toque novamente para cancelar o alerta
          </Text>
        </View>
      </ScrollView>

      <ContactModal
        visible={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSave={handleSaveContact}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#AAA',
    marginTop: 5,
  },
  buttonSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  infoSection: {
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 15,
  },
  loadingText: {
    color: '#AAA',
    fontStyle: 'italic',
  },
  locationContainer: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#333',
  },
  locationText: {
    color: '#FFF',
    fontSize: 16,
  },
  locationHint: {
    color: '#AAA',
    fontSize: 12,
    marginTop: 5,
  },
  retryButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  retryText: {
    color: '#FFF',
    fontSize: 16,
  },
  contactItem: {
    backgroundColor: '#1a1a1a',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#333',
  },
  contactName: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  contactPhone: {
    color: '#AAA',
    fontSize: 14,
    marginTop: 2,
  },
  addContactButton: {
    backgroundColor: '#333',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#555',
    borderStyle: 'dashed',
  },
  addContactText: {
    color: '#FFF',
    fontSize: 16,
  },
  addMoreButton: {
    marginTop: 10,
    padding: 10,
    alignItems: 'center',
  },
  addMoreText: {
    color: '#AAA',
    fontSize: 14,
  },
  instructionsSection: {
    marginTop: 30,
    marginBottom: 40,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 15,
  },
  instructionsText: {
    color: '#AAA',
    fontSize: 14,
    lineHeight: 20,
  },
});
