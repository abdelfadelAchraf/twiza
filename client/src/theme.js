export const COLORS = {
  primary: '#2B3FA3', // Bleu Majorelle
  background: '#F8FAFC', // Fond clair moderne
  accent: '#E6A817', // Safran
  text: '#111827',
  border: '#E5E7EB',
};

export const theme = {
  token: {
    fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    colorPrimary: COLORS.primary,
    colorBgLayout: COLORS.background,
    colorWarning: COLORS.accent,
    colorTextBase: COLORS.text,
    borderRadius: 8,
  },
  components: {
    Layout: {
      headerBg: '#FFFFFF',
      headerColor: COLORS.text,
      headerHeight: 64,
      headerPadding: '0 24px',
      footerBg: '#FFFFFF',
    },
    Menu: {
      itemBorderRadius: 8,
      itemColor: '#4B5563',
      itemSelectedColor: COLORS.primary,
      itemSelectedBg: 'rgba(43, 63, 163, 0.08)',
    },
    Card: {
      borderRadiusLG: 10,
    },
    Button: {
      borderRadius: 8,
      borderRadiusLG: 8,
      borderRadiusSM: 6,
    },
    Input: {
      borderRadius: 8,
      borderRadiusLG: 8,
    },
    Rate: {
      starColor: COLORS.accent,
    },
  },
};
