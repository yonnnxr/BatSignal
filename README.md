# BatSignal - Sistema de Emergência

Um aplicativo móvel inspirado no Bat-Signal do Batman, desenvolvido para situações de emergência. O aplicativo permite que usuários ativem rapidamente um alerta de emergência que registra sua localização e notifica contatos pré-configurados.

## 🦇 Funcionalidades

### Principais
- **Botão de Emergência**: Toque para ativar; toque novamente para cancelar
- **Localização Automática**: Registra coordenadas GPS e endereço atual
- **Alertas Sonoros e Táteis**: Vibração e sons de alerta personalizáveis
- **Contatos de Emergência**: Gerenciamento de contatos para notificação
- **Histórico de Alertas**: Registro de todos os alertas ativados

### Funcionalidades de Segurança
- **Cancelamento Rápido**: Possibilidade de cancelar o alerta antes ou depois da ativação
- **Notificação Automática**: SMS e ligações para contatos de emergência
- **Compartilhamento de Localização**: Link do Google Maps enviado automaticamente

## 🛠️ Tecnologias Utilizadas

- **React Native** com Expo
- **TypeScript** para tipagem estática
- **Expo Location** para serviços de geolocalização
- **Expo Haptics** para feedback tátil
- **Expo AV** para alertas sonoros
- **AsyncStorage** para persistência de dados

## 📱 Como Usar

1. **Configuração Inicial**
   - Adicione contatos de emergência
   - Permita acesso à localização
   - Configure preferências de alerta

2. **Ativação de Emergência**
   - Toque no botão central
   - O alerta será ativado imediatamente

3. **Durante um Alerta**
   - Sua localização é registrada
   - Contatos são notificados via SMS
   - Opção de fazer ligações diretas
   - Possibilidade de cancelar o alerta

## 🎨 Design

O aplicativo segue um tema minimalista em preto e branco, inspirado na estética do Batman:

- **Cores Principais**: Preto (#000), Branco (#FFF), Dourado (#FFD700)
- **Tipografia**: Fontes bold para títulos, regular para texto
- **Animações**: Efeitos de pulso e brilho no botão principal
- **Interface**: Design limpo e intuitivo para uso em situações de estresse

## 🔧 Instalação e Desenvolvimento

```bash
# Instalar dependências
npm install

# Iniciar o servidor de desenvolvimento
npm start

# Executar no iOS
npm run ios

# Executar no Android
npm run android
```

## 📋 Permissões Necessárias

- **Localização**: Para registrar coordenadas GPS
- **Microfone**: Para alertas sonoros
- **Contatos**: Para acesso aos contatos de emergência
- **SMS**: Para envio de mensagens automáticas


## 📁 Estrutura do Projeto

```
BatSignal/
├── src/
│   ├── components/
│   │   └── BatSignalButton.tsx    # Botão principal do aplicativo
│   ├── screens/
│   │   └── HomeScreen.tsx         # Tela principal
│   ├── types/
│   │   └── index.ts               # Definições TypeScript
│   └── utils/
│       ├── alertService.ts        # Gerenciamento de alertas
│       ├── location.ts            # Serviços de localização
│       └── storage.ts             # Persistência de dados
├── assets/                        # Recursos visuais
└── App.tsx                        # Componente raiz
```

---

**Desenvolvido com ❤️ para manter você seguro**
