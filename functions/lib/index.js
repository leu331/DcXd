"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendPushNotification = void 0;
const functions = __importStar(require("firebase-functions/v2"));
const admin = __importStar(require("firebase-admin"));
admin.initializeApp();
const StatusEnum = {
    PREPARING: "Preparando",
    DONE: "Finalizado",
    CANCELED: "Cancelado",
    DELIVERED: "Pronto",
    ON_THE_WAY: "A caminho",
};
exports.sendPushNotification = functions.firestore.onDocumentUpdated({
    document: 'orders/{orderId}',
    region: 'southamerica-east1',
}, async (event) => {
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
    const notificationBody = `O status do seu pedido foi atualizado para: ${StatusEnum[afterStatus] || afterStatus}.`;
    const notificationIcon = "https://main.dn5vthts104wm.amplifyapp.com/static/doce-xodo.svg";
    const message = {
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
    }
    catch (error) {
        console.error("Erro ao enviar notificação:", error);
    }
});
