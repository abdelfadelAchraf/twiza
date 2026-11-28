import { useState } from 'react';
import { Button, Form, Input, Typography, Tag, message, Card } from 'antd';
import { LockOutlined, MailOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { COLORS } from '../theme';

const { Title, Text } = Typography;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ email, password }) => {
    setLoading(true);
    try {
      await login(email, password);
      message.success('Connexion réussie !');
      navigate('/dashboard');
    } catch (error) {
      message.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  const fillDemoAccount = (form) => {
    form.setFieldsValue({
      email: 'sara@twiza.ma',
      password: 'Twiza123!',
    });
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
          maxWidth: 420,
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
            Connexion à Twiza
          </Title>
          <Text type="secondary" style={{ fontSize: 13.5 }}>
            Accédez à votre espace d'échange de crédits-temps
          </Text>
        </div>

        {/* COMPTE DE TEST RAPIDE */}
        {import.meta.env.DEV && (
          <Form.Item style={{ marginBottom: 18 }}>
            <Form.Item noStyle shouldUpdate>
              {(formInstance) => (
                <div
                  onClick={() => fillDemoAccount(formInstance)}
                  style={{
                    background: '#F9FAFB',
                    border: '1px dashed #D1D5DB',
                    borderRadius: 8,
                    padding: '9px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <span style={{ color: COLORS.primary, fontWeight: 600, fontSize: 12 }}>
                      ⚡ Compte de test (Sara)
                    </span>
                    <div style={{ color: '#6B7280', fontSize: 11 }}>
                      sara@twiza.ma · Remplir en un clic
                    </div>
                  </div>
                  <Tag color="blue" style={{ borderRadius: 4, margin: 0, fontSize: 11 }}>
                    Remplir
                  </Tag>
                </div>
              )}
            </Form.Item>
          </Form.Item>
        )}

        <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large">
          <Form.Item
            name="email"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Email</span>}
            rules={[
              { required: true, message: 'Veuillez saisir votre email' },
              { type: 'email', message: 'Email invalide' },
            ]}
          >
            <Input prefix={<MailOutlined style={{ color: '#9CA3AF' }} />} placeholder="nom@exemple.ma" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontWeight: 600, fontSize: 13, color: '#374151' }}>Mot de passe</span>}
            rules={[{ required: true, message: 'Veuillez saisir votre mot de passe' }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#9CA3AF' }} />} placeholder="••••••••" style={{ borderRadius: 8 }} />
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
            Se connecter
          </Button>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 20, borderTop: '1px solid #F3F4F6', paddingTop: 16 }}>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Pas encore membre ?{' '}
          </Text>
          <Link to="/register" style={{ color: COLORS.primary, fontWeight: 600, fontSize: 13 }}>
            Rejoindre (2h offertes)
          </Link>
        </div>
      </div>
    </div>
  );
}
