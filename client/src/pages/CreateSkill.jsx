import { useState } from 'react';
import { Form, Input, Select, Button, Typography, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { createSkillRequest } from '../services/skillService';

const { Title } = Typography;
const { Option } = Select;
const { TextArea } = Input;

const CATEGORIES = ['langues', 'informatique', 'bricolage', 'cuisine', 'musique', 'soutien scolaire', 'autre'];

export default function CreateSkill() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            await createSkillRequest(values);
            message.success('Annonce publiée avec succès !');
            navigate('/skills');
        } catch (err) {
            message.error(err.response?.data?.message || 'Erreur lors de la publication');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: 600, margin: '40px auto', padding: '0 24px' }}>
            <Title level={2}>Publier une annonce</Title>

            <Form form={form} layout="vertical" onFinish={handleSubmit}>

                <Form.Item
                    name="title"
                    label="Titre"
                    rules={[{ required: true, message: 'Le titre est obligatoire' }]}
                >
                    <Input placeholder="Ex: Cours de guitare pour débutants" />
                </Form.Item>

                <Form.Item
                    name="description"
                    label="Description"
                    rules={[{ required: true, message: 'La description est obligatoire' }]}
                >
                    <TextArea rows={4} placeholder="Décrivez votre compétence..." />
                </Form.Item>

                <Form.Item
                    name="category"
                    label="Catégorie"
                    rules={[{ required: true, message: 'Choisissez une catégorie' }]}
                >
                    <Select placeholder="Sélectionner une catégorie">
                        {CATEGORIES.map((cat) => (
                            <Option key={cat} value={cat}>{cat}</Option>
                        ))}
                    </Select>
                </Form.Item>

                <Form.Item
                    name="type"
                    label="Type"
                    rules={[{ required: true, message: 'Choisissez le type' }]}
                >
                    <Select placeholder="Offre ou demande ?">
                        <Option value="offer">Offre — je propose cette compétence</Option>
                        <Option value="request">Demande — je cherche cette compétence</Option>
                    </Select>
                </Form.Item>

                <Form.Item name="city" label="Ville">
                    <Input placeholder="Ex: Casablanca" />
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                        Publier l'annonce
                    </Button>
                </Form.Item>

            </Form>
        </div>
    );
}