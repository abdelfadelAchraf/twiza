import { useEffect, useState } from 'react';
import { Avatar, Button, Card, Rate, Result, Spin, Typography, Tag, Space } from 'antd';
import { EnvironmentOutlined, ArrowLeftOutlined, ClockCircleOutlined, UserOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { getPublicProfile } from '../services/userService';
import { COLORS } from '../theme';
import CreateBookingModal from '../components/CreateBookingModal';

const { Title, Text, Paragraph } = Typography;

const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

export default function PublicProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    getPublicProfile(id)
      .then(setMember)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '50vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (notFound || !member) {
    return (
      <Result
        status="404"
        title="Membre introuvable"
        subTitle="Ce profil n'existe pas ou n'est plus accessible sur Twiza."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Retour à l'accueil
          </Button>
        }
      />
    );
  }

  return (
    <div style={{ maxWidth: 640, margin: '30px auto 50px' }}>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}
      >
        Retour
      </Button>

      <Card
        style={{
          textAlign: 'center',
          borderRadius: 24,
          padding: '24px 20px',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.06)',
          border: '1px solid #E5E7EB',
        }}
      >
        <Avatar
          size={100}
          style={{
            backgroundColor: COLORS.accent,
            color: COLORS.text,
            fontSize: 36,
            fontWeight: 800,
            boxShadow: '0 8px 24px rgba(230, 168, 23, 0.25)',
          }}
        >
          {getInitials(member.name)}
        </Avatar>

        <Title level={2} style={{ marginTop: 16, marginBottom: 4, letterSpacing: '-0.02em' }}>
          {member.name}
        </Title>

        {member.city && (
          <div style={{ marginBottom: 14 }}>
            <Tag style={{ borderRadius: 12, padding: '2px 10px' }}>
              <EnvironmentOutlined /> {member.city}
            </Tag>
          </div>
        )}

        <div style={{ margin: '14px 0' }}>
          <Rate disabled allowHalf value={member.averageRating || 5} />
          <div style={{ marginTop: 4 }}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {member.ratingCount > 0 ? `${member.ratingCount} avis reçus` : 'Nouveau membre (5.0)'}
            </Text>
          </div>
        </div>

        <div
          style={{
            background: COLORS.background,
            borderRadius: 14,
            padding: '16px 20px',
            margin: '20px 0',
            textAlign: 'left',
          }}
        >
          <Text strong style={{ color: COLORS.primary, display: 'block', marginBottom: 6 }}>
            Présentation & savoir-faire :
          </Text>
          <Paragraph style={{ margin: 0, color: '#374151', lineHeight: 1.6 }}>
            {member.bio || "Ce membre n'a pas encore rédigé de présentation."}
          </Paragraph>
        </div>

        <Button
          type="primary"
          size="large"
          style={{
            background: COLORS.primary,
            borderRadius: 12,
            height: 44,
            fontWeight: 600,
            padding: '0 32px',
          }}
          onClick={() => setModalOpen(true)}
        >
          Demander une réservation
        </Button>

        <div style={{ marginTop: 20 }}>
          <Text type="secondary" style={{ fontSize: 12 }}>
            Membre inscrit depuis {new Date(member.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
          </Text>
        </div>
      </Card>

      <CreateBookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        initialProvider={member}
        onSuccess={() => navigate('/dashboard')}
      />
    </div>
  );
}
