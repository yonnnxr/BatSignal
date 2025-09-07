import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';
import { AlertConfig, AlertType } from '../types';

export class AlertService {
  private static sound: Audio.Sound | null = null;
  private static vibrationInterval: NodeJS.Timeout | null = null;
  private static isActive = false;

  static async startAlert(type: AlertType, config: AlertConfig): Promise<void> {
    if (this.isActive) {
      await this.stopAlert();
    }

    this.isActive = true;

    // Iniciar vibração
    if (config.vibration) {
      this.startVibration();
    }

    // Iniciar som
    if (config.sound) {
      await this.startSound(type);
    }

    // Parar automaticamente após a duração configurada
    setTimeout(async () => {
      await this.stopAlert();
    }, config.duration * 1000);
  }

  static async stopAlert(): Promise<void> {
    this.isActive = false;

    // Parar vibração
    if (this.vibrationInterval) {
      clearInterval(this.vibrationInterval);
      this.vibrationInterval = null;
    }

    // Parar som
    if (this.sound) {
      try {
        await this.sound.stopAsync();
        await this.sound.unloadAsync();
        this.sound = null;
      } catch (error) {
        console.error('Erro ao parar som:', error);
      }
    }
  }

  private static startVibration(): void {
    // Vibração inicial forte
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    // Vibração contínua
    this.vibrationInterval = setInterval(() => {
      if (this.isActive) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      }
    }, 1000);
  }

  private static async startSound(type: AlertType): Promise<void> {
    try {
      // Configurar o modo de áudio
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });

      // Criar som de alerta (desabilitado temporariamente)
      const soundUri = this.getSoundUri(type);
      if (soundUri) {
        const { sound } = await Audio.Sound.createAsync(
          soundUri,
          {
            isLooping: true,
            volume: 1.0,
          }
        );

        this.sound = sound;
        await sound.playAsync();
      }
    } catch (error) {
      console.error('Erro ao iniciar som:', error);
    }
  }

  private static getSoundUri(type: AlertType): any {
    // Desabilitado temporariamente - sem arquivos de som
    return null;
  }

  static isAlertActive(): boolean {
    return this.isActive;
  }

  // Feedback tátil para botões
  static async buttonFeedback(): Promise<void> {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }

  // Feedback de sucesso
  static async successFeedback(): Promise<void> {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  // Feedback de erro
  static async errorFeedback(): Promise<void> {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }
}
