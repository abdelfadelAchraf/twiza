import { useState, useEffect } from 'react';
import { Typography, Input, Select, Button, Card, Tag, Row, Col, Pagination, Spin, Empty, Space, Avatar, message } from 'antd';
import { SearchOutlined, PlusOutlined, CalendarOutlined, EyeOutlined, UserOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSkillsRequest } from '../services/skillService';
import CreateBookingModal from '../components/CreateBookingModal';
import { COLORS } from '../theme';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;

const CATEGORIES = ['langues', 'informatique', 'bricolage', 'cuisine', 'musique', 'soutien scolaire', 'autre'];

export default function Skills() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // --- États annonces & pagination ---
  const [skills, setSkills] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // --- Filtres ---
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('');
  const [page, setPage] = useState(1);

  // --- Modal de réservation rapide ---
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [selectedSkillToBook, setSelectedSkillToBook] = useState(null);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (q) params.q = q;
      if (category) params.category = category;
      if (type) params.type = type;

      const result = await getSkillsRequest(params);
      setSkills(result?.data || []);
      setTotal(result?.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, [page]);

  const handleSearch = () => {
    setPage(1);
    fetchSkills();
  };

  const handleBookClick = (skill, e) => {
    if (e) e.stopPropagation();

    if (!user) {
      message.info('Connectez-vous pour réserver ce service');
      navigate('/login');
      return;
    }

    if (user._id === skill.owner?._id) {
      message.warning('Vous ne pouvez pas réserver votre propre service');
      return;
    }

    setSelectedSkillToBook(skill);
    setBookingModalOpen(true);
  };

  return (
    <div style={{ padding: '24px', maxWidth: 1160, margin: '0 auto' }}>
      {/* En-tête de la page */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <Title level={2} style={{ margin: 0, color: '#111827', fontWeight: 800 }}>
            Annonces de compétences
          </Title>
          <Text type="secondary" style={{ fontSize: 14 }}>
            Explorez les offres et demandes de services. 1 heure de service donnée = 1 heure de service reçue.
          </Text>
        </div>

        {user ? (
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate('/skills/create')}
            style={{ background: COLORS.primary, borderRadius: 8, height: 40, fontWeight: 600 }}
          >
            Publier une annonce
          </Button>
        ) : (
          <Button
            type="primary"
            onClick={() => navigate('/register')}
            style={{ background: COLORS.primary, borderRadius: 8, height: 40, fontWeight: 600 }}
          >
            Rejoindre Twiza (2h offertes)
          </Button>
        )}
      </div>

      {/* Barre de recherche + filtres */}
      <Card style={{ borderRadius: 10, border: '1px solid #E5E7EB', marginBottom: 24 }}>
        <Row gutter={[12, 12]}>
          <Col xs={24} md={10}>
            <Input
              placeholder="Rechercher par mot-clé (ex: anglais, plomberie, code...)"
              prefix={<SearchOutlined style={{ color: '#9CA3AF' }} />}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
              style={{ borderRadius: 6 }}
            />
          </Col>
          <Col xs={12} md={5}>
            <Select
              placeholder="Toutes les catégories"
              allowClear
              style={{ width: '100%', borderRadius: 6 }}
              value={category || undefined}
              onChange={(val) => setCategory(val || '')}
            >
              {CATEGORIES.map((cat) => (
                <Option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </Option>
              ))}
            </Select>
          </Col>
          <Col xs={12} md={5}>
            <Select
              placeholder="Offres et demandes"
              allowClear
              style={{ width: '100%', borderRadius: 6 }}
              value={type || undefined}
              onChange={(val) => setType(val || '')}
            >
              <Option value="offer">Offres de service</Option>
              <Option value="request">Demandes d'aide</Option>
            </Select>
          </Col>
          <Col xs={24} md={4}>
            <Button
              type="primary"
              block
              onClick={handleSearch}
              style={{ background: COLORS.primary, borderRadius: 6, fontWeight: 600 }}
            >
              Rechercher
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Liste des annonces */}
      <Spin spinning={loading} size="large">
        {skills.length === 0 && !loading ? (
          <Empty
            description="Aucune annonce ne correspond à votre recherche"
            style={{ margin: '60px 0' }}
          >
            <Button type="default" onClick={() => { setQ(''); setCategory(''); setType(''); setPage(1); fetchSkills(); }}>
              Réinitialiser les filtres
            </Button>
          </Empty>
        ) : (
          <Row gutter={[20, 20]}>
            {skills.map((skill) => {
              const isOwner = user?._id === skill.owner?._id;
              const isOffer = skill.type === 'offer';

              return (
                <Col xs={24} sm={12} lg={8} key={skill._id}>
                  <Card
                    hoverable
                    onClick={() => navigate(`/skills/${skill._id}`)}
                    style={{
                      borderRadius: 12,
                      border: '1px solid #E5E7EB',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      height: '100%',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                    }}
                    bodyStyle={{
                      display: 'flex',
                      flexDirection: 'column',
                      height: '100%',
                      justifyContent: 'space-between',
                      padding: 20,
                    }}
                  >
                    <div>
                      {/* Tags & Type */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <Space size={6}>
                          <Tag
                            color={isOffer ? 'green' : 'blue'}
                            style={{ fontWeight: 700, borderRadius: 6, margin: 0 }}
                          >
                            {isOffer ? 'Offre' : 'Demande'}
                          </Tag>
                          <Tag style={{ borderRadius: 6, textTransform: 'capitalize', margin: 0 }}>
                            {skill.category}
                          </Tag>
                        </Space>

                        {skill.city && (
                          <Text type="secondary" style={{ fontSize: 12 }}>
                            <EnvironmentOutlined /> {skill.city}
                          </Text>
                        )}
                      </div>

                      {/* Titre & Description */}
                      <Title
                        level={5}
                        style={{
                          margin: '6px 0 8px',
                          color: '#111827',
                          fontWeight: 700,
                          fontSize: 16,
                          lineHeight: 1.4,
                        }}
                      >
                        {skill.title}
                      </Title>

                      <Paragraph
                        type="secondary"
                        style={{
                          fontSize: 13,
                          lineHeight: 1.6,
                          marginBottom: 16,
                          minHeight: 40,
                        }}
                        ellipsis={{ rows: 2 }}
                      >
                        {skill.description}
                      </Paragraph>
                    </div>

                    <div>
                      {/* Membre / Auteur */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingTop: 12,
                          borderTop: '1px solid #F3F4F6',
                          marginBottom: 14,
                        }}
                      >
                        <Link
                          to={`/users/${skill.owner?._id}`}
                          onClick={(e) => e.stopPropagation()}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            textDecoration: 'none',
                          }}
                        >
                          <Avatar size={28} style={{ backgroundColor: COLORS.primary, fontSize: 12 }}>
                            {skill.owner?.name?.[0]?.toUpperCase() || <UserOutlined />}
                          </Avatar>
                          <Text strong style={{ fontSize: 13, color: '#374151' }}>
                            {skill.owner?.name || 'Membre Twiza'}
                          </Text>
                        </Link>

                        <Text type="secondary" style={{ fontSize: 11 }}>
                          {new Date(skill.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                        </Text>
                      </div>

                      {/* Bouton d'action direct : Réserver ou Détails */}
                      <div style={{ display: 'flex', gap: 8 }}>
                        {isOffer && !isOwner ? (
                          <Button
                            type="primary"
                            icon={<CalendarOutlined />}
                            onClick={(e) => handleBookClick(skill, e)}
                            style={{
                              flex: 1,
                              background: COLORS.primary,
                              borderRadius: 6,
                              fontWeight: 600,
                            }}
                          >
                            Réserver
                          </Button>
                        ) : null}

                        <Button
                          style={{
                            flex: isOffer && !isOwner ? 0.9 : 1,
                            borderRadius: 6,
                            fontWeight: 500,
                          }}
                          icon={<EyeOutlined />}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/skills/${skill._id}`);
                          }}
                        >
                          {isOwner ? 'Gérer mon annonce' : 'Voir le détail'}
                        </Button>
                      </div>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </Spin>

      {/* Pagination */}
      {total > 9 && (
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Pagination
            current={page}
            total={total}
            pageSize={9}
            onChange={(p) => setPage(p)}
            showTotal={(tot) => `${tot} annonces disponibles`}
          />
        </div>
      )}

      {/* Modal de réservation rapide pré-remplie */}
      {selectedSkillToBook && (
        <CreateBookingModal
          open={bookingModalOpen}
          onClose={() => {
            setBookingModalOpen(false);
            setSelectedSkillToBook(null);
          }}
          initialProvider={selectedSkillToBook.owner}
          initialSkill={selectedSkillToBook}
          onSuccess={() => {
            navigate('/dashboard');
          }}
        />
      )}
    </div>
  );
}
