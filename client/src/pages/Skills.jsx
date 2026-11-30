import { useState, useEffect } from 'react';
import { Typography, Input, Select, Button, Card, Tag, Row, Col, Pagination, Spin, Empty } from 'antd';
import { SearchOutlined, PlusOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getSkillsRequest } from '../services/skillService';

const { Title, Text } = Typography;
const { Option } = Select;

const CATEGORIES = ['langues', 'informatique', 'bricolage', 'cuisine', 'musique', 'soutien scolaire', 'autre'];

export default function Skills() {
    const navigate = useNavigate();
    const { user } = useAuth();

    // --- états ---
    const [skills, setSkills] = useState([]);   // liste des annonces
    const [total, setTotal] = useState(0);    // total pour la pagination
    const [loading, setLoading] = useState(false);

    // --- filtres ---
    const [q, setQ] = useState('');
    const [category, setCategory] = useState('');
    const [type, setType] = useState('');
    const [page, setPage] = useState(1);

    // --- charger les annonces ---
    const fetchSkills = async () => {
        setLoading(true);
        try {
            const params = { page, limit: 10 };
            if (q) params.q = q;
            if (category) params.category = category;
            if (type) params.type = type;

            const result = await getSkillsRequest(params);
            setSkills(result.data);
            setTotal(result.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    // relancer fetchSkills quand page change
    useEffect(() => {
        fetchSkills();
    }, [page]);

    // quand on cherche, revenir à la page 1
    const handleSearch = () => {
        setPage(1);
        fetchSkills();
    };

    return (
        <div style={{ padding: '24px', maxWidth: 1100, margin: '0 auto' }}>

            {/* Titre + bouton créer */}
            <Row justify="space-between" align="middle" style={{ marginBottom: 24 }}>
                <Title level={2}>Annonces de compétences</Title>
                {user && (
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        onClick={() => navigate('/skills/create')}
                    >
                        Publier une annonce
                    </Button>
                )}
            </Row>

            {/* Barre de recherche + filtres */}
            <Row gutter={[12, 12]} style={{ marginBottom: 24 }}>
                <Col xs={24} md={10}>
                    <Input
                        placeholder="Rechercher une compétence..."
                        prefix={<SearchOutlined />}
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        onPressEnter={handleSearch}
                    />
                </Col>
                <Col xs={12} md={5}>
                    <Select
                        placeholder="Catégorie"
                        allowClear
                        style={{ width: '100%' }}
                        value={category || undefined}
                        onChange={(val) => setCategory(val || '')}
                    >
                        {CATEGORIES.map((cat) => (
                            <Option key={cat} value={cat}>{cat}</Option>
                        ))}
                    </Select>
                </Col>
                <Col xs={12} md={5}>
                    <Select
                        placeholder="Type"
                        allowClear
                        style={{ width: '100%' }}
                        value={type || undefined}
                        onChange={(val) => setType(val || '')}
                    >
                        <Option value="offer">Offre</Option>
                        <Option value="request">Demande</Option>
                    </Select>
                </Col>
                <Col xs={24} md={4}>
                    <Button type="primary" block onClick={handleSearch}>
                        Rechercher
                    </Button>
                </Col>
            </Row>

            {/* Liste des annonces */}
            <Spin spinning={loading}>
                {skills.length === 0 && !loading ? (
                    <Empty description="Aucune annonce trouvée" />
                ) : (
                    <Row gutter={[16, 16]}>
                        {skills.map((skill) => (
                            <Col xs={24} sm={12} md={8} key={skill._id}>
                                <Card
                                    hoverable
                                    onClick={() => navigate(`/skills/${skill._id}`)}
                                >
                                    <Tag color={skill.type === 'offer' ? 'green' : 'blue'}>
                                        {skill.type === 'offer' ? 'Offre' : 'Demande'}
                                    </Tag>
                                    <Tag>{skill.category}</Tag>

                                    <Title level={5} style={{ marginTop: 8 }}>
                                        {skill.title}
                                    </Title>

                                    <Text type="secondary" style={{ fontSize: 13 }}>
                                        {skill.description.slice(0, 80)}...
                                    </Text>

                                    <div style={{ marginTop: 12 }}>
                                        <Text strong>{skill.owner?.name}</Text>
                                        {skill.city && (
                                            <Text type="secondary"> · {skill.city}</Text>
                                        )}
                                    </div>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                )}
            </Spin>

            {/* Pagination */}
            {total > 10 && (
                <div style={{ textAlign: 'center', marginTop: 32 }}>
                    <Pagination
                        current={page}
                        total={total}
                        pageSize={10}
                        onChange={(p) => setPage(p)}
                    />
                </div>
            )}
        </div>
    );
}