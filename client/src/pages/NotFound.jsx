import { Button, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { COLORS } from '../theme';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Result
        status="404"
        title={<span style={{ fontWeight: 800, color: COLORS.primary }}>Page introuvable</span>}
        subTitle="La page que vous cherchez n'existe pas ou a été déplacée."
        extra={
          <Button
            type="primary"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/')}
            style={{ borderRadius: 12, height: 40, fontWeight: 600 }}
          >
            Retour à l'accueil
          </Button>
        }
      />
    </div>
  );
}
