import { useState } from 'react';
import { Alert, App as AntApp, Button, Card, Form, Input, Typography } from 'antd';
import { LockOutlined, MailOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

const { Title, Text } = Typography;

export default function Login() {
  const { login } = useAuth();
  const { message } = AntApp.useApp();
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ email, password }) => {
    setLoading(true);
    try {
      await login(email, password);
      message.success('Bienvenue sur Twiza !');
    } catch (error) {
      message.error(getErrorMessage(error));
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 420, margin: '40px auto' }}>
      <Title level={3} style={{ textAlign: 'center', marginTop: 0 }}>
        Connexion
      </Title>

      {import.meta.env.DEV && (
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="Compte de démo"
          description="sara@twiza.ma / Twiza123!"
        />
      )}

      <Form layout="vertical" onFinish={onFinish} requiredMark={false} size="large">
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

        <Form.Item
          name="password"
          label="Mot de passe"
          rules={[{ required: true, message: 'Veuillez saisir votre mot de passe' }]}
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
        </Form.Item>

        <Button type="primary" htmlType="submit" block loading={loading}>
          Se connecter
        </Button>
      </Form>

      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <Text type="secondary">Pas encore de compte ? </Text>
        <Link to="/register">Créer un compte</Link>
      </div>
    </Card>
  );
}
