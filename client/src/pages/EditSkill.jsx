import { useState, useEffect } from 'react';
import { Form, Input, Select, Button, Typography, message, Spin } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import { getSkillByIdRequest, updateSkillRequest } from '../services/skillService';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const CATEGORIES = ['langues', 'informatique', 'bricolage', 'cuisine', 'musique', 'soutien scolaire', 'autre'];

export default function EditSkill() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true); // chargement initial

    // Charger l'annonce et pré-remplir le formulaire
    useEffect(() => {
        const load = async () => {
            try {
                const skill = await getSkillByIdRequest(id);
                // pré-remplir tous les champs du formulaire
                form.setFieldsValue({
                    title: skill.title,
                    description: skill.description,
                    category: skill.category,
                    type: skill.type,
                    city: skill.city,
                    status: skill.status,
                });
            } catch (err) {
                message.error('Annonce introuvable');
                navigate('/skills');
            } finally {
                setFetching(false);
            }
        };
        load();
    }, [id]);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            await updateSkillRequest(id, values);
            message.success('Annonce modifiée avec succès !');
            navigate(`/skills/${id}`);
        } catch (err) {
            message.error(err.response?.data?.message || 'Erreur lors de la modification');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return <Spin style={{ display: 'block', marginTop: 80 }} />;

    return (
        <div style={{ maxWidth: 600, margin: '40px auto', padding: '0 24px' }}>
            <Title level={2}>Modifier l'annonce</Title>

            <Form form={form} layout="vertical" onFinish={handleSubmit}>

                <Form.Item name="title" label="Titre"
                    rules={[{ required: true, message: 'Le titre est obligatoire' }]}>
                    <Input />
                </Form.Item>

                <Form.Item name="description" label="Description"
                    rules={[{ required: true, message: 'La description est obligatoire' }]}>
                    <TextArea rows={4} />
                </Form.Item>

                <Form.Item name="category" label="Catégorie"
                    rules={[{ required: true, message: 'Choisissez une catégorie' }]}>
                    <Select>
                        {CATEGORIES.map((cat) => (
                            <Option key={cat} value={cat}>{cat}</Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item name="type" label="Type"
                    rules={[{ required: true }]}>
                    <Select>
                        <Option value="offer">Offre</Option>
                        <Option value="request">Demande</Option>
                    </Select>
                </Form.Item>

                <Form.Item name="city" label="Ville">
                    <Input />
                </Form.Item>

                <Form.Item name="status" label="Statut">
                    <Select>
                        <Option value="active">Active</Option>
                        <Option value="paused">En pause</Option>
                        <Option value="archived">Archivée</Option>
                    </Select>
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                        Enregistrer les modifications
                    </Button>
                </Form.Item>

            </Form>
        </div>
    );
}