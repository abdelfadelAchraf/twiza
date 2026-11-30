import { Typography, Row, Col, Card, Button, Space, Tag, Timeline } from 'antd';
import {
  ClockCircleOutlined,
  HeartOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
  RocketOutlined,
  ArrowRightOutlined,
  CheckCircleFilled,
} from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

const { Title, Paragraph, Text } = Typography;

export default function About() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const values = [
    {
      icon: <ClockCircleOutlined style={{ fontSize: 28, color: COLORS.primary }} />,
      title: 'Égalité absolue du temps',
      description: 'Chaque heure passée à aider un pair a exactement la même valeur. 1 heure de cours d’anglais vaut 1 heure de dépannage informatique ou de jardinage.',
    },
    {
      icon: <HeartOutlined style={{ fontSize: 28, color: '#E11D48' }} />,
      title: 'L’héritage de la Twiza (ⵣ)',
      description: 'Inspiré d’une tradition marocaine séculaire d’entraide collective et bénévole pour les travaux communautaires, réinventée à l’ère numérique.',
    },
    {
      icon: <SafetyCertificateOutlined style={{ fontSize: 28, color: '#10B981' }} />,
      title: 'Confiance & transparence',
      description: 'Aucune transaction monétaire. Des transferts atomiques de crédits après validation du service et un système d’avis croisés bienveillants.',
    },
    {
      icon: <TeamOutlined style={{ fontSize: 28, color: COLORS.accent }} />,
      title: 'Communauté inclusive',
      description: 'Chaque nouveau membre reçoit 2 heures de crédits dès l’inscription avec un droit au découvert solidaire (-3h) pour démarrer sans blocage.',
    },
  ];

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '40px 24px 80px' }}>
      {/* 1. EN-TÊTE HERO */}
      <div style={{ textAlign: 'center', marginBottom: 56 }}>
        <Tag
          color="blue"
          style={{
            fontSize: 13,
            padding: '4px 12px',
            borderRadius: 16,
            fontWeight: 700,
            marginBottom: 16,
            border: 'none',
            background: 'rgba(43, 63, 163, 0.1)',
            color: COLORS.primary,
          }}
        >
          Notre vision & nos valeurs
        </Tag>
        <Title
          level={1}
          style={{
            fontWeight: 800,
            color: '#111827',
            fontSize: '2.5rem',
            margin: '0 0 16px',
            letterSpacing: '-0.02em',
          }}
        >
          À propos de Twiza
        </Title>
        <Paragraph
          style={{
            fontSize: 18,
            color: '#4B5563',
            maxWidth: 720,
            margin: '0 auto',
            lineHeight: 1.6,
          }}
        >
          La banque de temps solidaire où la monnaie d’échange est le temps partagé et le savoir-faire, sans aucun intermédiaire financier.
        </Paragraph>
      </div>

      {/* 2. ORIGINE & CONCEPT */}
      <Card
        style={{
          borderRadius: 16,
          border: '1px solid #E5E7EB',
          padding: '20px 16px',
          marginBottom: 48,
          background: '#FFFFFF',
          boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
        }}
      >
        <Row gutter={[32, 32]} align="middle">
          <Col xs={24} md={12}>
            <Title level={3} style={{ color: COLORS.primary, fontWeight: 700, marginTop: 0 }}>
              Qu’est-ce que la « Twiza » ?
            </Title>
            <Paragraph style={{ fontSize: 15, lineHeight: 1.8, color: '#374151' }}>
              En Afrique du Nord et au Maroc, la <strong>Twiza</strong> (du tifinagh <strong>ⵜⵡⵉⵣⴰ</strong>) désigne une tradition séculaire de solidarité villageoise : les habitants se rassemblent spontanément pour aider une famille à moissonner, bâtir un toit ou surmonter une épreuve collective, sans aucune rémunération financière.
            </Paragraph>
            <Paragraph style={{ fontSize: 15, lineHeight: 1.8, color: '#374151' }}>
              Twiza transpose cette belle philosophie dans le monde moderne. Ici, chacun possède un trésor : ses compétences et sa disponibilité. Vous donnez une heure de votre savoir à un membre de votre ville, et en échange, vous recevez une heure de l’aide de quelqu’un d’autre.
            </Paragraph>
          </Col>

          <Col xs={24} md={12}>
            <div
              style={{
                background: COLORS.background,
                borderRadius: 14,
                padding: '24px 28px',
                border: '1px solid #E5E7EB',
              }}
            >
              <Title level={4} style={{ marginTop: 0, marginBottom: 16, color: '#111827' }}>
                La règle d'or de Twiza
              </Title>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <CheckCircleFilled style={{ color: '#10B981', fontSize: 18, marginTop: 3 }} />
                  <Text style={{ fontSize: 14.5 }}>
                    <strong>1 heure = 1 crédit</strong>, peu importe le domaine ou la qualification.
                  </Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <CheckCircleFilled style={{ color: '#10B981', fontSize: 18, marginTop: 3 }} />
                  <Text style={{ fontSize: 14.5 }}>
                    <strong>2 crédits offerts</strong> dès la création de votre compte pour réserver votre premier service.
                  </Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <CheckCircleFilled style={{ color: '#10B981', fontSize: 18, marginTop: 3 }} />
                  <Text style={{ fontSize: 14.5 }}>
                    <strong>Découvert solidaire autorisé jusqu’à -3h</strong> pour ne jamais bloquer l’entraide.
                  </Text>
                </div>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <CheckCircleFilled style={{ color: '#10B981', fontSize: 18, marginTop: 3 }} />
                  <Text style={{ fontSize: 14.5 }}>
                    <strong>Zéro euro, zéro dirham</strong> : aucun paiement ni commission monétaire.
                  </Text>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Card>

      {/* 3. LES 4 PILIERS DE LA PLATEFORME */}
      <div style={{ marginBottom: 56 }}>
        <Title level={2} style={{ textAlign: 'center', fontWeight: 800, marginBottom: 36, color: '#111827' }}>
          Nos 4 piliers fondateurs
        </Title>
        <Row gutter={[24, 24]}>
          {values.map((val, idx) => (
            <Col xs={24} sm={12} key={idx}>
              <Card
                style={{
                  borderRadius: 12,
                  border: '1px solid #E5E7EB',
                  height: '100%',
                  background: '#FFFFFF',
                }}
              >
                <div style={{ marginBottom: 14 }}>{val.icon}</div>
                <Title level={4} style={{ margin: '0 0 10px', fontWeight: 700, color: '#111827' }}>
                  {val.title}
                </Title>
                <Paragraph style={{ color: '#4B5563', fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  {val.description}
                </Paragraph>
              </Card>
            </Col>
          ))}
        </Row>
      </div>

      {/* 4. COMMENT ÇA MARCHE */}
      <Card
        style={{
          borderRadius: 16,
          border: '1px solid #E5E7EB',
          padding: '24px 20px',
          marginBottom: 56,
          background: '#FAFAFA',
        }}
      >
        <Title level={3} style={{ textAlign: 'center', fontWeight: 700, marginBottom: 32, color: '#111827' }}>
          Comment fonctionne un échange sur Twiza ?
        </Title>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <Timeline
            items={[
              {
                color: COLORS.primary,
                children: (
                  <div>
                    <Text strong style={{ fontSize: 15 }}>1. Inscription gratuite & 2 crédits offerts</Text>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginTop: 4 }}>
                      Créez votre profil en 1 minute. Vous commencez immédiatement avec 2 crédits-temps.
                    </Paragraph>
                  </div>
                ),
              },
              {
                color: COLORS.primary,
                children: (
                  <div>
                    <Text strong style={{ fontSize: 15 }}>2. Publication ou recherche d'annonces</Text>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginTop: 4 }}>
                      Proposez vos compétences (langues, cuisine, bricolage, code) ou cherchez un service près de chez vous.
                    </Paragraph>
                  </div>
                ),
              },
              {
                color: '#F59E0B',
                children: (
                  <div>
                    <Text strong style={{ fontSize: 15 }}>3. Réservation et confirmation mutuelle</Text>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginTop: 4 }}>
                      Convenez d'une date et de la durée. Le prestataire accepte la demande.
                    </Paragraph>
                  </div>
                ),
              },
              {
                color: '#10B981',
                children: (
                  <div>
                    <Text strong style={{ fontSize: 15 }}>4. Réalisation et transfert automatique des heures</Text>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginTop: 4 }}>
                      Une fois le service terminé, le demandeur valide la fin de la séance. Les crédits sont transférés instantanément et chacun laisse son avis.
                    </Paragraph>
                  </div>
                ),
              },
            ]}
          />
        </div>
      </Card>

      {/* 5. APPEL À L'ACTION */}
      <div
        style={{
          background: `linear-gradient(135deg, ${COLORS.primary} 0%, #1e2b70 100%)`,
          borderRadius: 16,
          padding: '48px 32px',
          textAlign: 'center',
          color: '#FFFFFF',
          boxShadow: '0 8px 30px rgba(43, 63, 163, 0.25)',
        }}
      >
        <Title level={2} style={{ color: '#FFFFFF', fontWeight: 800, marginTop: 0, marginBottom: 12 }}>
          Prêt à échanger votre temps solidaire ?
        </Title>
        <Paragraph style={{ color: 'rgba(255,255,255,0.85)', fontSize: 16, maxWidth: 560, margin: '0 auto 24px' }}>
          Rejoignez la communauté Twiza dès aujourd’hui et découvrez une nouvelle manière d’apprendre et de s’entraider.
        </Paragraph>
        <Space size="middle" wrap>
          {user ? (
            <Button
              type="primary"
              size="large"
              icon={<RocketOutlined />}
              onClick={() => navigate('/skills')}
              style={{
                background: COLORS.accent,
                borderColor: COLORS.accent,
                color: COLORS.text,
                fontWeight: 700,
                borderRadius: 8,
                height: 44,
                padding: '0 28px',
              }}
            >
              Explorer les annonces
            </Button>
          ) : (
            <>
              <Button
                type="primary"
                size="large"
                icon={<RocketOutlined />}
                onClick={() => navigate('/register')}
                style={{
                  background: COLORS.accent,
                  borderColor: COLORS.accent,
                  color: COLORS.text,
                  fontWeight: 700,
                  borderRadius: 8,
                  height: 44,
                  padding: '0 28px',
                }}
              >
                Créer un compte (2h offertes)
              </Button>
              <Button
                size="large"
                onClick={() => navigate('/skills')}
                style={{
                  borderRadius: 8,
                  height: 44,
                  padding: '0 24px',
                  background: 'rgba(255,255,255,0.12)',
                  borderColor: 'rgba(255,255,255,0.3)',
                  color: '#FFFFFF',
                }}
              >
                Voir les annonces
              </Button>
            </>
          )}
        </Space>
      </div>
    </div>
  );
}
