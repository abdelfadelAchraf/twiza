export const COLORS = {
  primary: '#2B3FA3', // bleu Majorelle
  background: '#EAEEFA', // bleu très clair
  accent: '#E6A817', // safran
  text: '#1F2937',
};

export const theme = {
  token: {
    colorPrimary: COLORS.primary,
    colorBgLayout: COLORS.background,
    colorWarning: COLORS.accent,
    colorTextBase: COLORS.text,
    borderRadius: 8,
  },
  components: {
    Layout: {
      headerBg: COLORS.primary,
      headerColor: '#ffffff',
      headerHeight: 64,
      headerPadding: '0 24px',
      footerBg: COLORS.background,
    },
    Menu: {
      darkItemBg: 'transparent',
      darkItemColor: 'rgba(255, 255, 255, 0.85)',
      darkItemHoverBg: 'rgba(255, 255, 255, 0.12)',
      darkItemSelectedBg: 'rgba(255, 255, 255, 0.2)',
      darkItemSelectedColor: '#ffffff',
    },
    Rate: {
      starColor: COLORS.accent,
    },
  },
};
