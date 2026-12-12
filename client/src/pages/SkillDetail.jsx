import { useEffect, useState } from 'react';
import { Alert, Avatar, Button, Empty, Popconfirm, Space, Spin, Tag, message } from 'antd';
import { ArrowLeftOutlined, CalendarOutlined, ClockCircleOutlined, DeleteOutlined, EditOutlined, EnvironmentOutlined, StarFilled } from '@ant-design/icons';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { deleteSkillRequest, getSkillByIdRequest, getSimilarSkillsRequest } from '../services/skillService';
import { deleteAdminSkillRequest } from '../services/adminService';
import CreateBookingModal from '../components/CreateBookingModal';
import SkillCard, { SKILL_CATEGORIES } from '../components/SkillCard';

export default function SkillDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [skill, setSkill] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [similar, setSimilar] = useState([]);
  const [similarLoading, setSimilarLoading] = useState(true);
  const [similarError, setSimilarError] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    // Un clic sur une suggestion charge une nouvelle annonce sur la même page.
    setLoading(true);
    setError(false);
    setSkill(null);
    setSimilar([]);
    setSimilarLoading(true);
    setSimilarError(false);
    setBookingOpen(false);
    window.scrollTo({ top: 0 });
    getSkillByIdRequest(id)
      .then((data) => { if (!cancelled) setSkill(data); })
      .catch(() => { if (!cancelled) setError(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    getSimilarSkillsRequest(id)
      .then((data) => { if (!cancelled) setSimilar(data); })
      .catch(() => { if (!cancelled) setSimilarError(true); })
      .finally(() => { if (!cancelled) setSimilarLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  const isOwner = user?._id === skill?.owner?._id;
  const isAdmin = user?.role === 'admin';
  const canBook = user && skill?.owner && !isOwner && skill?.status === 'active' && skill?.type === 'offer';
  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (isAdmin && !isOwner) await deleteAdminSkillRequest(id);
      else await deleteSkillRequest(id);
      message.success('Annonce supprimée');
      navigate('/skills');
    } catch (err) {
      message.error(err.response?.data?.message || 'Impossible de supprimer cette annonce');
    } finally { setDeleting(false); }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 80 }}><Spin size="large" /></div>;
  if (error || !skill) return <Empty description="Cette annonce est introuvable ou indisponible."><Button onClick={() => navigate('/skills')}>Retour aux annonces</Button></Empty>;
  const category = SKILL_CATEGORIES[skill.category] || SKILL_CATEGORIES.autre;
  const Icon = category.Icon;

  return (
    <div className="skills-page">
      <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/skills')}>Toutes les annonces</Button>
      <header className="skill-detail-heading" style={{ background: category.background, color: category.color }}>
        <span className="skill-cover-icon" aria-hidden="true"><Icon /></span>
        <Space wrap>
          <Tag color={skill.type === 'offer' ? 'green' : 'gold'}>{skill.type === 'offer' ? 'Je propose' : 'Je recherche'}</Tag>
          <Tag>{category.label}</Tag>
          {skill.status !== 'active' && <Tag>{skill.status === 'paused' ? 'En pause' : 'Archivée'}</Tag>}
        </Space>
        <h1>{skill.title}</h1>
        <div className="skill-detail-meta">
          <span><EnvironmentOutlined /> {skill.city || skill.owner?.city || 'Lieu à convenir'}</span>
          <span><CalendarOutlined /> Publiée le {new Date(skill.createdAt).toLocaleDateString('fr-FR')}</span>
          <span><ClockCircleOutlined /> Un échange sans argent</span>
        </div>
      </header>

      <div className="skill-detail-grid">
        <section className="skill-detail-panel">
          <h2>{skill.type === 'offer' ? 'Ce que je vous propose' : 'Le coup de main que je recherche'}</h2>
          <p className="skill-detail-description">{skill.description}</p>
          <div className="skill-detail-note">
            <strong>Comment ça se passe ?</strong><br />
            {skill.type === 'offer'
              ? 'Proposez une date et une durée. Le membre confirme le rendez-vous. Après le service, vous confirmez sa réalisation pour transférer les crédits.'
              : "Cette annonce exprime un besoin. La réservation se fait depuis une offre de service : chaque échange a sa propre date et sa propre durée."}
            <br />Vous pouvez gagner des crédits avec un membre et les utiliser auprès d’un autre.
          </div>
        </section>
        <aside className="skill-detail-panel">
          <div className="skill-detail-member">
            <Avatar size={48}>{skill.owner?.name?.[0]?.toUpperCase() || '?'}</Avatar>
            <div><strong>{skill.owner?.name || 'Membre indisponible'}</strong>
              <small>{skill.owner?.ratingCount > 0 ? <><StarFilled style={{ color: '#E6A817' }} /> {Number(skill.owner.averageRating).toFixed(1)} · {skill.owner.ratingCount} avis</> : 'Pas encore d’avis'}</small>
            </div>
          </div>
          {skill.owner?.bio && <p className="skill-detail-bio">{skill.owner.bio}</p>}
          {skill.owner && <Link to={`/users/${skill.owner._id}`}>Découvrir son profil →</Link>}
          <div className="skill-detail-price"><strong>1 heure = 1 crédit</strong><small>Du temps partagé, sans échange d’argent.</small></div>
          <div className="skill-detail-actions">
            {canBook && <Button size="large" type="primary" icon={<CalendarOutlined />} onClick={() => setBookingOpen(true)}>Demander ce service</Button>}
            {!user && skill.type === 'offer' && skill.status === 'active' && skill.owner && <Button size="large" type="primary" onClick={() => navigate('/login')}>Se connecter pour réserver</Button>}
            {isOwner && <Button icon={<EditOutlined />} onClick={() => navigate(`/skills/${id}/edit`)}>Modifier mon annonce</Button>}
            {(isOwner || isAdmin) && <Popconfirm title="Supprimer cette annonce ?" onConfirm={handleDelete} okText="Supprimer" cancelText="Annuler"><Button danger loading={deleting} icon={<DeleteOutlined />}>{isOwner ? 'Supprimer' : 'Modérer cette annonce'}</Button></Popconfirm>}
          </div>
        </aside>
      </div>

      <section className="skills-similar" aria-labelledby="similar-title">
        <div className="skills-results-heading"><div><span className="skills-eyebrow" style={{ color: '#2B3FA3' }}>Continuez à explorer</span><h2 id="similar-title">D’autres annonces similaires</h2><p>Dans la catégorie {category.label.toLowerCase()}, le même type d’annonce en priorité.</p></div><Link to={`/skills?category=${encodeURIComponent(skill.category)}`}>Voir la catégorie →</Link></div>
        {similarError ? <Alert type="warning" message="Les suggestions sont momentanément indisponibles." /> : <Spin spinning={similarLoading}>
          {!similarLoading && !similar.length ? <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Pas encore d’autre annonce dans cette catégorie." /> : <div className="skills-similar-grid">{similar.map((item) => <SkillCard key={item._id} skill={item} compact currentUserId={user?._id} />)}</div>}
        </Spin>}
      </section>
      {canBook && <CreateBookingModal open={bookingOpen} onClose={() => setBookingOpen(false)} initialProvider={skill.owner} initialSkill={skill} onSuccess={() => navigate('/dashboard?tab=outgoing')} />}
    </div>
  );
}
