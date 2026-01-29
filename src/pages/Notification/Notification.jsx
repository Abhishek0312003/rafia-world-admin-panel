import { useEffect, useState } from "react";
import { FaTrash, FaBell, FaCheckCircle, FaRegCircle, FaTrashAlt } from "react-icons/fa";

import {
  fetchAdminNotifications,
  markAdminNotificationAsRead,
  deleteAdminNotification,
  bulkDeleteAdminNotifications,
} from "../../features/notification/notificationService";

export default function Notification() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [page, setPage] = useState(1);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmMessage, setConfirmMessage] = useState("");

  const [showSnackbar, setShowSnackbar] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");

  /* ============================
     SNACKBAR
  ============================ */
  const showSnackbarMessage = (message) => {
    setSnackbarMessage(message);
    setShowSnackbar(true);
    setTimeout(() => setShowSnackbar(false), 3000);
  };

  /* ============================
     LOAD NOTIFICATIONS
  ============================ */
  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetchAdminNotifications({
        page,
        limit: 20,
      });
      setNotifications(res.data || []);
    } catch {
      showSnackbarMessage("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [page]);

  /* ============================
     READ NOTIFICATION
  ============================ */
  const handleOpenNotification = async (n) => {
    if (n.is_read) return;

    setNotifications((prev) =>
      prev.map((item) =>
        item.admin_notification_id === n.admin_notification_id
          ? { ...item, is_read: true }
          : item
      )
    );

    try {
      await markAdminNotificationAsRead(n.admin_notification_id);
    } catch {
      loadNotifications();
    }
  };

  /* ============================
     CONFIRM MODAL
  ============================ */
  const openConfirmModal = (message, action) => {
    setConfirmMessage(message);
    setConfirmAction(() => action);
    setShowConfirmModal(true);
  };

  const handleConfirm = async () => {
    if (!confirmAction) return;

    setShowConfirmModal(false);
    setActionLoading(true);

    await Promise.all([
      confirmAction(),
      new Promise((r) => setTimeout(r, 1000)), // Slightly faster for better UX
    ]);

    setActionLoading(false);
    setConfirmAction(null);
    loadNotifications(); 
  };

  /* ============================
     DELETE ACTIONS
  ============================ */
  const handleDelete = (id) => {
    openConfirmModal("Are you sure you want to delete this notification?", async () => {
      await deleteAdminNotification(id);
      showSnackbarMessage("Notification deleted successfully");
    });
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;

    openConfirmModal(`Delete ${selectedIds.length} selected notifications?`, async () => {
      await bulkDeleteAdminNotifications({
        ids: selectedIds,
      });
      setSelectedIds([]);
      showSnackbarMessage("Selected notifications deleted");
    });
  };

  const handleDeleteAll = () => {
    openConfirmModal("Are you sure you want to delete ALL notifications? This cannot be undone.", async () => {
      await bulkDeleteAdminNotifications({
        delete_all: true,
      });
      setSelectedIds([]);
      showSnackbarMessage("All notifications cleared");
    });
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 space-y-6 relative min-h-screen">
      
      {/* ================= ACTION LOADING OVERLAY ================= */}
      {actionLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#4b2e1a]/20 backdrop-blur-sm transition-all">
          <div className="rounded-2xl bg-white px-8 py-6 shadow-2xl text-base font-medium text-[#4b2e1a] flex flex-col items-center gap-4">
            <div className="flex gap-2">
              <div className="h-3 w-3 animate-bounce rounded-full bg-[#4b2e1a]" />
              <div className="h-3 w-3 animate-bounce [animation-delay:-.3s] rounded-full bg-[#4b2e1a]" />
              <div className="h-3 w-3 animate-bounce [animation-delay:-.5s] rounded-full bg-[#4b2e1a]" />
            </div>
            <span>Processing Request...</span>
          </div>
        </div>
      )}

      {/* ================= CONFIRM MODAL ================= */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowConfirmModal(false)} />
          <div className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl border border-gray-100">
            <div className="flex items-center gap-3 mb-4 text-[#4b2e1a]">
              <div className="p-2 bg-[#fdf4ec] rounded-full"><FaBell /></div>
              <h3 className="text-xl font-bold">Confirm Action</h3>
            </div>
            <p className="text-gray-600 mb-8 leading-relaxed">{confirmMessage}</p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 rounded-xl border-2 border-gray-100 py-2.5 text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-700 shadow-md shadow-red-200 transition-all active:scale-95"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= SNACKBAR ================= */}
      <div className={`fixed bottom-8 left-1/2 z-50 -translate-x-1/2 transition-all duration-300 transform ${showSnackbar ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
        <div className="rounded-full bg-[#4b2e1a] px-6 py-3 text-sm font-medium text-white shadow-2xl flex items-center gap-3">
          <FaCheckCircle className="text-green-400" /> {snackbarMessage}
        </div>
      </div>

      {/* ================= HEADER ================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <h2 className="text-2xl font-black text-[#4b2e1a] flex items-center gap-3">
            <FaBell className="text-xl" /> Notifications
          </h2>
          <p className="text-sm text-gray-500 mt-1">Manage your administrative alerts and updates</p>
        </div>

        <div className="flex gap-2">
          {selectedIds.length > 0 && (
            <button
              onClick={handleBulkDelete}
              className="bg-red-50 text-red-600 hover:bg-red-600 hover:text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all border border-red-100"
            >
              <FaTrashAlt /> Delete ({selectedIds.length})
            </button>
          )}

          {notifications.length > 0 && (
            <button
              onClick={handleDeleteAll}
              className="bg-gray-100 text-gray-600 hover:bg-gray-200 px-4 py-2 rounded-xl text-sm font-bold transition-all"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-12 h-12 border-4 border-[#fdf4ec] border-t-[#4b2e1a] rounded-full animate-spin" />
          <p className="text-gray-400 font-medium animate-pulse">Fetching notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
           <FaBell className="mx-auto text-4xl text-gray-200 mb-3" />
           <p className="text-gray-500 font-medium">No new notifications at the moment.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {notifications.map((n) => {
            const isSelected = selectedIds.includes(n.admin_notification_id);

            return (
              <div
                key={n.admin_notification_id}
                className={`group relative border-2 rounded-2xl transition-all duration-200 flex items-start p-4 md:p-5 gap-4 shadow-sm hover:shadow-md ${
                  n.is_read
                    ? "bg-white border-gray-100"
                    : "bg-[#fdf4ec]/50 border-[#e6c7a8] ring-1 ring-[#e6c7a8]/20"
                }`}
              >
                {/* Selection Checkbox */}
                <button
                  onClick={() => toggleSelect(n.admin_notification_id)}
                  className={`mt-1 text-lg transition-colors ${isSelected ? "text-[#4b2e1a]" : "text-gray-300 hover:text-[#4b2e1a]"}`}
                >
                  {isSelected ? <FaCheckCircle /> : <FaRegCircle />}
                </button>

                <div
                  className="flex-1 cursor-pointer"
                  onClick={() => handleOpenNotification(n)}
                >
                  <div className="flex items-center gap-2 mb-1">
                    {!n.is_read && <span className="h-2 w-2 bg-[#4b2e1a] rounded-full" />}
                    <h3 className={`font-bold leading-tight ${n.is_read ? "text-gray-700" : "text-[#4b2e1a]"}`}>
                      {n.title}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed mb-3">
                    {n.message}
                  </p>
                  <div className="flex items-center gap-4 text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    <span className="bg-gray-100 px-2 py-0.5 rounded text-[#4b2e1a]/70">{n.notification_type}</span>
                    <span>{new Date(n.createdAt).toLocaleDateString()} • {new Date(n.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(n.admin_notification_id)}
                  className="opacity-0 group-hover:opacity-100 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  title="Delete"
                >
                  <FaTrash />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}