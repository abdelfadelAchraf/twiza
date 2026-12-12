import { useEffect, useState } from 'react';
import { Alert, Button, Empty, Input, Pagination, Select, Spin, message } from 'antd';
import { SearchOutlined, PlusOutlined, AppstoreOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSkillsRequest } from '../services/skillService';
import CreateBookingModal from '../components/CreateBookingModal';
import SkillCard, { SKILL_CATEGORIES } from '../components/SkillCard';

export default function Skills() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [skills, setSkills] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState(params.get('q') || '');
  const [selectedSkill, setSelectedSkill] = useState(null);
  const query = params.get('q') || '';
  const category = params.get('category') || '';
  const type = params.get('type') || '';
  const owner = params.get('owner') || '';
  const page = Math.max(1, Number(params.get('page')) || 1);

  // Les filtres dans l'URL conservent la recherche en revenant du détail.
  const updateFilters = (changes) => {
    const next = new URLSearchParams(params);
    next.delete('page');
    Object.entries(changes).forEach(([key, value]) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
    setParams(next);
  };

  useEffect(() => { setSearch(query); }, [query]);
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    getSkillsRequest({ q: query, category, type, owner, page, limit: 9 })
      .then((result) => {
        if (!cancelled) { setSkills(result.data || []); setTotal(result.total || 0); }
      })
      .catch(() => { if (!cancelled) { setError(true); setSkills([]); } })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [query, category, type, owner, page]);

  const handleBook = (skill) => {
    if (!user) {
      message.info('Connectez-vous pour demander ce service');
      navigate('/login');
      return;
    }
    setSelectedSkill(skill);
  };

  return (
    <div className="skills-page">
      <header className="skills-hero">
        <div>
          <span className="skills-eyebrow">La communauté Twiza</span>
          <h1>Un talent à partager.<br />Un coup de main à trouver.</h1>
          <p>Apprenez, transmettez et entraidez-vous près de chez vous. Ici, votre temps est votre richesse.</p>
        </div>
        <div className="skills-hero-aside">
          <Button size="large" icon={<PlusOutlined />} onClick={() => navigate(user ? '/skills/create' : '/register')}>
            Publier une annonce
          </Button>
          <span><ClockCircleOutlined /> 1 heure donnée = 1 crédit gagné</span>
        </div>
      </header>

      <nav className="skills-category-list" aria-label="Catégories des annonces">
        <Button icon={<AppstoreOutlined />} type={!category ? 'primary' : 'default'} onClick={() => updateFilters({ category: '' })}>Tout explorer</Button>
        {Object.entries(SKILL_CATEGORIES).map(([key, item]) => (
          <Button key={key} icon={<item.Icon />} type={category === key ? 'primary' : 'default'} onClick={() => updateFilters({ category: key })}>{item.label}</Button>
        ))}
      </nav>

      <form className="skills-filters" onSubmit={(event) => { event.preventDefault(); updateFilters({ q: search.trim() }); }}>
        <Input size="large" className="skills-search" aria-label="Rechercher une compétence" placeholder="Un cours, un dépannage, un nouveau talent…" prefix={<SearchOutlined />} allowClear value={search} onChange={(event) => setSearch(event.target.value)} />
        <Select size="large" aria-label="Type d’annonce" value={type} onChange={(value) => updateFilters({ type: value })} options={[
          { value: '', label: 'Offres et demandes' }, { value: 'offer', label: 'Offres de service' }, { value: 'request', label: "Demandes d’aide" },
        ]} />
        <Button size="large" type="primary" htmlType="submit">Rechercher</Button>
      </form>

      <div className="skills-results-heading">
        <div>
          <h2>{owner ? 'Les annonces de ce membre' : category ? SKILL_CATEGORIES[category]?.label || category : 'Découvrez les talents de la communauté'}</h2>
          <p>{loading ? 'Recherche des annonces…' : error ? 'Chargement indisponible' : `${total} annonce${total !== 1 ? 's' : ''} · Les plus récentes en premier`}</p>
        </div>
        {(query || category || type || owner) && <Button type="link" onClick={() => { setSearch(''); setParams({}); }}>Effacer les filtres</Button>}
      </div>

      {error && <Alert type="error" showIcon message="Impossible de charger les annonces. Réessayez dans un instant." />}
      <Spin spinning={loading}>
        <div style={{ minHeight: 180 }}>
          {!error && !loading && !skills.length && <Empty description="Aucune annonce ne correspond à ces critères." />}
          {!error && <div className="skills-grid">
            {skills.map((skill) => <SkillCard key={skill._id} skill={skill} currentUserId={user?._id} onBook={handleBook} />)}
          </div>}
        </div>
      </Spin>
      {!error && total > 9 && <div className="skills-pagination">
        <Pagination current={page} total={total} pageSize={9} showSizeChanger={false} onChange={(value) => updateFilters({ page: value })} />
      </div>}

      {selectedSkill && <CreateBookingModal open onClose={() => setSelectedSkill(null)} initialProvider={selectedSkill.owner} initialSkill={selectedSkill} onSuccess={() => navigate('/dashboard?tab=outgoing')} />}
    </div>
  );
}
