import { useEffect, useState } from 'react';
import { Modal, Form, Input, InputNumber, DatePicker, Alert, message, Typography } from 'antd';
import dayjs from 'dayjs';
import { createBookingRequest, getBookingBalanceRequest } from '../services/bookingService';
import { COLORS } from '../theme';

const { Text } = Typography;

export default function CreateBookingModal({ open, onClose, onSuccess, initialProvider = null, initialSkill = null }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(1);
  const [balance, setBalance] = useState(null);
  const [balanceError, setBalanceError] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    // Réinitialiser le formulaire et relire les crédits à chaque ouverture.
    form.resetFields();
    setDuration(1);
    setBalance(null);
    setBalanceError(false);
    getBookingBalanceRequest()
      .then((data) => { if (!cancelled) setBalance(data); })
      .catch(() => { if (!cancelled) setBalanceError(true); });
    return () => { cancelled = true; };
  }, [open, initialSkill?._id, form]);

  const currentCredits = balance?.credits ?? 0;
  const projectedBalance = Number(((balance?.available ?? 0) - duration).toFixed(1));
  const isOverLimit = projectedBalance < -3;

  const handleSubmit = async (values) => {
    if (!initialSkill || !balance || loading) return;
    if (isOverLimit) {
      message.error('Solde insuffisant : la limite autorisée est de -3 heures');
      return;
    }

    setLoading(true);
    try {
      await createBookingRequest({
        skill: initialSkill._id,
        date: values.date.toISOString(),
        duration: values.duration,
        message: values.message,
      });

      message.success('Demande de réservation envoyée avec succès');
      form.resetFields();
      onSuccess?.();
      onClose();
    } catch (err) {
      message.error(err.response?.data?.message || 'Erreur lors de la réservation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <span style={{ color: COLORS.primary, fontWeight: 700, fontSize: 18 }}>
          🗓️ Demander un service
        </span>
      }
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText="Envoyer la demande"
      cancelText="Annuler"
      confirmLoading={loading}
      okButtonProps={{ disabled: !initialSkill || !balance || isOverLimit }}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          duration: 1,
        }}
        onValuesChange={(changed) => {
          if (changed.duration !== undefined) {
            setDuration(Number(changed.duration) || 0);
          }
        }}
        onFinish={handleSubmit}
        style={{ marginTop: 16 }}
      >
        {initialProvider ? (
          <div style={{ marginBottom: 16, padding: '10px 14px', background: COLORS.background, borderRadius: 8 }}>
            <div>
              <Text type="secondary">Prestataire sélectionné : </Text>
              <Text strong>{initialProvider.name}</Text> {initialProvider.city && `(${initialProvider.city})`}
            </div>
            {initialSkill && (
              <div style={{ marginTop: 4 }}>
                <Text type="secondary">Service concerné : </Text>
                <Text strong style={{ color: COLORS.primary }}>{initialSkill.title}</Text>
              </div>
            )}
          </div>
        ) : (
          <Alert type="warning" message="Choisissez d'abord une offre dans les annonces." />
        )}

        <Alert
          type="info"
          showIcon
          message="Le prestataire doit accepter votre demande."
          description="Les heures sont réservées dès l'envoi. Aucun crédit n'est transféré maintenant : vous confirmerez la réalisation après la fin du service. En cas de refus ou d'annulation, les heures sont libérées."
          style={{ marginBottom: 16 }}
        />
        {balanceError && <Alert type="error" message="Impossible de charger le solde. Fermez puis rouvrez cette fenêtre." style={{ marginBottom: 16 }} />}

        <Form.Item
          name="date"
          label="Date et heure souhaitées"
          rules={[
            { required: true, message: 'La date est obligatoire' },
            { validator: (_, value) => !value || value.isAfter(dayjs())
              ? Promise.resolve() : Promise.reject(new Error('Choisissez une date et une heure futures')) },
          ]}
        >
          <DatePicker
            showTime={{ format: 'HH:mm' }}
            format="YYYY-MM-DD HH:mm"
            style={{ width: '100%' }}
            placeholder="Sélectionnez une date future"
            disabledDate={(current) => current && current < dayjs().startOf('day')}
          />
        </Form.Item>

        <Form.Item
          name="duration"
          label="Durée proposée (en heures)"
          extra="1 heure = 1 crédit. La durée acceptée fixe le nombre de crédits transférés. Annulation possible avant le début du rendez-vous confirmé."
          rules={[
            { required: true, message: 'La durée est obligatoire' },
            { validator: (_, value) => Number.isFinite(value) && value >= 0.5 && value <= 8 && Number.isInteger(value * 2)
              ? Promise.resolve() : Promise.reject(new Error('De 0,5 à 8 heures, par demi-heure')) },
          ]}
        >
          <InputNumber min={0.5} max={8} step={0.5} style={{ width: '100%' }} />
        </Form.Item>

        {/* Info sur le solde temps */}
        <div
          style={{
            marginBottom: 16,
            padding: '14px 16px',
            background: '#F9FAFB',
            borderRadius: 8,
            border: '1px solid #E5E7EB',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary" style={{ fontSize: 13 }}>Votre solde actuel :</Text>
            <Text strong style={{ fontSize: 13.5 }}>{balance ? `${currentCredits} h` : 'Chargement…'}</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary" style={{ fontSize: 13 }}>Heures déjà réservées :</Text>
            <Text strong>{balance ? `${balance.reserved} h` : '—'}</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary" style={{ fontSize: 13 }}>Heures à réserver :</Text>
            <Text strong type="danger" style={{ fontSize: 13.5 }}>-{duration} h</Text>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid #E5E7EB',
              paddingTop: 8,
              marginTop: 2,
            }}
          >
            <Text strong style={{ fontSize: 13.5, color: '#111827' }}>Solde disponible après demande :</Text>
            <span
              style={{
                fontWeight: 800,
                fontSize: 14.5,
                color: isOverLimit ? '#DC2626' : projectedBalance < 0 ? COLORS.accent : COLORS.primary,
              }}
            >
              {balance ? `${projectedBalance} h` : '—'}
            </span>
          </div>
        </div>

        {balance && isOverLimit && (
          <Alert
            type="error"
            showIcon
            message="Solde insuffisant"
            description="Cette réservation ferait descendre votre solde en dessous du découvert autorisé (-3 heures). Proposez vos services pour accumuler des heures !"
            style={{ marginBottom: 16 }}
          />
        )}

        {balance && !isOverLimit && projectedBalance < 0 && (
          <Alert
            type="warning"
            showIcon
            message="Découvert autorisé"
            description="Cette réservation utilise votre réserve de crédit solidaire (limite maximale : -3h)."
            style={{ marginBottom: 16 }}
          />
        )}

        <Form.Item name="message" label="Message ou précisions pour le prestataire">
          <Input.TextArea
            rows={3}
            placeholder="Décrivez votre besoin (ex: cours de grammaire anglaise, besoin d'outils pour plomberie...)"
            maxLength={500}
            showCount
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
