import * as functions from 'firebase-functions/v2';
import * as admin from 'firebase-admin';
import { PiCactusFill } from "react-icons/pi";


admin.initializeApp();

const StatusEnum = {
  PREPARING: "Preparando",
  DONE: "Finalizado",
  CANCELED: "Cancelado",
  DELIVERED: "Pronto",
  ON_THE_WAY: "A caminho",
} as const;

type StatusEnumType = keyof typeof StatusEnum;

export const sendPushNotification = functions.firestore.onDocumentUpdated(
  {
    document: 'orders/{orderId}',
    region: 'southamerica-east1',
  },
  async (event) => {
    console.log("Evento recebido:", event.params.orderId);

    const change = event.data;

    if (!change) {
      console.error("'change' está undefined");
      return;
    }

    const beforeData = change.before.data();
    const afterData = change.after.data();

    if (!beforeData || !afterData) {
      console.error("Dados 'before' ou 'after' estão undefined");
      return;
    }

    const beforeStatus = beforeData.status;
    const afterStatus = afterData.status;

    if (beforeStatus === afterStatus) {
      console.log("ℹStatus não mudou, nenhuma notificação enviada.");
      return;
    }

    const deviceToken = afterData.deviceToken;

    if (typeof deviceToken !== 'string' || !deviceToken.trim()) {
      console.error("Token FCM ausente ou inválido:", deviceToken);
      return;
    }

    const notificationTitle = 'Doce-Xodó';
    const notificationBody = `O status do seu pedido foi atualizado para: ${StatusEnum[afterStatus as StatusEnumType] || afterStatus}.`;
    const notificationIcon = "https://main.dn5vthts104wm.amplifyapp.com/static/doce-xodo.svg"

    const message: admin.messaging.Message = {
      token: deviceToken,
      notification: {
        title: notificationTitle,
        body: notificationBody,
        imageUrl: notificationIcon
      },
      data: {
        title: notificationTitle,
        body: notificationBody,
        status: afterStatus,
        orderId: event.params.orderId,
      },
      android: {
        priority: 'high', 
        notification: {
          sound: 'default',
        },
      },
      apns: {
        payload: {
          aps: {
            sound: 'default',
            badge: 1,
          },
        },
      },
    };

    try {
      console.log("Token final antes do envio:", JSON.stringify(deviceToken));
      console.log("Mensagem completa:", JSON.stringify(message, null, 2));

      const response = await admin.messaging().send(message);
      console.log("Notificação enviada com sucesso:", response);
    } catch (error) {
      console.error("Erro ao enviar notificação:", error);
    }
  }
);
