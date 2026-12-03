// theme.js
export const colors = {
  primary: '#1976D2',   // typical Material Blue
  primaryDark: '#0D47A1',
  secondary: '#424242',
  background: '#FFFFFF',
  card: '#F9FAFC',
  text: '#212121',
  textSecondary: '#757575',
  border: '#E0E0E0',
};

export const commonStyles = {
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 30,
    textAlign: 'center',
  },
  buttonFilled: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  buttonOutline: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonTextFilled: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonTextOutline: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  tileContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tile: {
    backgroundColor: colors.card,
    width: '48%',
    aspectRatio: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  tileText: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
    marginTop: 8,
  },
};
