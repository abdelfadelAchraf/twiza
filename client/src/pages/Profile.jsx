import { useState } from 'react';
import { App as AntApp, Avatar, Button, Card, Col, Divider, Form, Input, Rate, Row, Statistic, Typography } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useAuth } from '../context/AuthContext';
import { updateMyProfile } from '../services/userService';
import { getErrorMessage } from '../services/api';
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

const formatMemberSince = (date) =>
  new Date(date).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

export default function Profile() {
  const { user, setUser } = useAuth();
  const { message } = AntApp.useApp();
  const [saving, setSaving] = useState(false);

  const onFinish = async (values) => {
    setSaving(true);
    try {
      const updated = await updateMyProfile(values);
      setUser(updated);
      message.success('Profil mis à jour');
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Row gutter={[24, 24]}>
      <Col xs={24} md={9}>
        <Card style={{ textAlign: 'center' }}>
          <Avatar size={96} style={{ background: COLORS.primary, fontSize: 36 }}>
            {getInitials(user.name)}
          </Avatar>
          <Title level={3} style={{ marginBottom: 0 }}>
            {user.name}
          </Title>
          <Text type="secondary">{user.email}</Text>

          {user.city && (
            <div style={{ marginTop: 8 }}>
              <EnvironmentOutlined /> {user.city}
            </div>
          )}

          <Divider />

          <Statistic
            title="Solde de crédits-temps"
            value={user.credits}
            suffix="h"
            prefix={<ClockCircleOutlined />}
            valueStyle={{ color: COLORS.accent, fontWeight: 600 }}
          />

          <Divider />

          <Rate disabled allowHalf value={user.averageRating} />
          <div>
            <Text type="secondary">
              {user.ratingCount > 0 ? `${user.ratingCount} avis` : "Pas encore d'avis"}
            </Text>
          </div>

          <Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0 }}>
            Membre depuis {formatMemberSince(user.createdAt)}
          </Paragraph>
        </Card>
      </Col>

      <Col xs={24} md={15}>
        <Card title="Modifier mon profil">
          <Form
            layout="vertical"
            requiredMark={false}
            onFinish={onFinish}
            initialValues={{ name: user.name, city: user.city, bio: user.bio }}
          >
            <Form.Item
              name="name"
              label="Nom complet"
              rules={[
                { required: true, message: 'Le nom est obligatoire' },
                { min: 2, message: 'Au moins 2 caractères' },
              ]}
            >
              <Input />
            </Form.Item>

            <Form.Item name="city" label="Ville">
              <Input />
            </Form.Item>

            <Form.Item name="bio" label="Présentation">
              <Input.TextArea
                rows={4}
                maxLength={500}
                showCount
                placeholder="Parlez de vous, de vos compétences et de ce que vous aimeriez apprendre"
              />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={saving}>
              Enregistrer
            </Button>
          </Form>
        </Card>
      </Col>
    </Row>
  );
}
