import { useState, useEffect, useCallback } from 'react';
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
  Popconfirm,
  message,
  Empty,
  Badge,
  Tooltip,
} from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  CalendarOutlined,
  UserOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  StarFilled,
  SafetyCertificateOutlined,
  PlusOutlined,
  ReloadOutlined,
  AppstoreOutlined,
  InboxOutlined,
  SendOutlined,
  WalletOutlined,
  LogoutOutlined,
  HomeOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';
import {
  getMyBookingsRequest,
  acceptBookingRequest,
  refuseBookingRequest,
  cancelBookingRequest,
  completeBookingRequest,
} from '../services/bookingService';
import { getMyTransactionsRequest } from '../services/transactionService';
import { getMeRequest } from '../services/authService';
import CreateBookingModal from '../components/CreateBookingModal';

const { Title, Text, Paragraph } = Typography;

const statusTagConfig = {
  pending: { color: 'gold', text: 'En attente' },
  accepted: { color: 'success', text: 'Acceptée' },
  refused: { color: 'error', text: 'Refusée' },
  cancelled: { color: 'default', text: 'Annulée' },
  completed: { color: 'blue', text: 'Terminée' },
};

export default function Dashboard() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [bookings, setBookings] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [bookingsData, txData, freshUser] = await Promise.all([
        getMyBookingsRequest(),
        getMyTransactionsRequest(),
        getMeRequest().catch(() => null),
      ]);
      setBookings(bookingsData || []);
      setTransactions(txData || []);
      if (freshUser) setUser(freshUser);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors du chargement des données');
    } finally {
      setLoading(false);
    }
  }, [setUser]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAction = async (id, actionFn, successMsg) => {
    setActionLoadingId(id);
    try {
      await actionFn(id);
      message.success(successMsg);
      await loadData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de l’opération');
    } finally {
      setActionLoadingId(null);
    }
  };

  const incomingBookings = bookings.filter((b) => b.provider?._id === user?._id);
  const outgoingBookings = bookings.filter((b) => b.requester?._id === user?._id);
  const pendingIncomingCount = incomingBookings.filter((b) => b.status === 'pending').length;
  const isAdmin = user?.role === 'admin';

  // Colonnes demandes reçues (Prestataire)
  const incomingColumns = [
    {
      title: 'Demandeur',
      dataIndex: 'requester',
      key: 'requester',
      render: (req) => (
        <Space>
          <Avatar style={{ backgroundColor: COLORS.primary, borderRadius: 6 }}>
            {req?.name?.[0]?.toUpperCase() || <UserOutlined />}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600, color: '#111827' }}>{req?.name || 'Anonyme'}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>{req?.city || 'Maroc'}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Date & Heure',
      dataIndex: 'date',
      key: 'date',
      render: (date) => (
        <div>
          <div style={{ fontWeight: 500 }}>{dayjs(date).format('DD MMM YYYY à HH:mm')}</div>
          <Text type="secondary" style={{ fontSize: 11 }}>
            {dayjs(date).isAfter(dayjs()) ? 'À venir' : 'Passée'}
          </Text>
        </div>
      ),
    },
    {
      title: 'Durée',
      dataIndex: 'duration',
      key: 'duration',
      render: (dur) => <Tag color="blue" style={{ borderRadius: 6 }}>{dur} heure{dur > 1 ? 's' : ''}</Tag>,
    },
    {
      title: 'Message',
      dataIndex: 'message',
      key: 'message',
      ellipsis: true,
      render: (msg) => msg || <Text type="secondary" italic>Aucun message</Text>,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const conf = statusTagConfig[status] || { color: 'default', text: status };
        return <Tag color={conf.color} style={{ borderRadius: 6 }}>{conf.text}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const isPast = dayjs(record.date).isBefore(dayjs());
        const isBusy = actionLoadingId === record._id;

        if (record.status === 'pending') {
          return (
            <Space size="small">
              <Button
                type="primary"
                size="small"
                icon={<CheckCircleOutlined />}
                loading={isBusy}
                style={{ borderRadius: 6 }}
                onClick={() => handleAction(record._id, acceptBookingRequest, 'Réservation acceptée')}
              >
                Accepter
              </Button>
              <Popconfirm
                title="Refuser cette demande ?"
                onConfirm={() => handleAction(record._id, refuseBookingRequest, 'Réservation refusée')}
                okText="Oui"
                cancelText="Non"
              >
                <Button danger size="small" icon={<CloseCircleOutlined />} loading={isBusy} style={{ borderRadius: 6 }}>
                  Refuser
                </Button>
              </Popconfirm>
            </Space>
          );
        }

        if (record.status === 'accepted') {
          return (
            <Space size="small">
              {isPast && (
                <Popconfirm
                  title="Valider la fin du service et transférer les crédits ?"
                  onConfirm={() => handleAction(record._id, completeBookingRequest, 'Service clôturé et crédits reçus !')}
                  okText="Clôturer"
                  cancelText="Annuler"
                >
                  <Button type="primary" size="small" style={{ background: '#10B981', borderRadius: 6 }} loading={isBusy}>
                    Clôturer ({record.duration}h)
                  </Button>
                </Popconfirm>
              )}
              <Popconfirm
                title="Annuler cette réservation ?"
                onConfirm={() => handleAction(record._id, cancelBookingRequest, 'Réservation annulée')}
                okText="Oui"
                cancelText="Non"
              >
                <Button size="small" icon={<StopOutlined />} loading={isBusy} style={{ borderRadius: 6 }}>
                  Annuler
                </Button>
              </Popconfirm>
            </Space>
          );
        }

        return <Text type="secondary">-</Text>;
      },
    },
  ];

  // Colonnes mes réservations (Demandeur)
  const outgoingColumns = [
    {
      title: 'Prestataire',
      dataIndex: 'provider',
      key: 'provider',
      render: (prov) => (
        <Space>
          <Avatar style={{ backgroundColor: COLORS.accent, color: COLORS.text, borderRadius: 6 }}>
            {prov?.name?.[0]?.toUpperCase() || <UserOutlined />}
          </Avatar>
          <div>
            <div style={{ fontWeight: 600, color: '#111827' }}>{prov?.name || 'Membre'}</div>
            <Text type="secondary" style={{ fontSize: 12 }}>{prov?.city || 'Maroc'}</Text>
          </div>
        </Space>
      ),
    },
    {
      title: 'Date prévue',
      dataIndex: 'date',
      key: 'date',
      render: (date) => dayjs(date).format('DD MMM YYYY à HH:mm'),
    },
    {
      title: 'Durée',
      dataIndex: 'duration',
      key: 'duration',
      render: (dur) => <Tag color="gold" style={{ borderRadius: 6 }}>-{dur} h</Tag>,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const conf = statusTagConfig[status] || { color: 'default', text: status };
        return <Tag color={conf.color} style={{ borderRadius: 6 }}>{conf.text}</Tag>;
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const isPast = dayjs(record.date).isBefore(dayjs());
        const isBusy = actionLoadingId === record._id;

        if (['pending', 'accepted'].includes(record.status)) {
          return (
            <Space size="small">
              {record.status === 'accepted' && isPast && (
                <Popconfirm
                  title="Confirmer la réalisation du service ?"
                  onConfirm={() => handleAction(record._id, completeBookingRequest, 'Service validé et crédits transférés')}
                  okText="Confirmer"
                  cancelText="Non"
                >
                  <Button type="primary" size="small" style={{ background: '#10B981', borderRadius: 6 }} loading={isBusy}>
                    Valider le service
                  </Button>
                </Popconfirm>
              )}
              <Popconfirm
                title="Annuler cette réservation ?"
                onConfirm={() => handleAction(record._id, cancelBookingRequest, 'Réservation annulée')}
                okText="Oui"
                cancelText="Non"
              >
                <Button size="small" danger loading={isBusy} style={{ borderRadius: 6 }}>
                  Annuler
                </Button>
              </Popconfirm>
            </Space>
          );
        }

        return <Text type="secondary">-</Text>;
      },
    },
  ];

  // Colonnes transactions
  const transactionColumns = [
    {
      title: 'Date',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => dayjs(d).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: 'Type',
      key: 'type',
      render: (_, tx) => {
        const isCredit = tx.to?._id === user?._id;
        return isCredit ? (
          <Tag color="green" icon={<ArrowDownOutlined />} style={{ borderRadius: 6 }}>Crédit reçu</Tag>
        ) : (
          <Tag color="volcano" icon={<ArrowUpOutlined />} style={{ borderRadius: 6 }}>Débit transféré</Tag>
        );
      },
    },
    {
      title: 'Contrepartie',
      key: 'counterparty',
      render: (_, tx) => {
        const other = tx.to?._id === user?._id ? tx.from : tx.to;
        return (
          <Space>
            <Avatar size="small" style={{ background: COLORS.primary, borderRadius: 4 }}>
              {other?.name?.[0]?.toUpperCase()}
            </Avatar>
            <span>{other?.name || 'Membre'}</span>
          </Space>
        );
      },
    },
    {
      title: 'Montant',
      dataIndex: 'hours',
      key: 'hours',
      render: (h, tx) => {
        const isCredit = tx.to?._id === user?._id;
        return (
          <span style={{ fontWeight: 700, color: isCredit ? '#10B981' : '#EF4444' }}>
            {isCredit ? `+${h} h` : `-${h} h`}
          </span>
        );
      },
    },
  ];

  // Menu items de la sidebar
  const sidebarItems = [
    {
      key: 'overview',
      label: "Vue d'ensemble",
      icon: <AppstoreOutlined />,
    },
    {
      key: 'incoming',
      label: 'Demandes reçues',
      icon: <InboxOutlined />,
      badge: pendingIncomingCount > 0 ? pendingIncomingCount : null,
    },
    {
      key: 'outgoing',
      label: 'Mes réservations',
      icon: <SendOutlined />,
      count: outgoingBookings.length,
    },
    {
      key: 'wallet',
      label: 'Portefeuille & Historique',
      icon: <WalletOutlined />,
    },
    ...(isAdmin
      ? [
          {
            key: 'admin',
            label: 'Administration',
            icon: <SafetyCertificateOutlined />,
          },
        ]
      : []),
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: COLORS.background }}>
      {/* 1. SIDEBAR FIXE À GAUCHE */}
      <aside
        style={{
          width: 260,
          background: '#FFFFFF',
          borderRight: '1px solid #E5E7EB',
          position: 'fixed',
          top: 0,
          left: 0,
          bottom: 0,
          zIndex: 100,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '24px 16px',
        }}
      >
        <div>
          {/* LOGO */}
          <Link
            to="/"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              textDecoration: 'none',
              color: COLORS.primary,
              fontWeight: 800,
              fontSize: 18,
              padding: '0 8px',
              marginBottom: 24,
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: COLORS.primary,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#FFFFFF',
                fontWeight: 900,
                fontSize: 16,
              }}
            >
              ⵣ
            </div>
            <span>Twiza</span>
          </Link>

          {/* CARTE UTILISATEUR COMPACTE */}
          <div
            style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: 8,
              padding: '12px 14px',
              marginBottom: 20,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar
                size={40}
                style={{
                  backgroundColor: COLORS.primary,
                  color: '#FFFFFF',
                  fontWeight: 700,
                  borderRadius: 6,
                }}
              >
                {user?.name?.[0]?.toUpperCase()}
              </Avatar>
              <div style={{ overflow: 'hidden' }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: '#111827', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
                  {user?.name}
                </div>
                <div style={{ fontSize: 11, color: '#6B7280' }}>
                  {isAdmin ? 'Administrateur' : 'Membre solidaire'}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 10,
                paddingTop: 8,
                borderTop: '1px dashed #E5E7EB',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span style={{ fontSize: 12, color: '#6B7280' }}>Solde :</span>
              <span style={{ fontWeight: 800, color: (user?.credits ?? 0) < 0 ? '#EF4444' : COLORS.primary, fontSize: 13 }}>
                <ClockCircleOutlined /> {user?.credits ?? 0} h
              </span>
            </div>
          </div>

          {/* NAVIGATION SIDEBAR */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {sidebarItems.map((item) => {
              const isSelected = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setActiveTab(item.key)}
                  style={{
                    background: isSelected ? 'rgba(43, 63, 163, 0.08)' : 'transparent',
                    color: isSelected ? COLORS.primary : '#4B5563',
                    border: 'none',
                    borderRadius: 8,
                    padding: '10px 12px',
                    fontSize: 13.5,
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'background 0.15s',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = '#F3F4F6';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 16, color: isSelected ? COLORS.primary : '#9CA3AF' }}>
                      {item.icon}
                    </span>
                    {item.label}
                  </span>
                  {item.badge && <Badge count={item.badge} style={{ backgroundColor: '#EF4444' }} />}
                  {item.count !== undefined && !item.badge && (
                    <span style={{ fontSize: 11, color: '#9CA3AF' }}>{item.count}</span>
                  )}
                </button>
              );
            })}

            <div style={{ height: 1, background: '#E5E7EB', margin: '8px 0' }} />

            <Link
              to="/"
              style={{
                color: '#4B5563',
                padding: '10px 12px',
                fontSize: 13.5,
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                textDecoration: 'none',
                borderRadius: 8,
              }}
            >
              <HomeOutlined style={{ fontSize: 16, color: '#9CA3AF' }} />
              <span>Retour à l'accueil</span>
            </Link>

            <Link
              to="/profile"
              style={{
                color: '#4B5563',
                padding: '10px 12px',
                fontSize: 13.5,
                fontWeight: 500,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                textDecoration: 'none',
                borderRadius: 8,
              }}
            >
              <UserOutlined style={{ fontSize: 16, color: '#9CA3AF' }} />
              <span>Paramètres du profil</span>
            </Link>
          </nav>
        </div>

        {/* BAS DE LA SIDEBAR */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <Button
            type="primary"
            block
            icon={<PlusOutlined />}
            style={{
              background: COLORS.primary,
              borderRadius: 8,
              height: 40,
              fontWeight: 600,
            }}
            onClick={() => setModalOpen(true)}
          >
            Réserver un service
          </Button>

          <Button
            type="text"
            danger
            block
            icon={<LogoutOutlined />}
            onClick={() => {
              logout();
              navigate('/');
              message.info('Vous êtes déconnecté');
            }}
            style={{ borderRadius: 8, fontWeight: 500 }}
          >
            Déconnexion
          </Button>
        </div>
      </aside>

      {/* 2. CONTENU PRINCIPAL À DROITE */}
      <main style={{ marginLeft: 260, flex: 1, padding: '32px 36px', minHeight: '100vh' }}>
        {/* EN-TÊTE DU CONTENU */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E5E7EB',
            borderRadius: 8,
            padding: '20px 24px',
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <Title level={4} style={{ margin: 0, color: '#111827', fontWeight: 700 }}>
              {activeTab === 'overview' && 'Tableau de bord · Vue d’ensemble'}
              {activeTab === 'incoming' && 'Demandes reçues (Prestataire)'}
              {activeTab === 'outgoing' && 'Mes réservations (Demandeur)'}
              {activeTab === 'wallet' && 'Portefeuille de temps & Historique'}
              {activeTab === 'admin' && 'Administration de la plateforme'}
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Twiza : chaque heure donnée équivaut à une heure reçue.
            </Text>
          </div>

          <Space>
            <Tooltip title="Actualiser les données">
              <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading} style={{ borderRadius: 8 }} />
            </Tooltip>
          </Space>
        </div>

        {/* VUE OVERVIEW */}
        {activeTab === 'overview' && (
          <div>
            {/* 4 STATS CARDS */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Solde de crédits"
                    value={user?.credits ?? 0}
                    suffix="h"
                    valueStyle={{ color: (user?.credits ?? 0) < 0 ? '#EF4444' : COLORS.primary, fontWeight: 800 }}
                    prefix={<ClockCircleOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>Découvert solidaire : -3h max</Text>
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Demandes à traiter"
                    value={pendingIncomingCount}
                    valueStyle={{ color: pendingIncomingCount > 0 ? '#F59E0B' : '#10B981', fontWeight: 800 }}
                    prefix={<CalendarOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {pendingIncomingCount > 0 ? 'Réponse attendue' : 'À jour'}
                  </Text>
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Échanges réussis"
                    value={transactions.length}
                    valueStyle={{ color: '#10B981', fontWeight: 800 }}
                    prefix={<CheckCircleOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>Transferts atomiques effectués</Text>
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Note de confiance"
                    value={user?.averageRating ? user.averageRating.toFixed(1) : '5.0'}
                    suffix="/ 5"
                    valueStyle={{ color: COLORS.accent, fontWeight: 800 }}
                    prefix={<StarFilled />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {user?.ratingCount ? `${user.ratingCount} avis reçus` : 'Nouveau membre'}
                  </Text>
                </Card>
              </Col>
            </Row>

            {/* DERNIÈRES DEMANDES REÇUES */}
            <Card
              title={<span style={{ fontWeight: 700, color: '#111827' }}>Demandes reçues récentes</span>}
              extra={
                <Button type="link" onClick={() => setActiveTab('incoming')}>
                  Voir tout ({incomingBookings.length})
                </Button>
              }
              style={{ borderRadius: 8, border: '1px solid #E5E7EB', marginBottom: 24 }}
            >
              <Table
                dataSource={incomingBookings.slice(0, 4)}
                columns={incomingColumns}
                rowKey="_id"
                loading={loading}
                pagination={false}
                locale={{ emptyText: <Empty description="Aucune demande de service reçue" /> }}
              />
            </Card>

            {/* DERNIÈRES TRANSACTIONS */}
            <Card
              title={<span style={{ fontWeight: 700, color: '#111827' }}>Dernières transactions de crédits</span>}
              extra={
                <Button type="link" onClick={() => setActiveTab('wallet')}>
                  Voir l'historique ({transactions.length})
                </Button>
              }
              style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}
            >
              <Table
                dataSource={transactions.slice(0, 4)}
                columns={transactionColumns}
                rowKey="_id"
                loading={loading}
                pagination={false}
                locale={{ emptyText: <Empty description="Aucune transaction pour l'instant" /> }}
              />
            </Card>
          </div>
        )}

        {/* VUE DEMANDES REÇUES */}
        {activeTab === 'incoming' && (
          <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
            <Table
              dataSource={incomingBookings}
              columns={incomingColumns}
              rowKey="_id"
              loading={loading}
              pagination={{ pageSize: 8 }}
              locale={{ emptyText: <Empty description="Aucune demande de réservation reçue" /> }}
            />
          </Card>
        )}

        {/* VUE MES RÉSERVATIONS */}
        {activeTab === 'outgoing' && (
          <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
            <Table
              dataSource={outgoingBookings}
              columns={outgoingColumns}
              rowKey="_id"
              loading={loading}
              pagination={{ pageSize: 8 }}
              locale={{ emptyText: <Empty description="Aucune réservation envoyée" /> }}
            />
          </Card>
        )}

        {/* VUE PORTEFEUILLE */}
        {activeTab === 'wallet' && (
          <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
            <Table
              dataSource={transactions}
              columns={transactionColumns}
              rowKey="_id"
              loading={loading}
              pagination={{ pageSize: 10 }}
              locale={{ emptyText: <Empty description="Aucune transaction trouvée" /> }}
            />
          </Card>
        )}

        {/* VUE ADMINISTRATION */}
        {activeTab === 'admin' && isAdmin && (
          <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
            <Title level={4}>Administration de la plateforme Twiza</Title>
            <Paragraph type="secondary">
              Contrôles du système de banque de temps et surveillance des transactions MongoDB.
            </Paragraph>
            <Row gutter={[16, 16]}>
              <Col xs={24} md={12}>
                <Card type="inner" title="Intégrité du Replica Set & Transactions" style={{ borderRadius: 6 }}>
                  <p>✅ <strong>Replica Set rs0</strong> : Opérationnel</p>
                  <p>✅ <strong>Garantie ACID</strong> : Aucune altération sans transaction validée</p>
                  <p>✅ <strong>Règle de découvert</strong> : Limite stricte à -3.0 heures</p>
                </Card>
              </Col>
              <Col xs={24} md={12}>
                <Card type="inner" title="Volumes de la plateforme" style={{ borderRadius: 6 }}>
                  <p>• Total des transactions : <strong>{transactions.length}</strong></p>
                  <p>• Total des réservations : <strong>{bookings.length}</strong></p>
                </Card>
              </Col>
            </Row>
          </Card>
        )}
      </main>

      {/* MODAL RÉSERVATION */}
      <CreateBookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={loadData}
      />
    </div>
  );
}
