import { useState } from 'react';
import { App as AntApp, Button, Card, Form, Input, Typography } from 'antd';
import { EnvironmentOutlined, LockOutlined, MailOutlined, UserOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';
import { COLORS } from '../theme';

const { Title, Text } = Typography;

export default function Register() {
  const { register } = useAuth();
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ name, email, city, password }) => {
    setLoading(true);
    try {
      await register({ name, email, city, password });
      message.success('Compte créé : 2 crédits-temps vous sont offerts !');
    } catch (error) {
      message.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 460, margin: '40px auto' }}>
      <Title level={3} style={{ textAlign: 'center', marginTop: 0 }}>
        Rejoindre Twiza
      </Title>
      <Text style={{ display: 'block', textAlign: 'center', marginBottom: 24 }}>
        Inscrivez-vous et recevez{' '}
        <strong style={{ color: COLORS.accent }}>2 crédits-temps</strong> pour commencer.
      </Text>

      <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large">
        <Form.Item
          name="name"
          label="Nom complet"
          rules={[
            { required: true, message: 'Veuillez saisir votre nom' },
            { min: 2, message: 'Au moins 2 caractères' },
          ]}
        >
          <Input prefix={<UserOutlined />} autoComplete="name" />
        </Form.Item>

        <Form.Item
          name="email"
          label="Email"
          rules={[
            { required: true, message: 'Veuillez saisir votre email' },
            { type: 'email', message: 'Email invalide' },
          ]}
        >
          <Input prefix={<MailOutlined />} autoComplete="email" />
        </Form.Item>

        <Form.Item name="city" label="Ville (facultatif)">
          <Input prefix={<EnvironmentOutlined />} />
        </Form.Item>

        <Form.Item
          name="password"
          label="Mot de passe"
          rules={[
            { required: true, message: 'Veuillez choisir un mot de passe' },
            { min: 6, message: 'Au moins 6 caractères' },
          ]}
          hasFeedback
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
        </Form.Item>

        <Form.Item
          name="confirm"
          label="Confirmer le mot de passe"
          dependencies={['password']}
          hasFeedback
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
          <Input.Password prefix={<LockOutlined />} autoComplete="new-password" />
        </Form.Item>

        <Button type="primary" htmlType="submit" block loading={loading}>
          Créer mon compte
        </Button>
      </Form>

      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Text type="secondary">Déjà inscrit ? </Text>
        <Link to="/login">Se connecter</Link>
      </div>
    </Card>
  );
}
