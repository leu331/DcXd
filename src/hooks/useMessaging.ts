"use client";

import { useEffect, useState } from "react";
import { getApps, initializeApp } from "firebase/app";
import { getMessaging, getToken } from "firebase/messaging";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { api } from "../../utils/firebase/firebaseService";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_APP_ID,
};

export function useMessaging() {
  const getTokenIfPermitted = async () => {
    if (Notification.permission !== "granted") {
      return null;
    }

    const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    const messaging = getMessaging(app);

    const deviceId = localStorage.getItem("deviceId") ?? uuidv4();
    localStorage.setItem("deviceId", deviceId);

    const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js");
    const currentToken = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_VAPID_KEY,
      serviceWorkerRegistration: registration,
    });

    if (currentToken) {
      localStorage.setItem("fcmToken", currentToken);

      const tokenRef = doc(api, "deviceTokens", currentToken);
      const docSnapshot = await getDoc(tokenRef);

      if (!docSnapshot.exists()) {
        await setDoc(tokenRef, {
          token: currentToken,
          deviceId,
          timestamp: new Date().toISOString(),
        });
      }
    }

    return currentToken;
  };

  return { getTokenIfPermitted };
}
