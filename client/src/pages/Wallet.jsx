import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  Table,
  Tag,
  Button,
  Space,
  Avatar,
  Typography,
  Tooltip,
  Empty,
  Radio,
} from 'antd';
import {
  ClockCircleOutlined,
  ArrowDownOutlined,
  ArrowUpOutlined,
  ReloadOutlined,
  UserOutlined,
  WalletOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useAuth } from '../context/AuthContext';
import { getMyTransactionsRequest } from '../services/transactionService';
import { getMeRequest } from '../services/authService';
import { COLORS } from '../theme';

const { Title, Text, Paragraph } = Typography;

export default function Wallet() {
  const { user, setUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDirection, setFilterDirection] = useState('all');

  // Toujours synchroniser avec /api/transactions/me et /api/auth/me
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [txData, freshUser] = await Promise.all([
        getMyTransactionsRequest(),
        getMeRequest().catch(() => null),
      ]);
      setTransactions(txData || []);
      if (freshUser) setUser(freshUser);
    } catch (err) {
      console.error('Erreur chargement portefeuille :', err);
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Calcul des totaux : heures gagnées et heures dépensées
  const { totalEarned, totalSpent } = useMemo(() => {
    let earned = 0;
    let spent = 0;
    transactions.forEach((tx) => {
      const isEarned = tx.to?._id === user?._id;
      if (isEarned) {
        earned += tx.hours || 0;
      } else {
        spent += tx.hours || 0;
      }
    });
    return {
      totalEarned: Number(earned.toFixed(1)),
      totalSpent: Number(spent.toFixed(1)),
    };
  }, [transactions, user]);

  // Filtrage selon le sens (gagné ou dépensé)
  const filteredTransactions = useMemo(() => {
    if (filterDirection === 'earned') {
      return transactions.filter((tx) => tx.to?._id === user?._id);
    }
    if (filterDirection === 'spent') {
      return transactions.filter((tx) => tx.from?._id === user?._id);
    }
    return transactions;
  }, [transactions, filterDirection, user]);

  // Colonnes du tableau d'historique
  const columns = [
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => (
        <div>
          <div style={{ fontWeight: 500, color: '#111827' }}>
            {dayjs(d).format('DD/MM/YYYY')}
          </div>
          <Text type="secondary" style={{ fontSize: 12 }}>
            {dayjs(d).format('HH:mm')}
          </Text>
        </div>
      ),
    },
    {
      title: 'Personne',
      key: 'person',
      render: (_, tx) => {
        const isEarned = tx.to?._id === user?._id;
        const otherPerson = isEarned ? tx.from : tx.to;
        return (
          <Space>
            <Avatar style={{ backgroundColor: COLORS.primary, borderRadius: 6 }}>
              {otherPerson?.name?.[0]?.toUpperCase() || <UserOutlined />}
            </Avatar>
            <div>
              <div style={{ fontWeight: 600, color: '#111827' }}>
                {otherPerson?.name || 'Membre Twiza'}
              </div>
              <Text type="secondary" style={{ fontSize: 11 }}>
                {isEarned ? 'Donneur du service' : 'Bénéficiaire'} {otherPerson?.city && `· ${otherPerson.city}`}
              </Text>
            </div>
          </Space>
        );
      },
    },
    {
      title: 'Sens du mouvement',
      key: 'direction',
      render: (_, tx) => {
        const isEarned = tx.to?._id === user?._id;
        return isEarned ? (
          <Tag
            color="success"
            icon={<ArrowDownOutlined />}
            style={{ borderRadius: 6, fontWeight: 600, padding: '2px 8px' }}
          >
            Gagné
          </Tag>
        ) : (
          <Tag
            color="error"
            icon={<ArrowUpOutlined />}
            style={{ borderRadius: 6, fontWeight: 600, padding: '2px 8px' }}
          >
            Dépensé
          </Tag>
        );
      },
    },
    {
      title: 'Heures',
      dataIndex: 'hours',
      key: 'hours',
      align: 'right',
      render: (h, tx) => {
        const isEarned = tx.to?._id === user?._id;
        return (
          <span
            style={{
              fontWeight: 800,
              fontSize: 15,
              color: isEarned ? '#10B981' : '#EF4444',
            }}
          >
            {isEarned ? `+${h} h` : `-${h} h`}
          </span>
        );
      },
    },
  ];

  return (
    <div style={{ maxWidth: 1040, margin: '20px auto 40px', padding: '0 16px' }}>
      {/* EN-TÊTE DE LA PAGE */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <Title level={2} style={{ margin: 0, color: '#111827', fontWeight: 800 }}>
            Mon portefeuille de temps
          </Title>
          <Text type="secondary" style={{ fontSize: 14 }}>
            Visualisez votre solde et l'historique complet de vos mouvements de crédits.
          </Text>
        </div>

        <Tooltip title="Actualiser le solde et les transactions">
          <Button
            icon={<ReloadOutlined />}
            onClick={loadData}
            loading={loading}
            style={{ borderRadius: 8, height: 38 }}
          >
            Actualiser
          </Button>
        </Tooltip>
      </div>

      {/* 1. SOLDE EN GRAND, EN SAFRAN + TOTAUX */}
      <Row gutter={[20, 20]} style={{ marginBottom: 28 }}>
        {/* SOLDE EN GRAND, EN SAFRAN */}
        <Col xs={24} md={10}>
          <Card
            style={{
              borderRadius: 8,
              border: '1px solid #E5E7EB',
              background: '#FFFFFF',
              boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
            bodyStyle={{ padding: 24 }}
          >
            <Text type="secondary" style={{ fontSize: 13, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Solde disponible
            </Text>
            <div style={{ marginTop: 8, marginBottom: 8, display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span
                style={{
                  fontSize: 52,
                  fontWeight: 900,
                  color: COLORS.accent, // Solde en safran
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
                }}
              >
                {user?.credits ?? 0}
              </span>
              <span
                style={{
                  fontSize: 24,
                  fontWeight: 800,
                  color: COLORS.accent, // Heures en safran
                }}
              >
                heures
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#6B7280', fontSize: 12 }}>
              <ClockCircleOutlined />
              <span>Découvert autorisé de <strong>-3h</strong> maximum</span>
            </div>
          </Card>
        </Col>

        {/* TOTAUX : HEURES GAGNÉES ET HEURES DÉPENSÉES */}
        <Col xs={24} md={14}>
          <Row gutter={[16, 16]} style={{ height: '100%' }}>
            {/* HEURES GAGNÉES (VERT) */}
            <Col xs={24} sm={12}>
              <Card
                style={{
                  borderRadius: 8,
                  border: '1px solid #E5E7EB',
                  borderTop: '4px solid #10B981',
                  background: '#FFFFFF',
                  height: '100%',
                }}
                bodyStyle={{ padding: 20 }}
              >
                <Statistic
                  title={<span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Heures reçues (Gagnées)</span>}
                  value={totalEarned}
                  suffix="h"
                  valueStyle={{ color: '#10B981', fontWeight: 800, fontSize: 32 }}
                  prefix={<ArrowDownOutlined />}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Services rendus à la communauté
                </Text>
              </Card>
            </Col>

            {/* HEURES DÉPENSÉES (ROUGE) */}
            <Col xs={24} sm={12}>
              <Card
                style={{
                  borderRadius: 8,
                  border: '1px solid #E5E7EB',
                  borderTop: '4px solid #EF4444',
                  background: '#FFFFFF',
                  height: '100%',
                }}
                bodyStyle={{ padding: 20 }}
              >
                <Statistic
                  title={<span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Heures données (Dépensées)</span>}
                  value={totalSpent}
                  suffix="h"
                  valueStyle={{ color: '#EF4444', fontWeight: 800, fontSize: 32 }}
                  prefix={<ArrowUpOutlined />}
                />
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Services reçus d’autres membres
                </Text>
              </Card>
            </Col>
          </Row>
        </Col>
      </Row>

      {/* 2. TABLE DE L'HISTORIQUE */}
      <Card
        style={{
          borderRadius: 8,
          border: '1px solid #E5E7EB',
          background: '#FFFFFF',
          boxShadow: '0 4px 16px rgba(0,0,0,0.04)',
        }}
        bodyStyle={{ padding: 20 }}
        title={
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>
              <WalletOutlined style={{ marginRight: 8, color: COLORS.primary }} />
              Historique des mouvements ({transactions.length})
            </span>

            {/* FILTRE PAR SENS */}
            <Radio.Group
              value={filterDirection}
              onChange={(e) => setFilterDirection(e.target.value)}
              size="small"
              buttonStyle="solid"
            >
              <Radio.Button value="all">Tous</Radio.Button>
              <Radio.Button value="earned">Gagnés (+)</Radio.Button>
              <Radio.Button value="spent">Dépensés (-)</Radio.Button>
            </Radio.Group>
          </div>
        }
      >
        <Table
          dataSource={filteredTransactions}
          columns={columns}
          rowKey="_id"
          loading={loading}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          locale={{ emptyText: <Empty description="Aucun mouvement de crédits pour le moment" /> }}
        />
      </Card>
    </div>
  );
}
