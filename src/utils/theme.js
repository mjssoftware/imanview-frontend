export const COLORS = {
  primary: '#019451', 
  secondary: '#D4AF37', 
  background: '#06221C', 
  surface: '#0A2E26', 
  surfaceLight: '#123D33',
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textMuted: '#6B827E',
  success: '#2E7D32',
  error: '#D32F2F',
  warning: '#FFA000',
  info: '#1976D2',
  border: '#1A4D41',
  message: {
    sent: '#019451', 
    received: '#123D33', 
    sentText: '#FFFFFF',
    receivedText: '#FFFFFF',
    time: '#8BA19D',
    status: {
      sent: '#6B827E',
      delivered: '#4CAF50',
      read: '#D4AF37', 
      error: '#F44336',
    },
  },
  call: {
    incoming: '#4CAF50',
    outgoing: '#2196F3',
    missed: '#F44336',
    rejected: '#FF6B6B',
  },
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
};

export const SHADOWS = {
  small: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 4,
  },
  large: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 4,
  },
};