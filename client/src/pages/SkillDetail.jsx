import { useState, useEffect } from 'react';
import { Typography, Tag, Button, Spin, Descriptions, Popconfirm, message, Space, Card } from 'antd';
import {
  DeleteOutlined,
  EditOutlined,
  CalendarOutlined,
  UserOutlined,
  StarFilled,
  SafetyCertificateOutlined,
  ArrowLeftOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSkillByIdRequest, deleteSkillRequest } from '../services/skillService';
import { deleteAdminSkillRequest } from '../services/adminService';
import CreateBookingModal from '../components/CreateBookingModal';
import { COLORS } from '../theme';

const { Title, Paragraph, Text } = Typography;

export default function SkillDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [adminDeleting, setAdminDeleting] = useState(false);

  useEffect(() => {
    const fetchSkill = async () => {
      try {
        const data = await getSkillByIdRequest(id);
        setSkill(data);
      } catch (err) {
        message.error('Annonce introuvable');
        navigate('/skills');
      } finally {
        setLoading(false);
      }
    };
    fetchSkill();
  }, [id, navigate]);

  const handleDelete = async () => {
    try {
      await deleteSkillRequest(id);
      message.success('Annonce supprimée avec succès');
      navigate('/skills');
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const handleAdminDelete = async () => {
    setAdminDeleting(true);
    try {
      await deleteAdminSkillRequest(id);
      message.success('Annonce modérée et supprimée par l’administrateur');
      navigate('/skills');
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de la modération');
    } finally {
      setAdminDeleting(false);
    }
  };

  if (loading) return <Spin size="large" style={{ display: 'block', margin: '100px auto' }} />;
  if (!skill) return null;

  const isOwner = user?._id === skill.owner?._id;
  const isAdmin = user?.role === 'admin';
  const canBook = user && !isOwner && skill.status === 'active' && skill.type === 'offer';

  return (
    <div style={{ maxWidth: 760, margin: '40px auto', padding: '0 24px' }}>
      <Button
        type="text"
        icon={<ArrowLeftOutlined />}
        onClick={() => navigate('/skills')}
        style={{ marginBottom: 16, color: '#4B5563' }}
      >
        Retour aux annonces
      </Button>

      <Card
        style={{
          borderRadius: 12,
          border: '1px solid #E5E7EB',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
      >
        {/* En-tête : Badges & Type */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <Space>
            <Tag
              color={skill.type === 'offer' ? 'green' : 'blue'}
              style={{ fontWeight: 700, padding: '2px 8px', borderRadius: 6 }}
            >
              {skill.type === 'offer' ? 'Offre de service' : 'Demande d’aide'}
            </Tag>
            <Tag style={{ borderRadius: 6 }}>{skill.category}</Tag>
            <Tag
              color={skill.status === 'active' ? 'processing' : 'default'}
              style={{ borderRadius: 6 }}
            >
              {skill.status === 'active' ? 'Active' : skill.status}
            </Tag>
          </Space>

          <Text type="secondary" style={{ fontSize: 13 }}>
            1h de service = 1 crédit-temps
          </Text>
        </div>

        <Title level={2} style={{ marginTop: 0, marginBottom: 16, color: '#111827' }}>
          {skill.title}
        </Title>

        <Paragraph style={{ fontSize: 15, lineHeight: 1.7, color: '#374151', whiteSpace: 'pre-line' }}>
          {skill.description}
        </Paragraph>

        {/* Détails du prestataire / demandeur */}
        <Descriptions
          bordered
          column={1}
          size="middle"
          style={{ marginTop: 24, marginBottom: 24, borderRadius: 8, overflow: 'hidden' }}
        >
          <Descriptions.Item label="Membre">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Space>
                <UserOutlined style={{ color: COLORS.primary }} />
                <Link
                  to={`/users/${skill.owner?._id}`}
                  style={{ fontWeight: 600, color: COLORS.primary }}
                >
                  {skill.owner?.name}
                </Link>
                {skill.owner?.averageRating !== undefined && (
                  <Tag color="gold" icon={<StarFilled />} style={{ borderRadius: 6, margin: 0 }}>
                    {skill.owner.averageRating.toFixed(1)} / 5 ({skill.owner.ratingCount || 0} avis)
                  </Tag>
                )}
              </Space>

              <Link to={`/users/${skill.owner?._id}`}>
                <Button size="small" type="link">
                  Voir le profil
                </Button>
              </Link>
            </div>
          </Descriptions.Item>

          <Descriptions.Item label="Ville de réalisation">
            {skill.city || skill.owner?.city || 'À convenir'}
          </Descriptions.Item>

          <Descriptions.Item label="Date de publication">
            {new Date(skill.createdAt).toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </Descriptions.Item>
        </Descriptions>

        {/* Actions principales */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          {canBook && (
            <Button
              type="primary"
              size="large"
              icon={<CalendarOutlined />}
              onClick={() => setBookingModalOpen(true)}
              style={{
                background: COLORS.primary,
                borderRadius: 8,
                fontWeight: 700,
                padding: '0 28px',
                height: 44,
              }}
            >
              Réserver ce service
            </Button>
          )}

          {!user && skill.type === 'offer' && (
            <Button
              type="primary"
              size="large"
              onClick={() => navigate('/login')}
              style={{ background: COLORS.primary, borderRadius: 8 }}
            >
              Connectez-vous pour réserver
            </Button>
          )}

          {isOwner && (
            <Space orientation="horizontal">
              <Button
                icon={<EditOutlined />}
                onClick={() => navigate(`/skills/${id}/edit`)}
                style={{ borderRadius: 8 }}
              >
                Modifier mon annonce
              </Button>

              <Popconfirm
                title="Supprimer cette annonce ?"
                description="Cette action est irréversible."
                onConfirm={handleDelete}
                okText="Oui, supprimer"
                cancelText="Annuler"
              >
                <Button danger icon={<DeleteOutlined />} style={{ borderRadius: 8 }}>
                  Supprimer
                </Button>
              </Popconfirm>
            </Space>
          )}

          {isAdmin && !isOwner && (
            <Popconfirm
              title="Modérer et supprimer cette annonce ?"
              description="En tant qu'administrateur, cette annonce sera retirée du catalogue."
              onConfirm={handleAdminDelete}
              okText="Oui, supprimer"
              cancelText="Annuler"
            >
              <Button
                danger
                loading={adminDeleting}
                icon={<SafetyCertificateOutlined />}
                style={{ borderRadius: 8 }}
              >
                Modérer cette annonce (Admin)
              </Button>
            </Popconfirm>
          )}
        </div>
      </Card>

      {/* Modal de réservation */}
      {canBook && (
        <CreateBookingModal
          open={bookingModalOpen}
          onClose={() => setBookingModalOpen(false)}
          onSuccess={() => {
            navigate('/dashboard');
          }}
          initialProvider={skill.owner}
          initialSkill={skill}
        />
      )}
    </div>
  );
}
