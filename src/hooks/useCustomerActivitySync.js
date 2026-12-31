import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useEffect, useRef } from "react";
import { AppState } from "react-native";

import { orderApi } from "../services/orderApi";
import { transactionApi } from "../services/transactionApi";
import { userApi } from "../services/userApi";
import {
  loadNotificationsViewedAt,
  mergeNotificationsFromServer,
} from "../utils/notificationInbox";

const POLL_MS = 12_000;

/**
 * Keeps orders, wallet points, and notifications fresh while the customer uses the app.
 */
export function useCustomerActivitySync(
  setRecentOrders,
  setNotifications,
  setLoyalty,
  setTransactions,
  notificationsViewedAtRef,
) {
  const viewedAtFallback = useRef(0);

  useEffect(() => {
    loadNotificationsViewedAt().then((value) => {
      viewedAtFallback.current = value;
      if (notificationsViewedAtRef) {
        notificationsViewedAtRef.current = value;
      }
    });
  }, [notificationsViewedAtRef]);

  const sync = useCallback(async () => {
    try {
      const [orders, notifications, loyalty, transactions] = await Promise.all([
        orderApi.getRecentOrders(),
        userApi.getNotifications(),
        userApi.getLoyaltySummary(),
        transactionApi.getTransactions(),
      ]);
      const viewedAt =
        notificationsViewedAtRef?.current ?? viewedAtFallback.current;
      setRecentOrders(orders);
      setNotifications((previous) =>
        mergeNotificationsFromServer(notifications, previous, viewedAt),
      );
      setLoyalty(loyalty);
      setTransactions(transactions);
    } catch {
      // Offline — keep existing state.
    }
  }, [
    notificationsViewedAtRef,
    setLoyalty,
    setNotifications,
    setRecentOrders,
    setTransactions,
  ]);

  useFocusEffect(
    useCallback(() => {
      void sync();
      const interval = setInterval(sync, POLL_MS);
      return () => clearInterval(interval);
    }, [sync]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void sync();
      }
    });
    return () => subscription.remove();
  }, [sync]);

  return sync;
}