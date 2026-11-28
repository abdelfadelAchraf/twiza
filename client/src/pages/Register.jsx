import { useState } from 'react';
import { Button, Form, Input, Typography, message } from 'antd';
import { EnvironmentOutlined, LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { COLORS } from '../theme';

const { Title, Text } = Typography;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ name, email, city, password }) => {
    setLoading(true);
    try {
      await register({ name, email, city, password });
      message.success('Compte créé : 2 crédits-temps vous sont offerts !');
      navigate('/dashboard');
    } catch (error) {
      message.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '30px 16px',
        background: COLORS.background,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 460,
          background: '#FFFFFF',
          border: '1px solid #E5E7EB',
          borderRadius: 10,
          padding: '36px 32px',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
        }}
      >
        {/* LOGO & TITRE */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: 8,
              background: COLORS.primary,
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 20,
              fontWeight: 900,
              marginBottom: 12,
            }}
          >
            ⵣ
          </div>
          <Title level={3} style={{ color: '#111827', margin: '0 0 6px', fontWeight: 800 }}>
            Rejoindre Twiza
          </Title>
          <Text type="secondary" style={{ fontSize: 13.5 }}>
            Inscrivez-vous et recevez{' '}
            <strong style={{ color: COLORS.accent }}>2 crédits-temps offerts</strong> pour démarrer.
          </Text>
        </div>

        <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large">
          <Form.Item
            name="name"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Nom complet</span>}
            rules={[
              { required: true, message: 'Veuillez saisir votre nom' },
              { min: 2, message: 'Au moins 2 caractères' },
            ]}
          >
            <Input prefix={<UserOutlined style={{ color: '#9CA3AF' }} />} placeholder="Ex: Sara Benali" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="email"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Adresse email</span>}
            rules={[
              { required: true, message: 'Veuillez saisir votre email' },
              { type: 'email', message: 'Email invalide' },
            ]}
          >
            <Input prefix={<MailOutlined style={{ color: '#9CA3AF' }} />} placeholder="nom@exemple.ma" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="city"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Ville (Maroc)</span>}
          >
            <Input prefix={<EnvironmentOutlined style={{ color: '#9CA3AF' }} />} placeholder="Casablanca, Rabat..." style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Mot de passe</span>}
            rules={[
              { required: true, message: 'Veuillez choisir un mot de passe' },
              { min: 6, message: 'Au moins 6 caractères' },
            ]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#9CA3AF' }} />} placeholder="Au moins 6 caractères" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="confirm"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Confirmer le mot de passe</span>}
            dependencies={['password']}
            rules={[
              { required: true, message: 'Veuillez confirmer le mot de passe' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('password') === value) return Promise.resolve();
                  return Promise.reject(new Error('Les mots de passe ne correspondent pas'));
                },
              }),
            ]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#9CA3AF' }} />} placeholder="Confirmer le mot de passe" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            loading={loading}
            style={{
              background: COLORS.primary,
              borderRadius: 8,
              height: 42,
              fontWeight: 600,
              marginTop: 8,
            }}
          >
            Créer mon compte (2h offertes)
          </Button>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 20, borderTop: '1px solid #F3F4F6', paddingTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Déjà inscrit sur Twiza ?{' '}
          </Text>
          <Link to="/login" style={{ color: COLORS.primary, fontWeight: 600, fontSize: 13 }}>
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
