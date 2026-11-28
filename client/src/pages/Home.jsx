import { useState } from 'react';
import { Typography, Row, Col, Card, Tag, Button, Space, Avatar } from 'antd';
import {
  ArrowRightOutlined,
  ClockCircleOutlined,
  SwapOutlined,
  StarFilled,
  GiftOutlined,
  SafetyCertificateOutlined,
  CheckCircleFilled,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

const { Title, Paragraph, Text } = Typography;

const categories = [
  { id: 'all', label: 'Tous les services' },
  { id: 'languages', label: 'Cours & Langues' },
  { id: 'tech', label: 'Dépannage & Tech' },
  { id: 'craft', label: 'Bricolage & Maison' },
  { id: 'support', label: 'Cuisine & Partage' },
];

const sampleExchanges = [
  {
    category: 'languages',
    giver: 'Sara B.',
    city: 'Casablanca',
    initial: 'S',
    service: '2h de cours d’anglais de conversation',
    recipient: 'Youssef E.',
    hours: 2,
    badge: 'Langues',
  },
  {
    category: 'tech',
    giver: 'Karim A.',
    city: 'Rabat',
    initial: 'K',
    service: 'Dépannage et nettoyage système PC',
    recipient: 'Sara B.',
    hours: 2,
    badge: 'Informatique',
  },
  {
    category: 'craft',
    giver: 'Omar T.',
    city: 'Casablanca',
    initial: 'O',
    service: 'Petits travaux plomberie et joints',
    recipient: 'Salma I.',
    hours: 1.5,
    badge: 'Bricolage',
  },
  {
    category: 'support',
    giver: 'Salma I.',
    city: 'Marrakech',
    initial: 'M',
    service: 'Recettes et secrets de cuisine marocaine',
    recipient: 'Karim A.',
    hours: 2,
    badge: 'Cuisine',
  },
];

const steps = [
  {
    step: '01',
    title: 'Proposez vos compétences',
    desc: 'Langues, soutien scolaire, informatique, bricolage ou cuisine : chaque savoir a exactement la même valeur.',
    icon: <GiftOutlined />,
  },
  {
    step: '02',
    title: 'Échangez du temps, pas d’argent',
    desc: 'Une heure donnée équivaut à un crédit-temps. Utilisez vos crédits pour demander le service d’un autre membre.',
    icon: <SwapOutlined />,
  },
  {
    step: '03',
    title: 'Construisez la confiance',
    desc: 'À la fin de la prestation, les crédits sont transférés automatiquement et de façon sécurisée (transaction MongoDB).',
    icon: <SafetyCertificateOutlined />,
  },
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredExchanges =
    activeCategory === 'all'
      ? sampleExchanges
      : sampleExchanges.filter((e) => e.category === activeCategory);

  return (
    <div style={{ background: '#FFFFFF', minHeight: '100vh' }}>
      {/* 1. HERO SECTION BLANCHE ÉPURÉE */}
      <section
        style={{
          padding: '70px 24px 60px',
          maxWidth: 1100,
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <div style={{ marginBottom: 16 }}>
          <span
            style={{
              background: 'rgba(43, 63, 163, 0.08)',
              color: COLORS.primary,
              border: '1px solid rgba(43, 63, 163, 0.18)',
              borderRadius: 6,
              padding: '5px 14px',
              fontSize: 12.5,
              fontWeight: 700,
              letterSpacing: '0.04em',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span>ⵣ</span> TRADITION AMAZIGHE & BANQUE DE TEMPS AU MAROC
          </span>
        </div>

        <h1
          style={{
            fontSize: 'clamp(36px, 5.5vw, 62px)',
            fontWeight: 800,
            lineHeight: 1.12,
            letterSpacing: '-0.03em',
            color: '#111827',
            margin: '0 auto 20px',
            maxWidth: 820,
          }}
        >
          Chaque heure compte. <br />
          <span style={{ color: COLORS.primary }}>Échangez des compétences</span> sans argent.
        </h1>

        <p
          style={{
            fontSize: 'clamp(15px, 1.6vw, 18px)',
            color: '#4B5563',
            maxWidth: 620,
            margin: '0 auto 36px',
            lineHeight: 1.6,
          }}
        >
          Inspiré de la <strong>Twiza (ثويزا)</strong> : aidez un membre pendant 1 heure, gagnez 1 crédit-temps,
          et recevez l'aide d'un autre membre quand vous en avez besoin.
        </p>

        {/* BOUTONS D'ACTION (RADIUS 8PX) */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginBottom: 40 }}>
          {user ? (
            <Button
              type="primary"
              size="large"
              style={{
                borderRadius: 8,
                background: COLORS.primary,
                height: 46,
                fontWeight: 600,
                padding: '0 28px',
              }}
              onClick={() => navigate('/dashboard')}
            >
              Accéder à mon tableau de bord <ArrowRightOutlined />
            </Button>
          ) : (
            <>
              <Button
                type="primary"
                size="large"
                style={{
                  borderRadius: 8,
                  background: COLORS.primary,
                  height: 46,
                  fontWeight: 600,
                  padding: '0 28px',
                }}
                onClick={() => navigate('/register')}
              >
                Rejoindre Twiza (2h offertes) <ArrowRightOutlined />
              </Button>
              <Button
                size="large"
                style={{
                  borderRadius: 8,
                  height: 46,
                  fontWeight: 600,
                  padding: '0 24px',
                  borderColor: '#D1D5DB',
                }}
                onClick={() => navigate('/login')}
              >
                Se connecter
              </Button>
            </>
          )}
        </div>

        {/* 3 POINTS FORTS */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 28,
            flexWrap: 'wrap',
            color: '#4B5563',
            fontSize: 13.5,
          }}
        >
          <Space>
            <CheckCircleFilled style={{ color: COLORS.accent }} />
            <span><strong>2 crédits</strong> offerts à l'inscription</span>
          </Space>
          <Space>
            <CheckCircleFilled style={{ color: COLORS.accent }} />
            <span>Découvert autorisé jusqu'à <strong>-3 heures</strong></span>
          </Space>
          <Space>
            <CheckCircleFilled style={{ color: COLORS.accent }} />
            <span>Zéro argent, <strong>100% solidaire</strong></span>
          </Space>
        </div>
      </section>

      {/* 2. CATÉGORIES & EXEMPLES D'ÉCHANGES (STYLE DASHBOARD) */}
      <section style={{ background: COLORS.background, padding: '50px 24px 70px', borderTop: '1px solid #E5E7EB' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
            <div>
              <Title level={3} style={{ margin: 0, color: '#111827', fontWeight: 700 }}>
                Exemples d'échanges dans la communauté
              </Title>
              <Text type="secondary" style={{ fontSize: 13.5 }}>
                Découvrez comment les membres s'entraident sans débourser un Dirham.
              </Text>
            </div>

            {/* SÉLECTEUR D'ONGLETS (RADIUS 8PX) */}
            <div style={{ display: 'flex', gap: 6, background: '#FFFFFF', padding: 4, borderRadius: 8, border: '1px solid #E5E7EB' }}>
              {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    style={{
                      background: isActive ? COLORS.primary : 'transparent',
                      color: isActive ? '#FFFFFF' : '#4B5563',
                      border: 'none',
                      borderRadius: 6,
                      padding: '6px 14px',
                      fontSize: 13,
                      fontWeight: isActive ? 600 : 500,
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* GRILLE DES ÉCHANGES */}
          <Row gutter={[16, 16]}>
            {filteredExchanges.map((item, idx) => (
              <Col xs={24} sm={12} lg={6} key={idx}>
                <Card
                  hoverable
                  style={{
                    borderRadius: 8,
                    border: '1px solid #E5E7EB',
                    height: '100%',
                  }}
                  bodyStyle={{ padding: 18 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <Tag color="blue" style={{ borderRadius: 4, margin: 0, fontWeight: 600, fontSize: 11 }}>
                      {item.badge}
                    </Tag>
                    <span style={{ fontWeight: 800, color: COLORS.accent, fontSize: 13 }}>
                      {item.hours} h
                    </span>
                  </div>

                  <div style={{ fontWeight: 600, fontSize: 14.5, color: '#111827', marginBottom: 16, minHeight: 42, lineHeight: 1.4 }}>
                    {item.service}
                  </div>

                  <div style={{ borderTop: '1px solid #F3F4F6', paddingTop: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar size={28} style={{ backgroundColor: COLORS.primary, borderRadius: 6, fontSize: 12, fontWeight: 700 }}>
                      {item.initial}
                    </Avatar>
                    <div style={{ fontSize: 12, color: '#4B5563' }}>
                      <strong>{item.giver}</strong> ({item.city})
                    </div>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      {/* 3. COMMENT ÇA MARCHE */}
      <section style={{ padding: '70px 24px', maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <Tag color="blue" style={{ borderRadius: 6, fontWeight: 600, padding: '4px 10px' }}>
            PRINCIPE FONDAMENTAL
          </Tag>
          <Title level={2} style={{ marginTop: 12, color: '#111827', fontWeight: 800 }}>
            Une heure donnée = Une heure reçue
          </Title>
          <Paragraph type="secondary" style={{ fontSize: 15, maxWidth: 580, margin: '0 auto' }}>
            Aucune hiérarchie entre les compétences. L'heure d'un professeur d'anglais, d'un mécanicien,
            d'un développeur ou d'un peintre a exactement la même valeur.
          </Paragraph>
        </div>

        <Row gutter={[20, 20]}>
          {steps.map((st) => (
            <Col xs={24} md={8} key={st.step}>
              <Card
                style={{
                  borderRadius: 8,
                  border: '1px solid #E5E7EB',
                  height: '100%',
                }}
                bodyStyle={{ padding: 24 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 8,
                      background: 'rgba(43, 63, 163, 0.08)',
                      color: COLORS.primary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 20,
                    }}
                  >
                    {st.icon}
                  </div>
                  <span style={{ fontSize: 24, fontWeight: 800, color: '#E5E7EB' }}>
                    {st.step}
                  </span>
                </div>

                <div style={{ fontWeight: 700, fontSize: 16, color: '#111827', marginBottom: 8 }}>
                  {st.title}
                </div>
                <Paragraph type="secondary" style={{ margin: 0, fontSize: 13.5, lineHeight: 1.6 }}>
                  {st.desc}
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </section>

      {/* 4. BANNIÈRE REJOINDRE EN BLEU MAJORELLE */}
      <section style={{ padding: '0 24px 70px', maxWidth: 1100, margin: '0 auto' }}>
        <div
          style={{
            background: COLORS.primary,
            borderRadius: 12,
            padding: '44px 36px',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 24,
          }}
        >
          <div>
            <h2 style={{ color: '#FFFFFF', margin: 0, fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>
              Prêt à faire partie de la Twiza ?
            </h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.85)', margin: '8px 0 0', fontSize: 15 }}>
              Inscrivez-vous en 30 secondes et recevez vos 2 premières heures de crédit offertes.
            </p>
          </div>

          <Button
            size="large"
            style={{
              background: '#FFFFFF',
              color: COLORS.primary,
              borderColor: '#FFFFFF',
              borderRadius: 8,
              height: 44,
              fontWeight: 700,
              padding: '0 28px',
            }}
            onClick={() => navigate(user ? '/dashboard' : '/register')}
          >
            {user ? 'Aller sur mon tableau de bord' : 'Créer mon compte gratuit'}
          </Button>
        </div>
      </section>
    </div>
  );
}
