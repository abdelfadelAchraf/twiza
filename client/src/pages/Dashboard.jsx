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
  Input,
  Select,
  Modal,
  InputNumber,
  Rate,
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
  BookOutlined,
  EnvironmentOutlined,
  RightOutlined,
  EditOutlined,
  DeleteOutlined,
  SearchOutlined,
  TeamOutlined,
  DollarCircleOutlined,
  CrownOutlined,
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
import {
  getAdminStatsRequest,
  getAdminUsersRequest,
  updateUserSuspensionRequest,
  updateUserRoleRequest,
  updateUserCreditsRequest,
  deleteUserRequest,
  deleteAdminSkillRequest,
} from '../services/adminService';
import { getSkillsRequest } from '../services/skillService';
import { createReviewRequest } from '../services/reviewService';
import CreateBookingModal from '../components/CreateBookingModal';
import NotificationDropdown from '../components/NotificationDropdown';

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
  const isAdmin = user?.role === 'admin';
  const [activeTab, setActiveTab] = useState('overview');

  // Bookings - chargement paresseux (lazy)
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsLoaded, setBookingsLoaded] = useState(false);

  // Transactions - chargement paresseux (lazy)
  const [transactions, setTransactions] = useState([]);
  const [transactionsLoading, setTransactionsLoading] = useState(false);
  const [transactionsLoaded, setTransactionsLoaded] = useState(false);

  // Administration - état et filtres
  const [adminStats, setAdminStats] = useState(null);
  const [adminStatsLoading, setAdminStatsLoading] = useState(false);
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminUsersLoading, setAdminUsersLoading] = useState(false);
  const [adminSearch, setAdminSearch] = useState('');
  const [adminRoleFilter, setAdminRoleFilter] = useState('all');
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');
  const [adminActionLoadingId, setAdminActionLoadingId] = useState(null);

  // Modal d'ajustement des crédits
  const [creditModalOpen, setCreditModalOpen] = useState(false);
  const [selectedUserForCredit, setSelectedUserForCredit] = useState(null);
  const [newCreditValue, setNewCreditValue] = useState(0);
  const [creditSaving, setCreditSaving] = useState(false);

  // Modal d'avis
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  // Modération des annonces par l'admin
  const [adminSkills, setAdminSkills] = useState([]);
  const [adminSkillsLoading, setAdminSkillsLoading] = useState(false);

  const [refreshing, setRefreshing] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Charger uniquement le profil utilisateur au montage
  const loadUser = useCallback(async () => {
    try {
      const freshUser = await getMeRequest();
      if (freshUser) setUser(freshUser);
    } catch {
      // ignore
    }
  }, [setUser]);

  // Charger les réservations à la demande
  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    try {
      const data = await getMyBookingsRequest();
      setBookings(data || []);
      setBookingsLoaded(true);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors du chargement des réservations');
    } finally {
      setBookingsLoading(false);
    }
  }, []);

  // Charger les transactions à la demande
  const loadTransactions = useCallback(async () => {
    setTransactionsLoading(true);
    try {
      const data = await getMyTransactionsRequest();
      setTransactions(data || []);
      setTransactionsLoaded(true);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors du chargement des transactions');
    } finally {
      setTransactionsLoading(false);
    }
  }, []);

  // Charger les données de l'espace administration (stats + liste filtrée des utilisateurs)
  const loadAdminData = useCallback(async (overrides = {}) => {
    setAdminUsersLoading(true);
    setAdminStatsLoading(true);
    try {
      const queryParams = {
        q: overrides.q !== undefined ? overrides.q : adminSearch,
        role: (overrides.role || adminRoleFilter) !== 'all' ? (overrides.role || adminRoleFilter) : undefined,
        status: (overrides.status || adminStatusFilter) !== 'all' ? (overrides.status || adminStatusFilter) : undefined,
      };

      const [statsData, usersData, skillsData] = await Promise.all([
        getAdminStatsRequest().catch(() => null),
        getAdminUsersRequest(queryParams).catch(() => []),
        getSkillsRequest({ limit: 50 }).catch(() => null),
      ]);

      if (statsData) setAdminStats(statsData);
      setAdminUsers(usersData || []);
      if (skillsData && skillsData.data) setAdminSkills(skillsData.data);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors du chargement des données administrateur');
    } finally {
      setAdminUsersLoading(false);
      setAdminStatsLoading(false);
    }
  }, [adminSearch, adminRoleFilter, adminStatusFilter]);

  // Synchronisation initiale du profil uniquement (sans requêtes réservations/transactions)
  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // LAZY LOADING : déclencher les requêtes selon la section active et les droits
  useEffect(() => {
    if (activeTab === 'incoming' || activeTab === 'outgoing') {
      if (!bookingsLoaded) {
        loadBookings();
      }
    } else if (activeTab === 'wallet') {
      if (!transactionsLoaded) {
        loadTransactions();
      }
    } else if (activeTab === 'admin' || (isAdmin && activeTab === 'overview')) {
      loadAdminData();
    }
  }, [activeTab, isAdmin, bookingsLoaded, transactionsLoaded, loadBookings, loadTransactions, loadAdminData]);

  // Rafraîchissement ciblé selon la vue active
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await loadUser();
      if (activeTab === 'incoming' || activeTab === 'outgoing') {
        await loadBookings();
      } else if (activeTab === 'wallet') {
        await loadTransactions();
      } else if (activeTab === 'admin') {
        await loadAdminData();
      } else {
        // En vue d'ensemble, rafraîchir aussi les utilisateurs si admin
        const tasks = [];
        if (isAdmin) tasks.push(loadAdminData());
        if (bookingsLoaded) tasks.push(loadBookings());
        if (transactionsLoaded) tasks.push(loadTransactions());
        if (tasks.length > 0) await Promise.all(tasks);
      }
      message.success('Données actualisées');
    } catch {
      message.error('Erreur lors de l’actualisation');
    } finally {
      setRefreshing(false);
    }
  };

  // Actions administratives sur les utilisateurs
  const handleToggleSuspend = async (targetUser) => {
    setAdminActionLoadingId(targetUser._id);
    try {
      const res = await updateUserSuspensionRequest(targetUser._id, !targetUser.isSuspended);
      message.success(res.message || 'Statut mis à jour');
      setAdminUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, isSuspended: !targetUser.isSuspended } : u))
      );
      getAdminStatsRequest().then((st) => st && setAdminStats(st)).catch(() => {});
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de la modification du statut');
    } finally {
      setAdminActionLoadingId(null);
    }
  };

  const handleToggleRole = async (targetUser) => {
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    setAdminActionLoadingId(targetUser._id);
    try {
      const res = await updateUserRoleRequest(targetUser._id, nextRole);
      message.success(res.message || 'Rôle mis à jour');
      setAdminUsers((prev) =>
        prev.map((u) => (u._id === targetUser._id ? { ...u, role: nextRole } : u))
      );
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors du changement de rôle');
    } finally {
      setAdminActionLoadingId(null);
    }
  };

  const handleOpenCreditModal = (targetUser) => {
    setSelectedUserForCredit(targetUser);
    setNewCreditValue(targetUser.credits ?? 0);
    setCreditModalOpen(true);
  };

  const handleSaveCredits = async () => {
    if (!selectedUserForCredit) return;
    setCreditSaving(true);
    try {
      const res = await updateUserCreditsRequest(selectedUserForCredit._id, newCreditValue);
      message.success(res.message || 'Crédits ajustés avec succès');
      setAdminUsers((prev) =>
        prev.map((u) => (u._id === selectedUserForCredit._id ? { ...u, credits: newCreditValue } : u))
      );
      setCreditModalOpen(false);
      setSelectedUserForCredit(null);
      getAdminStatsRequest().then((st) => st && setAdminStats(st)).catch(() => {});
    } catch (err) {
      message.error(err.response?.data?.message || "Erreur lors de l'ajustement des crédits");
    } finally {
      setCreditSaving(false);
    }
  };

  const handleDeleteUser = async (targetUser) => {
    setAdminActionLoadingId(targetUser._id);
    try {
      const res = await deleteUserRequest(targetUser._id);
      message.success(res.message || 'Utilisateur supprimé');
      setAdminUsers((prev) => prev.filter((u) => u._id !== targetUser._id));
      getAdminStatsRequest().then((st) => st && setAdminStats(st)).catch(() => {});
    } catch (err) {
      message.error(err.response?.data?.message || "Erreur lors de la suppression de l'utilisateur");
    } finally {
      setAdminActionLoadingId(null);
    }
  };

  const handleAdminDeleteSkill = async (skillId) => {
    try {
      await deleteAdminSkillRequest(skillId);
      message.success('Annonce modérée et supprimée du catalogue');
      setAdminSkills((prev) => prev.filter((s) => s._id !== skillId));
      getAdminStatsRequest().then((st) => st && setAdminStats(st)).catch(() => {});
    } catch (err) {
      message.error(err.response?.data?.message || "Erreur lors de la modération de l'annonce");
    }
  };

  const handleOpenReviewModal = (booking) => {
    setSelectedBookingForReview(booking);
    setReviewRating(5);
    setReviewComment('');
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedBookingForReview) return;
    if (!reviewRating || reviewRating < 1) {
      message.error('Veuillez sélectionner une note de 1 à 5 étoiles');
      return;
    }
    setReviewSubmitting(true);
    try {
      await createReviewRequest({
        bookingId: selectedBookingForReview._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      message.success('Votre avis a été publié avec succès !');
      setReviewModalOpen(false);
      setSelectedBookingForReview(null);
      await loadUser();
    } catch (err) {
      message.error(err.response?.data?.message || "Erreur lors de l'enregistrement de l'avis");
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleAction = async (id, actionFn, successMsg) => {
    setActionLoadingId(id);
    try {
      await actionFn(id);
      message.success(successMsg);
      await Promise.all([
        loadBookings(),
        loadUser(),
        transactionsLoaded ? loadTransactions() : Promise.resolve(),
      ]);
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de l’opération');
    } finally {
      setActionLoadingId(null);
    }
  };

  const incomingBookings = bookings.filter((b) => b.provider?._id === user?._id);
  const outgoingBookings = bookings.filter((b) => b.requester?._id === user?._id);
  const pendingIncomingCount = incomingBookings.filter((b) => b.status === 'pending').length;

  // Totaux heures gagnées et dépensées
  let totalEarned = 0;
  let totalSpent = 0;
  transactions.forEach((tx) => {
    if (tx.to?._id === user?._id) totalEarned += tx.hours || 0;
    else totalSpent += tx.hours || 0;
  });
  totalEarned = Number(totalEarned.toFixed(1));
  totalSpent = Number(totalSpent.toFixed(1));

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

        if (record.status === 'completed') {
          return (
            <Button
              size="small"
              icon={<StarFilled style={{ color: '#F59E0B' }} />}
              onClick={() => handleOpenReviewModal(record)}
              style={{ borderRadius: 6, fontWeight: 500 }}
            >
              Laisser un avis
            </Button>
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

        if (record.status === 'completed') {
          return (
            <Button
              size="small"
              icon={<StarFilled style={{ color: '#F59E0B' }} />}
              onClick={() => handleOpenReviewModal(record)}
              style={{ borderRadius: 6, fontWeight: 500 }}
            >
              Laisser un avis
            </Button>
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
      render: (d) => (
        <div>
          <div style={{ fontWeight: 500, color: '#111827' }}>{dayjs(d).format('DD/MM/YYYY')}</div>
          <Text type="secondary" style={{ fontSize: 11 }}>{dayjs(d).format('HH:mm')}</Text>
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
            <Avatar style={{ backgroundColor: COLORS.primary, borderRadius: 4 }}>
              {otherPerson?.name?.[0]?.toUpperCase() || <UserOutlined />}
            </Avatar>
            <div>
              <div style={{ fontWeight: 600, color: '#111827' }}>{otherPerson?.name || 'Membre'}</div>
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
          <Tag color="success" icon={<ArrowDownOutlined />} style={{ borderRadius: 6, fontWeight: 600 }}>
            Gagné
          </Tag>
        ) : (
          <Tag color="error" icon={<ArrowUpOutlined />} style={{ borderRadius: 6, fontWeight: 600 }}>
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
          <span style={{ fontWeight: 800, fontSize: 15, color: isEarned ? '#10B981' : '#EF4444' }}>
            {isEarned ? `+${h} h` : `-${h} h`}
          </span>
        );
      },
    },
  ];

  // Colonnes de gestion des utilisateurs pour l'administrateur
  const adminUserColumns = [
    {
      title: 'Membre',
      key: 'user',
      render: (_, record) => {
        const isSelf = record._id === user?._id;
        const isAdminRole = record.role === 'admin';
        return (
          <Space>
            <Avatar
              style={{
                backgroundColor: isAdminRole ? '#7C3AED' : COLORS.primary,
                borderRadius: 6,
                fontWeight: 700,
              }}
            >
              {record.name?.[0]?.toUpperCase() || <UserOutlined />}
            </Avatar>
            <div>
              <div style={{ fontWeight: 600, color: '#111827', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span>{record.name}</span>
                {isSelf && (
                  <Tag color="cyan" style={{ fontSize: 10, lineHeight: '18px', padding: '0 6px', borderRadius: 4 }}>
                    Vous
                  </Tag>
                )}
              </div>
              <Text type="secondary" style={{ fontSize: 12 }}>{record.email}</Text>
            </div>
          </Space>
        );
      },
    },
    {
      title: 'Ville',
      dataIndex: 'city',
      key: 'city',
      render: (city) => city || <Text type="secondary" italic>Non renseignée</Text>,
    },
    {
      title: 'Rôle',
      dataIndex: 'role',
      key: 'role',
      render: (r) => {
        const isAdminRole = r === 'admin';
        return (
          <Tag
            color={isAdminRole ? 'purple' : 'blue'}
            style={{ borderRadius: 6, fontWeight: 600 }}
          >
            {isAdminRole ? '👑 Admin' : 'Membre'}
          </Tag>
        );
      },
    },
    {
      title: 'Solde de temps',
      dataIndex: 'credits',
      key: 'credits',
      align: 'right',
      render: (cr, record) => {
        const isNegative = (cr ?? 0) < 0;
        return (
          <Space>
            <span
              style={{
                fontWeight: 800,
                fontSize: 14,
                color: isNegative ? '#EF4444' : COLORS.accent,
              }}
            >
              {cr ?? 0} h
            </span>
            <Tooltip title="Ajuster les crédits">
              <Button
                type="text"
                size="small"
                icon={<EditOutlined style={{ fontSize: 12, color: '#6B7280' }} />}
                onClick={() => handleOpenCreditModal(record)}
              />
            </Tooltip>
          </Space>
        );
      },
    },
    {
      title: 'Statut',
      dataIndex: 'isSuspended',
      key: 'isSuspended',
      render: (suspended) =>
        suspended ? (
          <Tag color="error" style={{ borderRadius: 6, fontWeight: 600 }}>Suspendu</Tag>
        ) : (
          <Tag color="success" style={{ borderRadius: 6, fontWeight: 600 }}>Actif</Tag>
        ),
    },
    {
      title: 'Inscrit le',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => dayjs(d).format('DD/MM/YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right',
      render: (_, record) => {
        const isSelf = record._id === user?._id;
        const isBusy = adminActionLoadingId === record._id;

        if (isSelf) {
          return <Text type="secondary" italic style={{ fontSize: 12 }}>Compte courant</Text>;
        }

        return (
          <Space size="small">
            <Popconfirm
              title={record.isSuspended ? 'Réactiver cet utilisateur ?' : 'Suspendre cet utilisateur ?'}
              description={
                record.isSuspended
                  ? "L'utilisateur pourra de nouveau se connecter."
                  : "L'utilisateur ne pourra plus se connecter à Twiza."
              }
              onConfirm={() => handleToggleSuspend(record)}
              okText="Oui"
              cancelText="Non"
            >
              <Button
                size="small"
                danger={!record.isSuspended}
                loading={isBusy}
                style={{ borderRadius: 6 }}
              >
                {record.isSuspended ? 'Réactiver' : 'Suspendre'}
              </Button>
            </Popconfirm>

            <Popconfirm
              title={
                record.role === 'admin'
                  ? 'Rétrograder cet administrateur en membre ?'
                  : 'Promouvoir cet utilisateur comme administrateur ?'
              }
              onConfirm={() => handleToggleRole(record)}
              okText="Oui"
              cancelText="Non"
            >
              <Button size="small" loading={isBusy} style={{ borderRadius: 6 }}>
                {record.role === 'admin' ? 'Rétrograder' : 'Promouvoir'}
              </Button>
            </Popconfirm>

            <Popconfirm
              title={`Supprimer définitivement ${record.name} ?`}
              description="Cette action est irréversible et annulera ses réservations en cours."
              onConfirm={() => handleDeleteUser(record)}
              okText="Supprimer"
              okButtonProps={{ danger: true }}
              cancelText="Annuler"
            >
              <Button
                type="text"
                danger
                size="small"
                icon={<DeleteOutlined />}
                loading={isBusy}
                style={{ borderRadius: 6 }}
              />
            </Popconfirm>
          </Space>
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
      badge: bookingsLoaded && pendingIncomingCount > 0 ? pendingIncomingCount : null,
    },
    {
      key: 'outgoing',
      label: 'Mes réservations',
      icon: <SendOutlined />,
      count: bookingsLoaded ? outgoingBookings.length : undefined,
    },
    {
      key: 'wallet',
      label: 'Portefeuille & Historique',
      icon: <WalletOutlined />,
      count: transactionsLoaded ? transactions.length : undefined,
    },
    ...(isAdmin
      ? [
          {
            key: 'admin',
            label: 'Gestion des utilisateurs',
            icon: <TeamOutlined />,
            count: adminUsers.length > 0 ? adminUsers.length : undefined,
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
              {activeTab === 'admin' && 'Gestion des utilisateurs & Administration'}
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Twiza : chaque heure donnée équivaut à une heure reçue.
            </Text>
          </div>

          <Space size="middle">
            <NotificationDropdown />
            <Tooltip title="Actualiser les données">
              <Button icon={<ReloadOutlined />} onClick={handleRefresh} loading={refreshing} style={{ borderRadius: 8 }} />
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
                    title="Compétences offertes"
                    value={user?.skills?.length ?? 0}
                    valueStyle={{ color: COLORS.primary, fontWeight: 800 }}
                    prefix={<BookOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {user?.skills?.length > 0 ? 'Compétences partagées' : 'Profil membre'}
                  </Text>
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

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Ville de résidence"
                    value={user?.city || 'Maroc'}
                    valueStyle={{ color: '#10B981', fontWeight: 800, fontSize: 18 }}
                    prefix={<EnvironmentOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>Communauté solidaire</Text>
                </Card>
              </Col>
            </Row>

            {/* SECTIONS D'ACCÈS RAPIDE AUX MODULES */}
            <Title level={5} style={{ marginBottom: 16, color: '#111827', fontWeight: 700 }}>
              Gestion de vos échanges de temps
            </Title>

            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col xs={24} sm={12} md={isAdmin ? 6 : 8}>
                <Card
                  hoverable
                  style={{ borderRadius: 8, border: '1px solid #E5E7EB', height: '100%' }}
                  bodyStyle={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(43, 63, 163, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: COLORS.primary }}>
                          <InboxOutlined style={{ fontSize: 18 }} />
                        </div>
                        <Text strong style={{ fontSize: 15, color: '#111827' }}>Demandes reçues</Text>
                      </div>
                      {bookingsLoaded && pendingIncomingCount > 0 && (
                        <Badge count={pendingIncomingCount} style={{ backgroundColor: '#EF4444' }} />
                      )}
                    </div>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 16 }}>
                      Répondez aux demandes des membres qui souhaitent bénéficier de vos compétences.
                    </Paragraph>
                  </div>
                  <Button
                    type="primary"
                    ghost
                    block
                    icon={<RightOutlined />}
                    style={{ borderRadius: 6, fontWeight: 600 }}
                    onClick={() => setActiveTab('incoming')}
                  >
                    {bookingsLoaded ? `Voir les demandes (${incomingBookings.length})` : 'Consulter mes demandes'}
                  </Button>
                </Card>
              </Col>

              <Col xs={24} sm={12} md={isAdmin ? 6 : 8}>
                <Card
                  hoverable
                  style={{ borderRadius: 8, border: '1px solid #E5E7EB', height: '100%' }}
                  bodyStyle={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(230, 168, 23, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: COLORS.accent }}>
                          <SendOutlined style={{ fontSize: 18 }} />
                        </div>
                        <Text strong style={{ fontSize: 15, color: '#111827' }}>Mes réservations</Text>
                      </div>
                      {bookingsLoaded && (
                        <Tag color="gold" style={{ borderRadius: 6 }}>{outgoingBookings.length} envoyée{outgoingBookings.length > 1 ? 's' : ''}</Tag>
                      )}
                    </div>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 16 }}>
                      Suivez le statut de vos réservations envoyées et validez les services reçus.
                    </Paragraph>
                  </div>
                  <Button
                    type="primary"
                    ghost
                    block
                    icon={<RightOutlined />}
                    style={{ borderRadius: 6, fontWeight: 600 }}
                    onClick={() => setActiveTab('outgoing')}
                  >
                    {bookingsLoaded ? `Gérer mes réservations (${outgoingBookings.length})` : 'Gérer mes réservations'}
                  </Button>
                </Card>
              </Col>

              <Col xs={24} sm={12} md={isAdmin ? 6 : 8}>
                <Card
                  hoverable
                  style={{ borderRadius: 8, border: '1px solid #E5E7EB', height: '100%' }}
                  bodyStyle={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(16, 185, 129, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981' }}>
                          <WalletOutlined style={{ fontSize: 18 }} />
                        </div>
                        <Text strong style={{ fontSize: 15, color: '#111827' }}>Portefeuille</Text>
                      </div>
                      {transactionsLoaded && (
                        <Tag color="green" style={{ borderRadius: 6 }}>{transactions.length} mouvement{transactions.length > 1 ? 's' : ''}</Tag>
                      )}
                    </div>
                    <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 16 }}>
                      Visualisez votre solde en temps réel et l'historique complet de vos heures.
                    </Paragraph>
                  </div>
                  <Button
                    type="primary"
                    ghost
                    block
                    icon={<RightOutlined />}
                    style={{ borderRadius: 6, fontWeight: 600 }}
                    onClick={() => setActiveTab('wallet')}
                  >
                    {transactionsLoaded ? `Ouvrir le portefeuille (${transactions.length})` : 'Ouvrir le portefeuille'}
                  </Button>
                </Card>
              </Col>

              {isAdmin && (
                <Col xs={24} sm={12} md={6}>
                  <Card
                    hoverable
                    style={{ borderRadius: 8, border: '1px solid #E5E7EB', height: '100%' }}
                    bodyStyle={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ width: 36, height: 36, borderRadius: 8, background: 'rgba(124, 58, 237, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7C3AED' }}>
                            <TeamOutlined style={{ fontSize: 18 }} />
                          </div>
                          <Text strong style={{ fontSize: 15, color: '#111827' }}>Utilisateurs</Text>
                        </div>
                        <Tag color="purple" style={{ borderRadius: 6 }}>{adminUsers.length} membres</Tag>
                      </div>
                      <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 16 }}>
                        Modérez les membres, gérez les soldes d'heures et attribuez les rôles.
                      </Paragraph>
                    </div>
                    <Button
                      type="primary"
                      ghost
                      block
                      icon={<RightOutlined />}
                      style={{ borderRadius: 6, fontWeight: 600, color: '#7C3AED', borderColor: '#7C3AED' }}
                      onClick={() => setActiveTab('admin')}
                    >
                      Espace administration ({adminUsers.length})
                    </Button>
                  </Card>
                </Col>
              )}
            </Row>

            {/* SECTION UTILISATEURS POUR L'ADMINISTRATEUR DANS LA VUE D'ENSEMBLE */}
            {isAdmin && (
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <TeamOutlined style={{ color: '#7C3AED', fontSize: 18 }} />
                    <span style={{ fontWeight: 700, color: '#111827' }}>
                      Gestion et modération des utilisateurs ({adminUsers.length})
                    </span>
                  </div>
                }
                extra={
                  <Space>
                    <Button
                      icon={<ReloadOutlined />}
                      onClick={() => loadAdminData()}
                      loading={adminUsersLoading || adminStatsLoading}
                      style={{ borderRadius: 6 }}
                    >
                      Actualiser
                    </Button>
                    <Button
                      type="primary"
                      style={{ background: COLORS.primary, borderRadius: 6 }}
                      onClick={() => setActiveTab('admin')}
                    >
                      Vue administration complète
                    </Button>
                  </Space>
                }
                style={{ borderRadius: 8, border: '1px solid #E5E7EB', marginBottom: 24 }}
              >
                {/* BARRE DE RECHERCHE ET FILTRES RAPIDES */}
                <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                  <Col xs={24} sm={12} md={12}>
                    <Input
                      placeholder="Rechercher par nom, email ou ville..."
                      prefix={<SearchOutlined style={{ color: '#9CA3AF' }} />}
                      allowClear
                      value={adminSearch}
                      onChange={(e) => {
                        setAdminSearch(e.target.value);
                        loadAdminData({ q: e.target.value });
                      }}
                      style={{ borderRadius: 6 }}
                    />
                  </Col>

                  <Col xs={12} sm={6} md={6}>
                    <Select
                      value={adminRoleFilter}
                      onChange={(val) => {
                        setAdminRoleFilter(val);
                        loadAdminData({ role: val });
                      }}
                      style={{ width: '100%', borderRadius: 6 }}
                      options={[
                        { value: 'all', label: 'Tous les rôles' },
                        { value: 'user', label: 'Membres uniquement' },
                        { value: 'admin', label: 'Administrateurs uniquement' },
                      ]}
                    />
                  </Col>

                  <Col xs={12} sm={6} md={6}>
                    <Select
                      value={adminStatusFilter}
                      onChange={(val) => {
                        setAdminStatusFilter(val);
                        loadAdminData({ status: val });
                      }}
                      style={{ width: '100%', borderRadius: 6 }}
                      options={[
                        { value: 'all', label: 'Tous les statuts' },
                        { value: 'active', label: 'Comptes actifs' },
                        { value: 'suspended', label: 'Comptes suspendus' },
                      ]}
                    />
                  </Col>
                </Row>

                {/* TABLEAU DES UTILISATEURS DANS LA VUE D'ENSEMBLE */}
                <Table
                  dataSource={adminUsers}
                  columns={adminUserColumns}
                  rowKey="_id"
                  loading={adminUsersLoading}
                  pagination={{ pageSize: 5, showTotal: (t) => `${t} utilisateurs enregistrés` }}
                  locale={{ emptyText: <Empty description="Aucun utilisateur correspondant aux critères" /> }}
                />
              </Card>
            )}

            {/* SI LES DEMANDES ONT DÉJÀ ÉTÉ CHARGÉES, APERÇU RAPIDE */}
            {bookingsLoaded && incomingBookings.length > 0 && (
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
                  loading={bookingsLoading}
                  pagination={false}
                  locale={{ emptyText: <Empty description="Aucune demande de service reçue" /> }}
                />
              </Card>
            )}

            {/* SI LES TRANSACTIONS ONT DÉJÀ ÉTÉ CHARGÉES, APERÇU RAPIDE */}
            {transactionsLoaded && transactions.length > 0 && (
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
                  loading={transactionsLoading}
                  pagination={false}
                  locale={{ emptyText: <Empty description="Aucune transaction pour l'instant" /> }}
                />
              </Card>
            )}
          </div>
        )}

        {/* VUE DEMANDES REÇUES */}
        {activeTab === 'incoming' && (
          <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
            <Table
              dataSource={incomingBookings}
              columns={incomingColumns}
              rowKey="_id"
              loading={bookingsLoading}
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
              loading={bookingsLoading}
              pagination={{ pageSize: 8 }}
              locale={{ emptyText: <Empty description="Aucune réservation envoyée" /> }}
            />
          </Card>
        )}

        {/* VUE PORTEFEUILLE */}
        {activeTab === 'wallet' && (
          <div>
            {/* SOLDE EN SAFRAN + TOTAUX */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
              <Col xs={24} md={10}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB', background: '#FFFFFF' }} bodyStyle={{ padding: 20 }}>
                  <Text type="secondary" style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase' }}>
                    Solde disponible
                  </Text>
                  <div style={{ marginTop: 6, marginBottom: 6, display: 'flex', alignItems: 'baseline', gap: 6 }}>
                    <span style={{ fontSize: 44, fontWeight: 900, color: COLORS.accent, lineHeight: 1 }}>
                      {user?.credits ?? 0}
                    </span>
                    <span style={{ fontSize: 20, fontWeight: 800, color: COLORS.accent }}>
                      heures
                    </span>
                  </div>
                  <div style={{ color: '#6B7280', fontSize: 12 }}>
                    Découvert solidaire autorisé : <strong>-3h</strong>
                  </div>
                </Card>
              </Col>

              <Col xs={24} sm={12} md={7}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB', borderTop: '4px solid #10B981', height: '100%' }}>
                  <Statistic
                    title={<span style={{ fontWeight: 600, color: '#374151' }}>Heures reçues (Gagnées)</span>}
                    value={totalEarned}
                    suffix="h"
                    valueStyle={{ color: '#10B981', fontWeight: 800 }}
                    prefix={<ArrowDownOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 12 }}>Total des prestations données</Text>
                </Card>
              </Col>

              <Col xs={24} sm={12} md={7}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB', borderTop: '4px solid #EF4444', height: '100%' }}>
                  <Statistic
                    title={<span style={{ fontWeight: 600, color: '#374151' }}>Heures données (Dépensées)</span>}
                    value={totalSpent}
                    suffix="h"
                    valueStyle={{ color: '#EF4444', fontWeight: 800 }}
                    prefix={<ArrowUpOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 12 }}>Total des services reçus</Text>
                </Card>
              </Col>
            </Row>

            <Card
              title={<span style={{ fontWeight: 700, color: '#111827' }}>Historique des mouvements de crédits ({transactions.length})</span>}
              style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}
            >
              <Table
                dataSource={transactions}
                columns={transactionColumns}
                rowKey="_id"
                loading={transactionsLoading}
                pagination={{ pageSize: 10 }}
                locale={{ emptyText: <Empty description="Aucune transaction trouvée" /> }}
              />
            </Card>
          </div>
        )}

        {/* VUE ADMINISTRATION */}
        {activeTab === 'admin' && isAdmin && (
          <div>
            {/* 4 STATS CARDS GLOBALES DE LA PLATEFORME */}
            <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Membres de la communauté"
                    value={adminStats?.users?.total ?? adminUsers.length}
                    valueStyle={{ color: COLORS.primary, fontWeight: 800 }}
                    prefix={<TeamOutlined />}
                  />
                  <div style={{ marginTop: 4, display: 'flex', gap: 8, fontSize: 11, color: '#6B7280' }}>
                    <span style={{ color: '#10B981', fontWeight: 600 }}>● {adminStats?.users?.active ?? 0} actifs</span>
                    {(adminStats?.users?.suspended ?? 0) > 0 && (
                      <span style={{ color: '#EF4444', fontWeight: 600 }}>● {adminStats?.users?.suspended} suspendus</span>
                    )}
                  </div>
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Réservations de services"
                    value={adminStats?.bookings?.total ?? bookings.length}
                    valueStyle={{ color: '#F59E0B', fontWeight: 800 }}
                    prefix={<CalendarOutlined />}
                  />
                  <div style={{ marginTop: 4, display: 'flex', gap: 8, fontSize: 11, color: '#6B7280' }}>
                    <span style={{ color: '#10B981', fontWeight: 600 }}>● {adminStats?.bookings?.completed ?? 0} terminées</span>
                    <span style={{ color: '#F59E0B', fontWeight: 600 }}>● {adminStats?.bookings?.pending ?? 0} en attente</span>
                  </div>
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Volume de temps échangé"
                    value={adminStats?.transactions?.totalHoursExchanged ?? 0}
                    suffix="h"
                    valueStyle={{ color: '#10B981', fontWeight: 800 }}
                    prefix={<CheckCircleOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {adminStats?.transactions?.total ?? transactions.length} transferts atomiques ACID
                  </Text>
                </Card>
              </Col>

              <Col xs={24} sm={12} lg={6}>
                <Card style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}>
                  <Statistic
                    title="Masse de crédits totale"
                    value={adminStats?.transactions?.totalCreditsInCirculation ?? 0}
                    suffix="h"
                    valueStyle={{ color: COLORS.accent, fontWeight: 800 }}
                    prefix={<DollarCircleOutlined />}
                  />
                  <Text type="secondary" style={{ fontSize: 11 }}>Crédits de temps en circulation</Text>
                </Card>
              </Col>
            </Row>

            {/* GESTION ET MODÉRATION DES UTILISATEURS */}
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <SafetyCertificateOutlined style={{ color: COLORS.primary, fontSize: 18 }} />
                  <span style={{ fontWeight: 700, color: '#111827' }}>
                    Gestion des utilisateurs & modération ({adminUsers.length})
                  </span>
                </div>
              }
              extra={
                <Button
                  icon={<ReloadOutlined />}
                  onClick={() => loadAdminData()}
                  loading={adminUsersLoading || adminStatsLoading}
                  style={{ borderRadius: 6 }}
                >
                  Actualiser la liste
                </Button>
              }
              style={{ borderRadius: 8, border: '1px solid #E5E7EB' }}
            >
              {/* BARRE DE FILTRES ET RECHERCHE */}
              <Row gutter={[12, 12]} style={{ marginBottom: 16 }}>
                <Col xs={24} sm={12} md={10}>
                  <Input
                    placeholder="Rechercher par nom, email ou ville..."
                    prefix={<SearchOutlined style={{ color: '#9CA3AF' }} />}
                    allowClear
                    value={adminSearch}
                    onChange={(e) => {
                      setAdminSearch(e.target.value);
                      loadAdminData({ q: e.target.value });
                    }}
                    style={{ borderRadius: 6 }}
                  />
                </Col>

                <Col xs={12} sm={6} md={7}>
                  <Select
                    value={adminRoleFilter}
                    onChange={(val) => {
                      setAdminRoleFilter(val);
                      loadAdminData({ role: val });
                    }}
                    style={{ width: '100%', borderRadius: 6 }}
                    options={[
                      { value: 'all', label: 'Tous les rôles' },
                      { value: 'user', label: 'Membres uniquement' },
                      { value: 'admin', label: 'Administrateurs uniquement' },
                    ]}
                  />
                </Col>

                <Col xs={12} sm={6} md={7}>
                  <Select
                    value={adminStatusFilter}
                    onChange={(val) => {
                      setAdminStatusFilter(val);
                      loadAdminData({ status: val });
                    }}
                    style={{ width: '100%', borderRadius: 6 }}
                    options={[
                      { value: 'all', label: 'Tous les statuts' },
                      { value: 'active', label: 'Comptes actifs' },
                      { value: 'suspended', label: 'Comptes suspendus' },
                    ]}
                  />
                </Col>
              </Row>

              {/* TABLEAU DES UTILISATEURS */}
              <Table
                dataSource={adminUsers}
                columns={adminUserColumns}
                rowKey="_id"
                loading={adminUsersLoading}
                pagination={{ pageSize: 8, showTotal: (t) => `${t} utilisateurs enregistrés` }}
                locale={{ emptyText: <Empty description="Aucun utilisateur correspondant aux critères" /> }}
              />
            </Card>

            {/* MODÉRATION DES ANNONCES (ADMIN) */}
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <BookOutlined style={{ color: COLORS.accent, fontSize: 18 }} />
                  <span style={{ fontWeight: 700, color: '#111827' }}>
                    Modération des annonces ({adminSkills.length})
                  </span>
                </div>
              }
              style={{ borderRadius: 8, border: '1px solid #E5E7EB', marginTop: 24 }}
            >
              <Table
                dataSource={adminSkills}
                rowKey="_id"
                pagination={{ pageSize: 6 }}
                columns={[
                  {
                    title: 'Titre de l’annonce',
                    dataIndex: 'title',
                    key: 'title',
                    render: (t, r) => (
                      <div>
                        <Link to={`/skills/${r._id}`} style={{ fontWeight: 600, color: COLORS.primary }}>
                          {t}
                        </Link>
                        <div style={{ fontSize: 12, color: '#6B7280' }}>{r.category} • {r.city || 'Maroc'}</div>
                      </div>
                    ),
                  },
                  {
                    title: 'Type',
                    dataIndex: 'type',
                    key: 'type',
                    render: (type) => (
                      <Tag color={type === 'offer' ? 'green' : 'blue'} style={{ borderRadius: 6 }}>
                        {type === 'offer' ? 'Offre' : 'Demande'}
                      </Tag>
                    ),
                  },
                  {
                    title: 'Auteur',
                    dataIndex: 'owner',
                    key: 'owner',
                    render: (o) => o?.name || 'Membre',
                  },
                  {
                    title: 'Statut',
                    dataIndex: 'status',
                    key: 'status',
                    render: (st) => <Tag color={st === 'active' ? 'processing' : 'default'}>{st}</Tag>,
                  },
                  {
                    title: 'Action',
                    key: 'action',
                    render: (_, r) => (
                      <Popconfirm
                        title="Modérer et supprimer cette annonce ?"
                        description="Cette annonce sera définitivement retirée du catalogue."
                        onConfirm={() => handleAdminDeleteSkill(r._id)}
                        okText="Oui, modérer"
                        cancelText="Annuler"
                      >
                        <Button danger size="small" icon={<DeleteOutlined />} style={{ borderRadius: 6 }}>
                          Supprimer
                        </Button>
                      </Popconfirm>
                    ),
                  },
                ]}
              />
            </Card>
          </div>
        )}
      </main>

      {/* MODAL RÉSERVATION */}
      <CreateBookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={() => {
          loadUser();
          if (bookingsLoaded) loadBookings();
        }}
      />

      {/* MODAL AJUSTEMENT DES CRÉDITS UTILISATEUR */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <DollarCircleOutlined style={{ color: COLORS.accent, fontSize: 18 }} />
            <span>Ajuster les crédits de {selectedUserForCredit?.name}</span>
          </div>
        }
        open={creditModalOpen}
        onOk={handleSaveCredits}
        onCancel={() => {
          setCreditModalOpen(false);
          setSelectedUserForCredit(null);
        }}
        confirmLoading={creditSaving}
        okText="Enregistrer le solde"
        cancelText="Annuler"
        okButtonProps={{ style: { background: COLORS.primary, borderRadius: 6 } }}
        cancelButtonProps={{ style: { borderRadius: 6 } }}
      >
        <div style={{ paddingTop: 12, paddingBottom: 12 }}>
          <Paragraph type="secondary" style={{ fontSize: 13, marginBottom: 16 }}>
            Modifiez directement le solde d'heures du compte membre. Conformément aux règles de Twiza, le solde ne peut pas descendre sous <strong>-3.0 heures</strong> (découvert solidaire).
          </Paragraph>

          <div
            style={{
              background: '#F9FAFB',
              border: '1px solid #E5E7EB',
              borderRadius: 6,
              padding: '12px 14px',
              marginBottom: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 13, color: '#4B5563' }}>Solde actuel :</span>
            <span style={{ fontWeight: 800, fontSize: 16, color: (selectedUserForCredit?.credits ?? 0) < 0 ? '#EF4444' : COLORS.accent }}>
              {selectedUserForCredit?.credits ?? 0} heures
            </span>
          </div>

          <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#111827' }}>
            Nouveau solde (en heures) :
          </label>
          <InputNumber
            min={-3}
            step={0.5}
            value={newCreditValue}
            onChange={(val) => setNewCreditValue(val)}
            style={{ width: '100%', borderRadius: 6, height: 40, lineHeight: '38px', fontSize: 15 }}
            addonAfter="heures"
          />

          <div style={{ marginTop: 10, fontSize: 12, color: '#6B7280' }}>
            Différence appliquée :{' '}
            <strong style={{ color: (newCreditValue - (selectedUserForCredit?.credits ?? 0)) >= 0 ? '#10B981' : '#EF4444' }}>
              {(newCreditValue - (selectedUserForCredit?.credits ?? 0)) >= 0 ? '+' : ''}
              {Number((newCreditValue - (selectedUserForCredit?.credits ?? 0)).toFixed(1))} h
            </strong>
          </div>
        </div>
      </Modal>

      {/* MODAL POUR LAISSER UN AVIS */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <StarFilled style={{ color: '#F59E0B', fontSize: 18 }} />
            <span>Laisser un avis sur la prestation</span>
          </div>
        }
        open={reviewModalOpen}
        onOk={handleSubmitReview}
        onCancel={() => {
          setReviewModalOpen(false);
          setSelectedBookingForReview(null);
        }}
        confirmLoading={reviewSubmitting}
        okText="Publier mon avis"
        cancelText="Annuler"
        okButtonProps={{ style: { background: COLORS.primary, borderRadius: 6 } }}
        cancelButtonProps={{ style: { borderRadius: 6 } }}
      >
        <div style={{ paddingTop: 12, paddingBottom: 12 }}>
          {selectedBookingForReview && (
            <div style={{ marginBottom: 16, padding: '12px 14px', background: '#F9FAFB', borderRadius: 8, border: '1px solid #E5E7EB' }}>
              <Text type="secondary" style={{ fontSize: 13 }}>Réservation du : </Text>
              <Text strong style={{ fontSize: 13 }}>
                {dayjs(selectedBookingForReview.date).format('DD MMMM YYYY')} ({selectedBookingForReview.duration}h)
              </Text>
              <div style={{ marginTop: 4 }}>
                <Text type="secondary" style={{ fontSize: 13 }}>Membre évalué : </Text>
                <Text strong style={{ color: COLORS.primary }}>
                  {selectedBookingForReview.requester?._id === user?._id
                    ? selectedBookingForReview.provider?.name
                    : selectedBookingForReview.requester?.name}
                </Text>
              </div>
            </div>
          )}

          <div style={{ marginBottom: 16, textAlign: 'center' }}>
            <div style={{ marginBottom: 8, fontWeight: 600, color: '#374151' }}>Note de confiance :</div>
            <Rate value={reviewRating} onChange={setReviewRating} style={{ fontSize: 28 }} />
          </div>

          <label style={{ display: 'block', fontWeight: 600, fontSize: 13, marginBottom: 6, color: '#111827' }}>
            Votre commentaire ou appréciation :
          </label>
          <Input.TextArea
            rows={4}
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Partagez votre retour d'expérience sur la ponctualité, la pédagogie, la bienveillance..."
            maxLength={500}
            showCount
          />
        </div>
      </Modal>
    </div>
  );
}
