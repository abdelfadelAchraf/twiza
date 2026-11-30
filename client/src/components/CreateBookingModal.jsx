import { useState } from 'react';
import { Modal, Form, Input, InputNumber, DatePicker, Alert, message, Space, Typography } from 'antd';
import dayjs from 'dayjs';
import { createBookingRequest } from '../services/bookingService';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme';

const { Text } = Typography;

export default function CreateBookingModal({ open, onClose, onSuccess, initialProvider = null, initialSkill = null }) {
  const { user } = useAuth();
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(1);

  const currentCredits = user?.credits ?? 0;
  const projectedBalance = Number((currentCredits - duration).toFixed(1));
  const isOverLimit = projectedBalance < -3;

  const handleSubmit = async (values) => {
    if (isOverLimit) {
      message.error('Solde insuffisant : la limite autorisée est de -3 heures');
      return;
    }

    setLoading(true);
    try {
      await createBookingRequest({
        provider: initialProvider?._id || values.providerId,
        skill: initialSkill?._id || undefined,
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
          🗓️ Réserver un service
        </span>
      }
      open={open}
      onCancel={onClose}
      onOk={() => form.submit()}
      okText="Envoyer la demande"
      cancelText="Annuler"
      confirmLoading={loading}
      okButtonProps={{ disabled: isOverLimit }}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          providerId: initialProvider?._id || '',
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
          <Form.Item
            name="providerId"
            label="Identifiant du prestataire (ID)"
            rules={[{ required: true, message: "L'identifiant du prestataire est obligatoire" }]}
          >
            <Input placeholder="Ex: 67484a9e32f059..." />
          </Form.Item>
        )}

        <Form.Item
          name="date"
          label="Date et heure du service"
          rules={[{ required: true, message: 'La date est obligatoire' }]}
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
          label="Durée estimée (en heures)"
          rules={[{ required: true, message: 'La durée est obligatoire' }]}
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
            <Text strong style={{ fontSize: 13.5 }}>{currentCredits} h</Text>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text type="secondary" style={{ fontSize: 13 }}>Coût de la réservation :</Text>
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
            <Text strong style={{ fontSize: 13.5, color: '#111827' }}>Solde projeté après service :</Text>
            <span
              style={{
                fontWeight: 800,
                fontSize: 14.5,
                color: isOverLimit ? '#DC2626' : projectedBalance < 0 ? COLORS.accent : COLORS.primary,
              }}
            >
              {projectedBalance} h
            </span>
          </div>
        </div>

        {isOverLimit && (
          <Alert
            type="error"
            showIcon
            message="Solde insuffisant"
            description="Cette réservation ferait descendre votre solde en dessous du découvert autorisé (-3 heures). Proposez vos services pour accumuler des heures !"
            style={{ marginBottom: 16 }}
          />
        )}

        {!isOverLimit && projectedBalance < 0 && (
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
