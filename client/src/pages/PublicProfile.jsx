import { useEffect, useState } from 'react';
import { Avatar, Button, Card, Rate, Result, Spin, Typography } from 'antd';
import { EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import { getPublicProfile } from '../services/userService';
import { COLORS } from '../theme';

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
      <div style={{ display: 'grid', placeItems: 'center', minHeight: '40vh' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (notFound || !member) {
    return (
      <Result
        status="404"
        title="Membre introuvable"
        subTitle="Ce profil n'existe pas ou n'est plus disponible."
        extra={
          <Button type="primary" onClick={() => navigate('/')}>
            Retour à l'accueil
          </Button>
        }
      />
    );
  }

  return (
    <Card style={{ maxWidth: 560, margin: '24px auto', textAlign: 'center' }}>
      <Avatar size={96} style={{ background: COLORS.primary, fontSize: 36 }}>
        {getInitials(member.name)}
      </Avatar>
      <Title level={3} style={{ marginBottom: 0 }}>
        {member.name}
      </Title>

      {member.city && (
        <div style={{ marginTop: 4 }}>
          <EnvironmentOutlined /> {member.city}
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Rate disabled allowHalf value={member.averageRating} />
        <div>
          <Text type="secondary">
            {member.ratingCount > 0 ? `${member.ratingCount} avis` : "Pas encore d'avis"}
          </Text>
        </div>
      </div>

      <Paragraph style={{ marginTop: 16 }}>{member.bio || "Ce membre n'a pas encore de présentation."}</Paragraph>

      <Text type="secondary">
        Membre depuis {new Date(member.createdAt).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
      </Text>
    </Card>
  );
}
