import { useEffect, useState } from 'react';
import { Avatar, Button, Card, Rate, Result, Spin, Typography, Tag, Space, List, Empty } from 'antd';
import { EnvironmentOutlined, ArrowLeftOutlined, StarFilled, MessageOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { getPublicProfile } from '../services/userService';
import { getUserReviewsRequest } from '../services/reviewService';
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
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setNotFound(false);
    Promise.all([
      getPublicProfile(id),
      getUserReviewsRequest(id).catch(() => []),
    ])
      .then(([prof, revs]) => {
        setMember(prof);
        setReviews(revs || []);
      })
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
    <div style={{ maxWidth: 680, margin: '30px auto 50px', padding: '0 16px' }}>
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
          borderRadius: 16,
          padding: '24px 20px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
          border: '1px solid #E5E7EB',
          marginBottom: 24,
        }}
      >
        <Avatar
          size={100}
          style={{
            backgroundColor: COLORS.accent,
            color: COLORS.text,
            fontSize: 36,
            fontWeight: 800,
            boxShadow: '0 4px 16px rgba(230, 168, 23, 0.25)',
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
              {member.ratingCount > 0
                ? `${member.averageRating?.toFixed(1) || '5.0'} / 5 (${member.ratingCount} avis)`
                : 'Nouveau membre (5.0)'}
            </Text>
          </div>
        </div>

        <div
          style={{
            background: COLORS.background,
            borderRadius: 12,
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
            borderRadius: 8,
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

      {/* Avis reçus par ce membre */}
      <Card
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StarFilled style={{ color: '#F59E0B' }} />
            <span style={{ fontWeight: 700 }}>Avis de la communauté ({reviews.length})</span>
          </div>
        }
        style={{ borderRadius: 16, border: '1px solid #E5E7EB' }}
      >
        {reviews.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Aucun avis pour l'instant. Réservez un service pour être le premier à donner votre avis !"
          />
        ) : (
          <List
            itemLayout="vertical"
            dataSource={reviews}
            renderItem={(rev) => (
              <List.Item
                key={rev._id}
                style={{ padding: '16px 0', borderBottom: '1px solid #F3F4F6' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                  <Space>
                    <Avatar style={{ backgroundColor: COLORS.primary, borderRadius: 6 }}>
                      {rev.author?.name?.[0]?.toUpperCase() || <UserOutlined />}
                    </Avatar>
                    <div>
                      <Text strong style={{ display: 'block' }}>{rev.author?.name || 'Membre'}</Text>
                      <Text type="secondary" style={{ fontSize: 12 }}>
                        {new Date(rev.createdAt).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                        })}
                      </Text>
                    </div>
                  </Space>
                  <Rate disabled defaultValue={rev.rating} style={{ fontSize: 14 }} />
                </div>
                {rev.comment ? (
                  <Paragraph style={{ margin: 0, color: '#4B5563', paddingLeft: 40 }}>
                    « {rev.comment} »
                  </Paragraph>
                ) : (
                  <Text italic type="secondary" style={{ paddingLeft: 40, fontSize: 12 }}>
                    Avis laissé sans commentaire
                  </Text>
                )}
              </List.Item>
            )}
          />
        )}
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
