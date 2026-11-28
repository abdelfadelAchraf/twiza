import { useState, useEffect } from 'react';
import { Typography, Tag, Button, Spin, Descriptions, Popconfirm, message } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSkillByIdRequest, deleteSkillRequest } from '../services/skillService';

const { Title, Paragraph, Text } = Typography;

export default function SkillDetail() {
    const { id } = useParams();      // récupère l'id depuis l'URL /skills/:id
    const navigate = useNavigate();
    const { user } = useAuth();

    const [skill, setSkill] = useState(null);
    const [loading, setLoading] = useState(true);

    // Charger l'annonce au montage du composant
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
    }, [id]);

    // Supprimer l'annonce
    const handleDelete = async () => {
        try {
            await deleteSkillRequest(id);
            message.success('Annonce supprimée');
            navigate('/skills');
        } catch (err) {
            message.error(err.response?.data?.message || 'Erreur lors de la suppression');
        }
    };

    if (loading) return <Spin style={{ display: 'block', marginTop: 80 }} />;
    if (!skill) return null;

    // Est-ce que l'utilisateur connecté est le propriétaire ?
    const isOwner = user?._id === skill.owner?._id;

    return (
        <div style={{ maxWidth: 700, margin: '40px auto', padding: '0 24px' }}>

            {/* Tags type + catégorie */}
            <div style={{ marginBottom: 12 }}>
                <Tag color={skill.type === 'offer' ? 'green' : 'blue'}>
                    {skill.type === 'offer' ? 'Offre' : 'Demande'}
                </Tag>
                <Tag>{skill.category}</Tag>
                <Tag color={skill.status === 'active' ? 'green' : 'orange'}>
                    {skill.status}
                </Tag>
            </div>

            <Title level={2}>{skill.title}</Title>
            <Paragraph>{skill.description}</Paragraph>

            {/* Infos de l'annonce */}
            <Descriptions bordered column={1} style={{ marginBottom: 24 }}>
                <Descriptions.Item label="Publié par">
                    {skill.owner?.name}
                </Descriptions.Item>
                <Descriptions.Item label="Ville">
                    {skill.city || '—'}
                </Descriptions.Item>
                <Descriptions.Item label="Date">
                    {new Date(skill.createdAt).toLocaleDateString('fr-FR')}
                </Descriptions.Item>
            </Descriptions>

            {/* Boutons — seulement si propriétaire */}
            {isOwner && (
                <div style={{ display: 'flex', gap: 12 }}>
                    <Button
                        icon={<EditOutlined />}
                        onClick={() => navigate(`/skills/${id}/edit`)}
                    >
                        Modifier
                    </Button>

                    <Popconfirm
                        title="Supprimer cette annonce ?"
                        description="Cette action est irréversible."
                        onConfirm={handleDelete}
                        okText="Oui, supprimer"
                        cancelText="Annuler"
                    >
                        <Button danger icon={<DeleteOutlined />}>
                            Supprimer
                        </Button>
                    </Popconfirm>
                </div>
            )}

        </div>
    );
}