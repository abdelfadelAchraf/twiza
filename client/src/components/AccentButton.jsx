import { Button, ConfigProvider } from 'antd';
import { COLORS } from '../theme';

export default function AccentButton(props) {
  return (
    <ConfigProvider
      theme={{
        components: {
          Button: {
            colorPrimary: COLORS.accent,
            colorPrimaryHover: '#F0B93A',
            colorPrimaryActive: '#C99112',
            primaryColor: COLORS.text,
            fontWeight: 600,
          },
        },
      }}
    >
      <Button type="primary" {...props} />
    </ConfigProvider>
  );
}
