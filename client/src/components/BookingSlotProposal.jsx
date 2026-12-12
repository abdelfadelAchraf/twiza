import { useState } from 'react';
import { Alert, Button, DatePicker, Form, Modal, Popconfirm, Space, Typography, message } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { acceptSlotRequest, declineSlotRequest, proposeSlotRequest } from '../services/bookingService';

const formatDate = (date) => new Date(date).toLocaleString('fr-FR', {
  timeZone: 'Africa/Casablanca', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit',
});
const idOf = (member) => typeof member === 'string' ? member : member?._id;

// Réutilisé dans les listes et le calendrier pour garder le même parcours.
export default function BookingSlotProposal({ booking, userId, onUpdated }) {
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();
  const provider = idOf(booking.provider) === userId;
  const requester = idOf(booking.requester) === userId;
  const active = ['pending', 'accepted'].includes(booking.status);
  const canChange = active && (booking.status === 'pending' || dayjs(booking.date).isAfter(dayjs()));
  const proposal = booking.proposedSlot;
  const canAccept = canChange && proposal && dayjs(proposal.date).isAfter(dayjs());

  const submit = async ({ date }) => {
    setSaving(true);
    try {
      await proposeSlotRequest(booking._id, date.toISOString());
      message.success('Nouveau créneau envoyé au demandeur');
      setOpen(false);
      await onUpdated();
    } catch (error) {
      message.error(error.response?.data?.message || 'Impossible de proposer ce créneau');
    } finally { setSaving(false); }
  };

  const respond = async (accept) => {
    setSaving(true);
    try {
      const request = accept ? acceptSlotRequest : declineSlotRequest;
      await request(booking._id, proposal._id);
      message.success(accept ? 'Nouveau créneau confirmé' : 'Proposition refusée : la date initiale est conservée');
      await onUpdated();
    } catch (error) {
      message.error(error.response?.data?.message || 'Impossible de répondre à cette proposition');
    } finally { setSaving(false); }
  };

  if (!active) return null;
  return <div style={{ minWidth: 200 }}>
    {proposal ? <div style={{ background: '#FFF8E7', border: '1px solid #F1DDA8', borderRadius: 8, padding: 12 }}>
      <Typography.Text strong style={{ color: '#8A6107', fontSize: 12 }}>Nouveau créneau proposé</Typography.Text>
      <div style={{ margin: '6px 0', fontSize: 12 }}>{formatDate(proposal.date)} · {booking.duration} h</div>
      <Typography.Text type="secondary" style={{ fontSize: 11 }}>Heure du Maroc. La date initiale est conservée jusqu’à votre accord.</Typography.Text>
      {requester && <Space wrap style={{ marginTop: 10 }}>
        <Popconfirm title="Confirmer ce nouveau créneau ?" description="Le rendez-vous sera confirmé à cette date, pour la même durée." onConfirm={() => respond(true)} okText="Confirmer" cancelText="Retour" disabled={!canAccept || saving}>
          <Button size="small" type="primary" disabled={!canAccept || saving}>Accepter le créneau</Button>
        </Popconfirm>
        <Popconfirm title="Refuser ce créneau ?" description="La date et le statut initiaux seront conservés." onConfirm={() => respond(false)} okText="Refuser" cancelText="Retour" disabled={saving}>
          <Button size="small" disabled={saving}>Refuser le créneau</Button>
        </Popconfirm>
      </Space>}
      {provider && <div style={{ marginTop: 8, fontSize: 11, color: '#8A6107' }}>En attente de la réponse du demandeur.</div>}
      {requester && !canAccept && <div style={{ marginTop: 8, fontSize: 11 }}>Ce changement n’est plus confirmable. Vous pouvez refuser la proposition.</div>}
    </div> : provider && canChange ? <Button size="small" icon={<CalendarOutlined />} onClick={() => { form.resetFields(); setOpen(true); }}>Proposer un autre créneau</Button> : <Typography.Text type="secondary">—</Typography.Text>}

    <Modal title="Proposer un autre créneau" open={open} onCancel={() => { if (!saving) setOpen(false); }} onOk={() => form.submit()} okText="Envoyer la proposition" cancelText="Annuler" confirmLoading={saving} destroyOnClose>
      <p><strong>{booking.skill?.title || 'Service réservé'}</strong></p>
      <p>Date initiale : {formatDate(booking.date)} (heure du Maroc)</p>
      <Alert type="info" showIcon message="Le demandeur doit accepter ce changement." description={`La durée reste de ${booking.duration} h et les crédits réservés ne changent pas. En cas de refus, la date initiale est conservée.`} style={{ marginBottom: 20 }} />
      <Form form={form} layout="vertical" onFinish={submit}>
        <Form.Item name="date" label="Nouvelle date et heure souhaitées" extra={`Saisie dans le fuseau de votre appareil : ${Intl.DateTimeFormat().resolvedOptions().timeZone}.`} rules={[
          { required: true, message: 'Choisissez un nouveau créneau' },
          { validator: (_, value) => !value || (value.isAfter(dayjs()) && !value.isSame(dayjs(booking.date))) ? Promise.resolve() : Promise.reject(new Error('Choisissez un créneau futur différent du créneau initial')) },
        ]}>
          <DatePicker showTime={{ format: 'HH:mm' }} format="DD/MM/YYYY HH:mm" style={{ width: '100%' }} disabledDate={(date) => date && date < dayjs().startOf('day')} placeholder="Choisir le nouveau créneau" />
        </Form.Item>
      </Form>
    </Modal>
  </div>;
}
