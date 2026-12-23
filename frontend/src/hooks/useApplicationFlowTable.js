import { useState, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectUserRole } from '&src/store/applicationFlowSlice';
import usePOGenerator from '&src/hooks/usePOGenerator';
import useQueryWebSocket from '&src/hooks/useQueryWebSocket';
import { isUserAdmin } from '&src/utils';
import applicationServices from '&src/services/applications';
import useStatusWiseAlert from '&src/components/feedback/ToastNotifications/useStatusWiseAlert';
import { getSecureItem, getSecureRawItem } from '&src/utils/secureStorage';

/**
 * Custom hook encapsulating state, rejection flow, sanction letter download,
 * real-time WebSocket query badges, and menu actions for the Application Flow Table.
 */
export const useApplicationFlowTable = ({ onRefresh }) => {
  const dispatch = useDispatch();
  const userRole = useSelector(selectUserRole) || getSecureRawItem('role') || 'CO';
  const [expandedRow, setExpandedRow] = useState(null);
  const { generatePO } = usePOGenerator();
  const { successNotification, errorNotification } = useStatusWiseAlert();

  const userDetails = useMemo(() => {
    try {
      return (getSecureItem('userDetails') || {});
    } catch {
      return {};
    }
  }, []);

  const isAdmin = useMemo(() => isUserAdmin(userDetails), [userDetails]);

  // Rejection modal states
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [selectedRejectApp, setSelectedRejectApp] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectLoading, setRejectLoading] = useState(false);

  // Sanction letter downloading state
  const [downloadingSanctionId, setDownloadingSanctionId] = useState(null);

  // Row Action menu anchor
  const [actionMenuAnchor, setActionMenuAnchor] = useState(null);
  const [actionMenuCustomer, setActionMenuCustomer] = useState(null);

  // Query modal state
  const [queryModalOpen, setQueryModalOpen] = useState(false);
  const [selectedQueryApp, setSelectedQueryApp] = useState(null);

  // Real-time WebSocket query badge counts keyed by applicationId
  const [queryBadgeMap, setQueryBadgeMap] = useState({});

  const effectiveRole = useMemo(() => {
    const r = String(userRole || getSecureRawItem('role') || 'CO').toUpperCase().trim();
    return r === 'ADMIN' ? 'CO' : r;
  }, [userRole]);

  const handleQuerySocketEvent = useCallback((event) => {
    if (!event || !event.applicationId) return;
    const appKey = String(event.applicationId);
    if (
      event.unreadByRole ||
      typeof event.openQueryCount === 'number' ||
      typeof event.totalQueryCount === 'number'
    ) {
      setQueryBadgeMap((prev) => {
        const nextUnreadMap = event.unreadByRole || prev[appKey]?.unreadByRole || { CO: 0, RO: 0, ZO: 0, BO: 0 };
        const myUnread = nextUnreadMap[effectiveRole] ?? 0;
        return {
          ...prev,
          [appKey]: {
            unreadByRole: nextUnreadMap,
            unreadQueryCount: myUnread,
            openQueryCount: event.openQueryCount ?? prev[appKey]?.openQueryCount ?? 0,
            totalQueryCount: event.totalQueryCount ?? prev[appKey]?.totalQueryCount ?? 0,
            latestQueryBy: event.latestQueryBy || event.ticket?.raisedBy || prev[appKey]?.latestQueryBy || null,
          },
        };
      });
    } else if (event.type === 'NEW_QUERY') {
      const targetR = String(event.ticket?.pendingForRole || event.ticket?.targetOffice || '').toUpperCase().trim();
      const normalizedTarget = targetR === 'ADMIN' ? 'CO' : targetR;
      setQueryBadgeMap((prev) => {
        const prevMap = prev[appKey]?.unreadByRole || { CO: 0, RO: 0, ZO: 0, BO: 0 };
        const nextMap = normalizedTarget
          ? { ...prevMap, [normalizedTarget]: (prevMap[normalizedTarget] || 0) + 1 }
          : prevMap;
        return {
          ...prev,
          [appKey]: {
            unreadByRole: nextMap,
            unreadQueryCount: nextMap[effectiveRole] ?? 0,
            openQueryCount: (prev[appKey]?.openQueryCount || 0) + 1,
            totalQueryCount: (prev[appKey]?.totalQueryCount || 0) + 1,
            latestQueryBy: event.ticket?.raisedBy || prev[appKey]?.latestQueryBy || null,
          },
        };
      });
    }
  }, [effectiveRole]);

  useQueryWebSocket('global', handleQuerySocketEvent, true);

  const handleOpenRejectModal = (customer) => {
    setSelectedRejectApp(customer);
    setRejectReason('');
    setRejectDialogOpen(true);
  };

  const handleConfirmReject = async () => {
    if (!selectedRejectApp) return;
    if (!rejectReason.trim()) {
      errorNotification('Please enter a reason for rejection.');
      return;
    }
    setRejectLoading(true);
    try {
      const approverId = userDetails.pfId || userDetails.pfNumber || userDetails.employeeId || 'CO User';
      await applicationServices.updateApplication(selectedRejectApp.applicationId, {
        status: 'rejected',
        reasonOfRejection: rejectReason,
        approvedByCOId: approverId,
      });
      successNotification('Application rejected successfully');
      setRejectDialogOpen(false);
      setSelectedRejectApp(null);
      if (onRefresh) onRefresh();
    } catch (err) {
      errorNotification(err?.response?.data?.message || 'Failed to reject application');
    } finally {
      setRejectLoading(false);
    }
  };

  const handleDownloadSanction = async (customer) => {
    if (!customer?.applicationId) return;
    setDownloadingSanctionId(customer.applicationId);
    try {
      const response = await applicationServices.generateSanctionLetter(customer.applicationId);
      const blob = new Blob([response.data || response], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Sanction_Letter_${customer.applicationId}_${(customer.customerName || 'Merchant').replace(/\s+/g, '_')}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      successNotification('Sanction Letter downloaded successfully.');
    } catch (err) {
      console.error('Failed to download sanction letter:', err);
      errorNotification('Failed to generate/download Sanction Letter.');
    } finally {
      setDownloadingSanctionId(null);
    }
  };

  const handleOpenActionMenu = (event, customer) => {
    setActionMenuAnchor(event.currentTarget);
    setActionMenuCustomer(customer);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchor(null);
    setActionMenuCustomer(null);
  };

  const handleOpenQueryModal = (customer) => {
    setSelectedQueryApp(customer);
    setQueryModalOpen(true);
  };

  const handleCloseQueryModal = () => {
    setQueryModalOpen(false);
    setSelectedQueryApp(null);
  };

  const handleToggleRow = (appId) => {
    setExpandedRow((prev) => (prev === appId ? null : appId));
  };

  return {
    dispatch,
    userRole,
    userDetails,
    isAdmin,
    expandedRow,
    handleToggleRow,
    rejectDialogOpen,
    setRejectDialogOpen,
    selectedRejectApp,
    rejectReason,
    setRejectReason,
    rejectLoading,
    handleOpenRejectModal,
    handleConfirmReject,
    downloadingSanctionId,
    handleDownloadSanction,
    actionMenuAnchor,
    actionMenuCustomer,
    handleOpenActionMenu,
    handleCloseActionMenu,
    queryModalOpen,
    selectedQueryApp,
    queryBadgeMap,
    handleOpenQueryModal,
    handleCloseQueryModal,
    generatePO,
  };
};

export default useApplicationFlowTable;
