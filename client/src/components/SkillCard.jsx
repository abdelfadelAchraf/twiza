import { Avatar, Button, Tag } from 'antd';
import {
  ArrowRightOutlined, EnvironmentOutlined, StarFilled, ClockCircleOutlined,
  GlobalOutlined, LaptopOutlined, ToolOutlined, CoffeeOutlined,
  CustomerServiceOutlined, ReadOutlined, HeartOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router-dom';
import './skills.css';

// Une présentation commune au catalogue, au détail et aux suggestions.
export const SKILL_CATEGORIES = {
  langues: { label: 'Langues', Icon: GlobalOutlined, color: '#2B3FA3', background: '#EDEFFD' },
  informatique: { label: 'Informatique', Icon: LaptopOutlined, color: '#16736D', background: '#E4F3EF' },
  bricolage: { label: 'Bricolage', Icon: ToolOutlined, color: '#9B5D25', background: '#FAEFDF' },
  cuisine: { label: 'Cuisine', Icon: CoffeeOutlined, color: '#AC4E45', background: '#FBECE7' },
  musique: { label: 'Musique', Icon: CustomerServiceOutlined, color: '#7853A2', background: '#F1EAF8' },
  'soutien scolaire': { label: 'Soutien scolaire', Icon: ReadOutlined, color: '#426C91', background: '#E8F1F8' },
  autre: { label: 'Autres talents', Icon: HeartOutlined, color: '#75733A', background: '#F2F1E3' },
};

export default function SkillCard({ skill, compact = false, onBook, currentUserId }) {
  const category = SKILL_CATEGORIES[skill.category] || SKILL_CATEGORIES.autre;
  const Icon = category.Icon;
  const isOwner = currentUserId === skill.owner?._id;
  const canBook = onBook && !isOwner && skill.type === 'offer' && skill.owner;

  return (
    <article className={`skill-card${compact ? ' skill-card--compact' : ''}`}>
      <div className="skill-card-cover" style={{ background: category.background, color: category.color }}>
        <span className="skill-cover-icon" aria-hidden="true"><Icon /></span>
        <Tag className={`skill-type ${skill.type === 'offer' ? 'skill-type--offer' : ''}`}>
          {skill.type === 'offer' ? 'Je propose' : 'Je recherche'}
        </Tag>
        <span className="skill-cover-category">{category.label}</span>
      </div>
      <div className="skill-card-body">
        <div className="skill-card-location"><EnvironmentOutlined /> {skill.city || skill.owner?.city || 'Lieu à convenir'}</div>
        <h3><Link to={`/skills/${skill._id}`}>{skill.title}</Link></h3>
        <p className="skill-card-description">{skill.description}</p>
        <div className="skill-card-member">
          {skill.owner ? (
            <Link to={`/users/${skill.owner._id}`} className="skill-member-link">
              <Avatar size={30}>{skill.owner.name?.[0]?.toUpperCase()}</Avatar>
              <span>{skill.owner.name}</span>
            </Link>
          ) : <span>Membre indisponible</span>}
          {!compact && <span className="skill-card-rating">
            {skill.owner?.ratingCount > 0
              ? <><StarFilled /> {Number(skill.owner.averageRating).toFixed(1)}</>
              : 'Nouveau'}
          </span>}
        </div>
        <div className="skill-card-footer">
          <span><ClockCircleOutlined /> 1 h = 1 crédit</span>
          <Link to={`/skills/${skill._id}`} aria-label={`Voir ${skill.title}`}>
            {isOwner ? 'Gérer' : 'Découvrir'} <ArrowRightOutlined />
          </Link>
        </div>
        {!compact && canBook && <Button block type="primary" onClick={() => onBook(skill)}>Demander ce service</Button>}
      </div>
    </article>
  );
}
