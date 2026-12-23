import { useState, useEffect, useCallback, useRef } from 'react';
import HelpdeskServices from '&src/services/helpdesk';
import applicationServices from '&src/services/applications';
import useStatusWiseAlert from '&src/components/feedback/ToastNotifications/useStatusWiseAlert';
import useQueryWebSocket from '&src/hooks/useQueryWebSocket';
import { getCurrentUserIdentity } from '&src/utils/auth';
import { formatSenderLabel } from '&src/utils/queryChat';

/**
 * Custom hook encapsulating query fetching, message composition,
 * file uploads, query resolution, and live WebSocket syncing.
 */
export const useApplicationQuery = ({ open, applicationId, customerDetails, onRefresh }) => {
  const { errorNotification, successNotification } = useStatusWiseAlert();

  const currentUserIdentity = getCurrentUserIdentity();
  const currentRole = currentUserIdentity.role;
  const currentUserId = currentUserIdentity.pfId || 'User';
  const currentUserName = currentUserIdentity.name;

  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedQuery, setSelectedQuery] = useState(null);
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'detail', 'create'

  // New query form state
  const [newSubject, setNewSubject] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newPriority, setNewPriority] = useState('Medium');
  const [newTargetOffice, setNewTargetOffice] = useState(currentRole === 'CO' ? 'RO' : 'CO');
  const [newAttachments, setNewAttachments] = useState([]);
  const [submittingQuery, setSubmittingQuery] = useState(false);

  // Thread reply state
  const [replyText, setReplyText] = useState('');
  const [replyAttachments, setReplyAttachments] = useState([]);
  const [sendingReply, setSendingReply] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const chatEndRef = useRef(null);
  const selectedQueryIdRef = useRef(null);

  useEffect(() => {
    selectedQueryIdRef.current = selectedQuery?.id ?? selectedQuery?.ticketId ?? null;
  }, [selectedQuery]);

  // Reset modal view state when closed or switching applications
  useEffect(() => {
    if (!open) {
      setSelectedQuery(null);
      setActiveTab('list');
      setSearchQuery('');
      setReplyText('');
      setReplyAttachments([]);
    }
  }, [open, applicationId]);

  // Fetch queries for this application
  const fetchQueries = useCallback(async () => {
    if (!applicationId) return;
    try {
      setLoading(true);
      const res = await HelpdeskServices.getTicketsByApplication(applicationId, { bypassCache: true });
      const data = res?.data?.tickets || res?.data?.data || res?.data || [];
      const list = Array.isArray(data) ? data : [];
      setQueries(list);

      // If a query was selected, refresh it without triggering a fetchQueries dependency loop
      const activeId = selectedQueryIdRef.current;
      if (activeId !== null && activeId !== undefined) {
        const updated = list.find(
          (q) =>
            (q.id !== undefined && q.id !== null && String(q.id) === String(activeId)) ||
            (q.ticketId !== undefined && q.ticketId !== null && String(q.ticketId) === String(activeId))
        );
        if (updated) setSelectedQuery(updated);
      }
    } catch (err) {
      console.debug('Failed to fetch queries:', err);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    if (open && applicationId) {
      fetchQueries();
    }
  }, [open, applicationId, fetchQueries]);

  // Live WebSocket subscription
  useQueryWebSocket(applicationId, () => {
    if (open && applicationId) {
      fetchQueries();
    }
  }, Boolean(open && applicationId));

  // Handle file upload
  const handleFileUpload = async (file) => {
    if (!file) return null;
    try {
      setUploadingFile(true);
      const uploaded = await applicationServices.uploadAttachmentFile(file);
      return {
        name: uploaded.name,
        url: uploaded.url || URL.createObjectURL(file),
        size: uploaded.size,
      };
    } catch (e) {
      console.warn('Fallback local file url:', e);
      return { name: file.name, url: URL.createObjectURL(file), size: file.size };
    } finally {
      setUploadingFile(false);
    }
  };

  // Submit new query ticket
  const handleCreateQuery = async () => {
    if (!newSubject.trim() || !newMessage.trim()) {
      errorNotification('Please enter subject and query message.');
      return;
    }
    setSubmittingQuery(true);
    try {
      let fullMessage = newMessage.trim();
      if (newAttachments.length > 0) {
        const attachStr = newAttachments.map((a) => `[Attachment: ${a.name}](${a.url})`).join(' ');
        fullMessage = `${fullMessage} ${attachStr}`;
      }

      const identity = getCurrentUserIdentity();
      const senderHeader = formatSenderLabel(identity, true);
      const initialChat = `${senderHeader}: ${fullMessage}`;

      const payload = {
        applicationId,
        applicationNo: applicationId,
        ticketName: newSubject.trim(),
        subject: newSubject.trim(),
        description: fullMessage,
        message: fullMessage,
        priority: newPriority,
        targetOffice: newTargetOffice,
        senderRole: identity.role,
        senderName: identity.name,
        senderId: identity.pfId || currentUserId,
        status: 'Open',
        chats: initialChat,
        comments: initialChat,
        customerName: customerDetails?.customerName || 'Customer',
        branchName: customerDetails?.branchName || undefined,
        regionName: customerDetails?.regionName || undefined,
        zoneName: customerDetails?.zoneName || undefined,
        accountNo: customerDetails?.accountNo || undefined,
        customerEmail: customerDetails?.email || customerDetails?.customerEmail || undefined,
        customerMobileNo: customerDetails?.mobileNo || customerDetails?.customerMobileNo || undefined,
      };

      await HelpdeskServices.createTicket(payload);
      successNotification('Query raised successfully.');
      setNewSubject('');
      setNewMessage('');
      setNewAttachments([]);
      setActiveTab('list');
      await fetchQueries();
      if (onRefresh) onRefresh();
    } catch (err) {
      errorNotification(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Failed to raise query.'
      );
    } finally {
      setSubmittingQuery(false);
    }
  };

  // Send message reply in query thread
  const handleSendReply = async () => {
    if (!selectedQuery || !replyText.trim()) return;
    setSendingReply(true);
    try {
      let msg = replyText.trim();
      if (replyAttachments.length > 0) {
        const attachStr = replyAttachments.map((a) => `[Attachment: ${a.name}](${a.url})`).join(' ');
        msg = `${msg} ${attachStr}`;
      }

      const ticketId = selectedQuery.id ?? selectedQuery.ticketId;
      const identity = getCurrentUserIdentity();
      const senderLabel = formatSenderLabel(identity, true);
      await HelpdeskServices.addTicketComment(ticketId, {
        comment: msg,
        senderLabel,
        senderName: identity.name,
        senderRole: identity.role,
        senderId: identity.pfId,
        status: selectedQuery.status === 'Resolved' ? 'Open' : selectedQuery.status,
      });

      setReplyText('');
      setReplyAttachments([]);
      await fetchQueries();
      if (onRefresh) onRefresh();
    } catch (err) {
      errorNotification(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Failed to send reply.'
      );
    } finally {
      setSendingReply(false);
    }
  };

  // Resolve / Close query
  const handleUpdateStatus = async (newStatus) => {
    if (!selectedQuery) return;
    try {
      const ticketId = selectedQuery.id ?? selectedQuery.ticketId;
      await HelpdeskServices.updateTicket(ticketId, { status: newStatus });
      successNotification(`Query marked as ${newStatus}.`);
      await fetchQueries();
      if (onRefresh) onRefresh();
    } catch (err) {
      errorNotification(
        err?.response?.data?.detail ||
          err?.response?.data?.message ||
          'Failed to update query status.'
      );
    }
  };

  // Open a query thread and immediately mark it read if targeted at current user's role
  const handleSelectQuery = useCallback(async (ticket) => {
    if (!ticket) {
      setSelectedQuery(null);
      return;
    }
    setSelectedQuery(ticket);

    const ticketId = ticket.id ?? ticket.ticketId;
    const isClosed = ['resolved', 'closed'].includes(String(ticket.status || '').toLowerCase());
    const myRole = String(currentRole || '').toUpperCase().trim() === 'ADMIN' ? 'CO' : String(currentRole || '').toUpperCase().trim();
    const pendingRole = String(ticket.pendingForRole || ticket.targetOffice || '').toUpperCase().trim() === 'ADMIN'
      ? 'CO'
      : String(ticket.pendingForRole || ticket.targetOffice || '').toUpperCase().trim();

    if (!ticketId || isClosed || ticket.isReadByTarget) return;
    if (pendingRole && pendingRole !== myRole) return;

    // Optimistic local read update
    setQueries((prev) =>
      prev.map((q) =>
        String(q.id ?? q.ticketId) === String(ticketId)
          ? { ...q, isReadByTarget: true }
          : q
      )
    );
    setSelectedQuery((prev) => (prev ? { ...prev, isReadByTarget: true } : prev));

    try {
      await HelpdeskServices.markTicketRead(ticketId);
      if (onRefresh) onRefresh();
    } catch (err) {
      console.debug('Mark read note:', err);
    }
  }, [currentRole, onRefresh]);

  const filteredQueries = queries.filter((q) => {
    if (!searchQuery.trim()) return true;
    const term = searchQuery.toLowerCase();
    return (
      String(q.ticketName || q.subject || '').toLowerCase().includes(term) ||
      String(q.ticketId ?? q.id ?? '').toLowerCase().includes(term) ||
      String(q.chats || q.comments || q.description || q.message || '').toLowerCase().includes(term) ||
      String(q.raisedBy?.name || '').toLowerCase().includes(term) ||
      String(q.raisedBy?.username || q.raisedByUsername || '').toLowerCase().includes(term) ||
      String(q.raisedBy?.pfId || '').toLowerCase().includes(term) ||
      String(q.raisedBy?.office || '').toLowerCase().includes(term)
    );
  });

  return {
    queries,
    filteredQueries,
    loading,
    selectedQuery,
    setSelectedQuery,
    handleSelectQuery,
    activeTab,
    setActiveTab,
    newSubject,
    setNewSubject,
    newMessage,
    setNewMessage,
    newPriority,
    setNewPriority,
    newTargetOffice,
    setNewTargetOffice,
    newAttachments,
    setNewAttachments,
    submittingQuery,
    replyText,
    setReplyText,
    replyAttachments,
    setReplyAttachments,
    sendingReply,
    uploadingFile,
    searchQuery,
    setSearchQuery,
    chatEndRef,
    currentRole,
    currentUserName,
    currentUserIdentity,
    handleFileUpload,
    handleCreateQuery,
    handleSendReply,
    handleUpdateStatus,
    fetchQueries,
  };
};

export default useApplicationQuery;
