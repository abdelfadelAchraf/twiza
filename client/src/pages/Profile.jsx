import { useState } from 'react';
import { Avatar, Button, Card, Col, Divider, Form, Input, Rate, Row, Statistic, Typography, Tag, message } from 'antd';
import { ClockCircleOutlined, EnvironmentOutlined, UserOutlined, MailOutlined, SafetyCertificateOutlined } from '@ant-design/icons';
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
  const [saving, setSaving] = useState(false);

  const onFinish = async (values) => {
    setSaving(true);
    try {
      const updated = await updateMyProfile(values);
      setUser(updated);
      message.success('Votre profil a été mis à jour avec succès');
    } catch (error) {
      message.error(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div style={{ maxWidth: 1040, margin: '20px auto 40px' }}>
      <Row gutter={[24, 24]}>
        {/* CARTE PROFIL RÉSUMÉ */}
        <Col xs={24} md={9}>
          <Card
            style={{
              textAlign: 'center',
              borderRadius: 20,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
              border: '1px solid #E5E7EB',
            }}
          >
            <Avatar
              size={96}
              style={{
                backgroundColor: COLORS.accent,
                color: COLORS.text,
                fontSize: 34,
                fontWeight: 800,
                boxShadow: '0 8px 24px rgba(230, 168, 23, 0.25)',
              }}
            >
              {getInitials(user?.name)}
            </Avatar>

            <Title level={3} style={{ marginTop: 14, marginBottom: 4 }}>
              {user?.name}
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>{user?.email}</Text>

            <div style={{ marginTop: 8 }}>
              <Tag color={isAdmin ? 'gold' : 'blue'} style={{ borderRadius: 12 }}>
                {isAdmin ? <><SafetyCertificateOutlined /> Administrateur</> : 'Membre solidaire'}
              </Tag>
              {user?.city && (
                <Tag style={{ borderRadius: 12 }}>
                  <EnvironmentOutlined /> {user.city}
                </Tag>
              )}
            </div>

            <Divider style={{ margin: '18px 0' }} />

            <Statistic
              title="Solde de crédits-temps"
              value={user?.credits ?? 0}
              suffix="h"
              prefix={<ClockCircleOutlined />}
              valueStyle={{
                color: (user?.credits ?? 0) < 0 ? '#EF4444' : COLORS.accent,
                fontWeight: 800,
                fontSize: 28,
              }}
            />
            <Text type="secondary" style={{ fontSize: 11 }}>
              Découvert permis jusqu'à -3h
            </Text>

            <Divider style={{ margin: '18px 0' }} />

            <Rate disabled allowHalf value={user?.averageRating || 5} />
            <div style={{ marginTop: 4 }}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                {user?.ratingCount > 0 ? `${user.ratingCount} avis reçus` : 'Nouveau membre (5.0)'}
              </Text>
            </div>

            <Paragraph type="secondary" style={{ marginTop: 16, marginBottom: 0, fontSize: 12 }}>
              Membre de Twiza depuis {formatMemberSince(user?.createdAt || new Date())}
            </Paragraph>
          </Card>
        </Col>

        {/* FORMULAIRE MODIFICATION */}
        <Col xs={24} md={15}>
          <Card
            title={<span style={{ fontWeight: 700, color: COLORS.primary }}>Modifier mes informations</span>}
            style={{
              borderRadius: 20,
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
              border: '1px solid #E5E7EB',
            }}
          >
            <Form
              layout="vertical"
              requiredMark={false}
              onFinish={onFinish}
              initialValues={{ name: user?.name, city: user?.city, bio: user?.bio }}
              size="large"
            >
              <Form.Item
                name="name"
                label="Nom complet"
                rules={[
                  { required: true, message: 'Le nom est obligatoire' },
                  { min: 2, message: 'Au moins 2 caractères' },
                ]}
              >
                <Input prefix={<UserOutlined style={{ color: '#9CA3AF' }} />} style={{ borderRadius: 10 }} />
              </Form.Item>

              <Form.Item name="city" label="Ville">
                <Input prefix={<EnvironmentOutlined style={{ color: '#9CA3AF' }} />} style={{ borderRadius: 10 }} />
              </Form.Item>

              <Form.Item name="bio" label="Présentation & compétences">
                <Input.TextArea
                  rows={4}
                  maxLength={500}
                  showCount
                  placeholder="Décrivez vos compétences, ce que vous pouvez enseigner ou dépanner..."
                  style={{ borderRadius: 10 }}
                />
              </Form.Item>

              <Button
                type="primary"
                htmlType="submit"
                loading={saving}
                style={{
                  height: 42,
                  borderRadius: 10,
                  fontWeight: 600,
                  padding: '0 24px',
                }}
              >
                Enregistrer les modifications
              </Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
