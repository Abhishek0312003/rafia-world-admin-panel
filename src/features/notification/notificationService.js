import api from "../../services/api";

/* ============================
   ADMIN — FETCH NOTIFICATIONS
============================ */

/**
 * Fetch admin notifications
 * Returns: { count, unreadCount, page, data }
 */
export const fetchAdminNotifications = async ({
  page = 1,
  limit = 20,
} = {}) => {
  const res = await api.get(
    `/notification/admin?page=${page}&limit=${limit}`
  );
  return res.data;
};

/**
 * Fetch only unread admin notifications
 */
export const fetchUnreadAdminNotifications = async () => {
  const res = await api.get("/notification/admin");
  return res.data.data.filter((n) => !n.is_read);
};

/* ============================
   ADMIN — MARK AS READ
============================ */

/**
 * Mark single admin notification as read
 */
export const markAdminNotificationAsRead = async (
  adminNotificationId
) => {
  const res = await api.patch(
    `/notification/admin/${adminNotificationId}/read`
  );
  return res.data;
};

/**
 * Mark all admin notifications as read (client-side loop)
 */
export const markAllAdminNotificationsAsRead = async (
  notifications = []
) => {
  const unread = notifications.filter(
    (n) => !n.is_read
  );

  await Promise.all(
    unread.map((n) =>
      api.patch(
        `/notification/admin/${n.admin_notification_id}/read`
      )
    )
  );

  return true;
};

/* ============================
   ADMIN — DELETE
============================ */

/**
 * Delete single admin notification
 */
export const deleteAdminNotification = async (
  adminNotificationId
) => {
  const res = await api.delete(
    `/notification/admin/${adminNotificationId}`
  );
  return res.data;
};

/**
 * Bulk delete admin notifications
 * Pass: { notificationIds: [] } OR { deleteAll: true }
 */
export const bulkDeleteAdminNotifications = async ({
  ids = [],
  delete_all = false,
} = {}) => {
  const res = await api.post(
    "/notification/admin/bulk-delete",
    { ids, delete_all }
  );
  return res.data;
};
