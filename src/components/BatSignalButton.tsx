import React, { useState, useEffect } from 'react';
import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import { AlertService } from '../utils/alertService';
import { LocationService } from '../utils/location';
import { StorageService } from '../utils/storage';
import { AlertType, EmergencyAlert, LocationData } from '../types';

interface BatSignalButtonProps {
  onAlertActivated?: (alert: EmergencyAlert) => void;
}

const { width } = Dimensions.get('window');
const BUTTON_SIZE = width * 0.6;

export const BatSignalButton: React.FC<BatSignalButtonProps> = ({ onAlertActivated }) => {
  const [isActive, setIsActive] = useState(false);
  const [currentAlert, setCurrentAlert] = useState<EmergencyAlert | null>(null);
  
  const pulseAnim = new Animated.Value(1);

  useEffect(() => {
    if (isActive) {
      // Apenas animação de pulso simples
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }

    return () => {
      pulseAnim.stopAnimation();
    };
  }, [isActive]);

  const handlePress = async () => {
    if (isActive) {
      // Se já está ativo, cancelar
      await cancelAlert();
    } else {
      // Se não está ativo, ativar imediatamente
      await activateEmergencyAlert();
    }
  };


  const activateEmergencyAlert = async () => {
    try {
      // Verificar se já está ativo para evitar múltiplas ativações
      if (isActive) return;
      
      setIsActive(true);
      
      // Obter localização atual
      const location = await LocationService.getCurrentLocation();
      if (!location) {
        Alert.alert('Erro', 'Não foi possível obter sua localização');
        setIsActive(false);
        return;
      }

      // Obter configurações de alerta
      const config = await StorageService.getAlertConfig();
      
      // Criar alerta de emergência
      const alert: EmergencyAlert = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        location,
        type: 'emergency',
        status: 'active',
      };

      // Salvar no histórico
      await StorageService.addAlert(alert);

      // Armazenar alerta atual
      setCurrentAlert(alert);

      // Iniciar alerta sonoro/vibratório
      await AlertService.startAlert('emergency', config);

      // Feedback de sucesso
      await AlertService.successFeedback();

      // Notificar callback IMEDIATAMENTE (apenas uma vez)
      // A HomeScreen cuida de abrir as opções de contato
      onAlertActivated?.(alert);
      
    } catch (error) {
      console.error('Erro ao ativar alerta:', error);
      Alert.alert('Erro', 'Não foi possível ativar o alerta de emergência');
      setIsActive(false);
      await AlertService.errorFeedback();
    }
  };

  // Removido: o popup de "Alerta Ativado" para não bloquear os alerts da HomeScreen

  const cancelAlert = async (alert?: EmergencyAlert) => {
    try {
      setIsActive(false);
      setCurrentAlert(null);
      await AlertService.stopAlert();
      
      // Atualizar status do alerta se existir
      if (alert?.id || currentAlert?.id) {
        await StorageService.updateAlert(
          alert?.id || currentAlert?.id || '', 
          { status: 'cancelled' }
        );
      }
      
      await AlertService.successFeedback();
    } catch (error) {
      console.error('Erro ao cancelar alerta:', error);
    }
  };


  return (
    <View style={styles.container}>
      
      {/* Removido anel externo ao ativar para manter apenas a borda do botão */}
      
      <Animated.View
        style={[
          styles.glowContainer,
          {
            transform: [{ scale: pulseAnim }],
          },
        ]}
        pointerEvents="box-none"
      >
        <View style={styles.buttonContainer} pointerEvents="box-none">
          <TouchableOpacity
            style={[
              styles.button,
              isActive && styles.activeButton,
              isActive && {
                shadowColor: '#FFD700',
                shadowOffset: { width: 0, height: 0 },
                shadowOpacity: 1,
                shadowRadius: 20,
                elevation: 20,
              },
            ]}
            onPress={handlePress}
            hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
            activeOpacity={0.8}
          >
            <Image
              source={require('../../assets/bat-logo.png')}
              style={[
                styles.batLogo,
                isActive && { tintColor: '#FFD700' }
              ]}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Text style={[
        styles.instructionText,
        isActive && styles.activeText
      ]}>
        {isActive
          ? '🚨 ALERTA ATIVO 🚨\nToque para cancelar'
          : 'Toque para ativar o Bat-Signal'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  glowContainer: {
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 10,
  },
  glowRing: {
    position: 'absolute',
    width: BUTTON_SIZE + 60,
    height: BUTTON_SIZE + 60,
    borderRadius: (BUTTON_SIZE + 60) / 2,
    borderWidth: 4,
    borderColor: '#FFD700',
    backgroundColor: 'rgba(255, 215, 0, 0.1)',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 30,
    elevation: 15,
    zIndex: -1,
  },
  buttonContainer: {
    borderRadius: BUTTON_SIZE / 2,
  },
  button: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BUTTON_SIZE / 2,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: '#333',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15,
  },
  activeButton: {
    backgroundColor: '#1a1a1a',
    borderColor: '#FFD700',
    borderWidth: 6,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,
    elevation: 15,
  },
  pressedButton: {
    backgroundColor: '#333',
  },
  batLogo: {
    width: BUTTON_SIZE * 0.6,
    height: BUTTON_SIZE * 0.6,
    tintColor: '#FFF',
  },
  instructionText: {
    marginTop: 30,
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
    lineHeight: 22,
  },
  activeText: {
    color: '#FFD700',
    fontWeight: 'bold',
    fontSize: 18,
  },
});
