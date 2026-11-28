import { Card, Col, Row, Typography } from 'antd';
import { GiftOutlined, StarOutlined, SwapOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import AccentButton from '../components/AccentButton';

const { Title, Paragraph, Text } = Typography;

const features = [
  {
    icon: <GiftOutlined />,
    title: 'Offrez votre savoir-faire',
    text: "Cours, réparation, design, cuisine : publiez ce que vous savez faire et aidez d'autres membres.",
  },
  {
    icon: <SwapOutlined />,
    title: 'Échangez du temps',
    text: 'Une heure donnée vaut une heure reçue, quelle que soit la compétence. Aucun argent ne circule.',
  },
  {
    icon: <StarOutlined />,
    title: 'Construisez la confiance',
    text: 'Après chaque échange, les membres se notent pour une communauté fiable et solidaire.',
  },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <div
        style={{
          background: COLORS.primary,
          borderRadius: 16,
          padding: '64px 24px',
          textAlign: 'center',
        }}
      >
        <Title style={{ color: '#fff', margin: 0, fontSize: 48 }}>Twiza</Title>
        <Title level={3} style={{ color: COLORS.accent, marginTop: 8, fontWeight: 400 }}>
          Chaque heure compte
        </Title>
        <Paragraph
          style={{ color: 'rgba(255,255,255,0.88)', maxWidth: 640, margin: '16px auto 32px', fontSize: 16 }}
        >
          <strong>Twiza</strong> (ثويزا) est une tradition amazighe d'entraide collective : on
          s'aide sans rien attendre en échange immédiat. Notre plateforme reprend ce principe pour
          échanger des compétences, une heure contre une heure.
        </Paragraph>

        {user ? (
          <AccentButton size="large" onClick={() => navigate('/profile')}>
            Voir mon profil
          </AccentButton>
        ) : (
          <AccentButton size="large" onClick={() => navigate('/register')}>
            Rejoindre Twiza
          </AccentButton>
        )}
      </div>

      <Row gutter={[24, 24]} style={{ marginTop: 32 }}>
        {features.map((feature) => (
          <Col xs={24} md={8} key={feature.title}>
            <Card style={{ height: '100%' }}>
              <div style={{ fontSize: 32, color: COLORS.primary }}>{feature.icon}</div>
              <Title level={4} style={{ marginTop: 12 }}>
                {feature.title}
              </Title>
              <Paragraph type="secondary" style={{ marginBottom: 0 }}>
                {feature.text}
              </Paragraph>
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ marginTop: 24, textAlign: 'center' }}>
        <Text>
          Sara donne <strong>2 h</strong> de cours d'anglais à Youssef : Sara gagne{' '}
          <strong style={{ color: COLORS.accent }}>+2 crédits</strong> et peut les utiliser pour
          demander de l'aide à un autre membre.
        </Text>
      </Card>
    </>
  );
}
