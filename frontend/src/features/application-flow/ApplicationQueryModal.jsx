import React from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  IconButton,
  Typography,
  Stack,
  TextField,
  MenuItem,
  Button,
  FormControl,
  InputLabel,
  Select,
  Chip,
  Paper,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  QuestionAnswerRounded,
  ArrowBackRounded,
  AddCircleOutlineRounded,
  SearchRounded,
  ChatBubbleOutlineRounded,
  SendRounded,
  CheckCircleOutline,
  PersonOutlineRounded,
  BusinessRounded,
  BadgeRounded,
  AccessTimeRounded,
} from '@mui/icons-material';
import DialogWithHeader from '&src/components/Dialog/DialogWithHeader';
import { useApplicationQuery } from '&src/hooks/useApplicationQuery';
import { formatDateAndTime } from '&src/utils';
import {
  parseChatMessages,
  getInitials,
  getRoleColor,
  formatIdentitySummary,
  isMessageFromCurrentUser,
} from '&src/utils/queryChat';

const PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];
const OFFICES = [
  { value: 'BO', label: 'Branch Office (BO)' },
  { value: 'RO', label: 'Regional Office (RO)' },
  { value: 'ZO', label: 'Zonal Office (ZO)' },
  { value: 'CO', label: 'Central Office (CO)' },
];

/**
 * Enhanced, full-width Application Query Modal Component.
 * Displays complete sender identity (Name, Role, PF Number, Office/Branch,
 * Designation, Timestamp) in the query list, create form, thread header, and chat bubbles.
 */
export const ApplicationQueryModal = ({
  open,
  onClose,
  applicationId,
  customerDetails,
  onRefresh,
}) => {
  const {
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
    submittingQuery,
    replyText,
    setReplyText,
    sendingReply,
    searchQuery,
    setSearchQuery,
    chatEndRef,
    currentUserIdentity,
    handleCreateQuery,
    handleSendReply,
    handleUpdateStatus,
  } = useApplicationQuery({ open, applicationId, customerDetails, onRefresh });

  const isFinalApproved = Boolean(customerDetails?.isFinalApproved);

  const getTicketMessages = (ticket) => {
    if (!ticket) return [];
    if (Array.isArray(ticket.chatMessages) && ticket.chatMessages.length > 0) {
      return ticket.chatMessages;
    }
    return parseChatMessages(
      ticket.chats || ticket.comments || ticket.description || ticket.message
    );
  };

  const getRaisedBy = (ticket) => {
    if (ticket?.raisedBy?.name) return ticket.raisedBy;
    const msgs = getTicketMessages(ticket);
    if (msgs.length > 0) {
      return {
        name: msgs[0].senderName,
        role: msgs[0].role,
        pfId: msgs[0].pfId,
        office: msgs[0].office,
        designation: msgs[0].designation,
        timestamp: msgs[0].timestamp,
      };
    }
    return null;
  };

  const activeMessages = getTicketMessages(selectedQuery);
  const activeRaisedBy = getRaisedBy(selectedQuery);

  return (
    <DialogWithHeader
      open={open}
      onClose={onClose}
      maxWidth="md"
      headerText="Application Queries & Clarifications"
      subtitle={customerDetails?.customerName ? `Customer: ${customerDetails.customerName}` : 'Merchant Queries & Escalations'}
      icon={QuestionAnswerRounded}
      appId={applicationId}
      PaperProps={{
        sx: { minHeight: '560px', maxHeight: '88vh' },
      }}
      contentSx={{ p: 2.5, display: 'flex', flexDirection: 'column' }}
      actionsSx={{ p: 1.5, px: 2.5, bgcolor: '#ffffff' }}
      actions={
        <Button variant="outlined" color="inherit" onClick={onClose} sx={{ textTransform: 'none', fontWeight: 700 }}>
          Close
        </Button>
      }
    >
      {/* ── View 1: New Query Creation Form ── */}
      {activeTab === 'create' ? (
        <Box sx={{ width: '100%', overflowY: 'auto' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <IconButton size="small" onClick={() => setActiveTab('list')}>
              <ArrowBackRounded fontSize="small" />
            </IconButton>
            <Typography variant="subtitle1" fontWeight={700}>
              Raise New Clarification / Query
            </Typography>
          </Box>

          {/* Authenticated Sender Banner */}
          <Paper
            elevation={0}
            sx={{
              mb: 2,
              px: 1.5,
              py: 1,
              borderRadius: '8px',
              bgcolor: '#f1f5f9',
              border: '1px solid #e2e8f0',
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              flexWrap: 'wrap',
            }}
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                fontSize: '11.5px',
                fontWeight: 700,
                bgcolor: getRoleColor(currentUserIdentity.role),
              }}
            >
              {getInitials(currentUserIdentity.name)}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.15 }}>
                Raising query as:
              </Typography>
              <Typography variant="body2" fontWeight={700} color="#0f172a" sx={{ fontSize: '12.5px', lineHeight: 1.25 }}>
                {formatIdentitySummary(currentUserIdentity)}
              </Typography>
            </Box>
          </Paper>

          <Stack spacing={2}>
            <TextField
              label="Query Subject / Title"
              placeholder="e.g. Bank Account Validation mismatch in Branch records"
              fullWidth
              size="small"
              required
              value={newSubject}
              onChange={(e) => setNewSubject(e.target.value)}
            />

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <FormControl fullWidth size="small">
                <InputLabel id="query-target-office-label">Target Hierarchy Office</InputLabel>
                <Select
                  labelId="query-target-office-label"
                  id="query-target-office"
                  name="targetOffice"
                  value={newTargetOffice}
                  label="Target Hierarchy Office"
                  onChange={(e) => setNewTargetOffice(e.target.value)}
                >
                  {OFFICES.map((o) => (
                    <MenuItem key={o.value} value={o.value}>
                      {o.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth size="small">
                <InputLabel id="query-priority-label">Priority</InputLabel>
                <Select
                  labelId="query-priority-label"
                  id="query-priority"
                  name="priority"
                  value={newPriority}
                  label="Priority"
                  onChange={(e) => setNewPriority(e.target.value)}
                >
                  {PRIORITIES.map((p) => (
                    <MenuItem key={p} value={p}>
                      {p}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>

            <TextField
              label="Detailed Query Description"
              placeholder="Type details regarding the required clarification or missing documents..."
              fullWidth
              multiline
              rows={4}
              required
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
            />

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5, mt: 1 }}>
              <Button onClick={() => setActiveTab('list')} color="inherit" sx={{ textTransform: 'none' }}>
                Cancel
              </Button>
              <Button
                variant="contained"
                onClick={handleCreateQuery}
                disabled={submittingQuery || !newSubject.trim() || !newMessage.trim()}
                sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '8px', px: 3 }}
              >
                {submittingQuery ? 'Submitting...' : 'Submit Query'}
              </Button>
            </Box>
          </Stack>
        </Box>
      ) : selectedQuery ? (
        /* ── View 2: Active Chat Thread View ── */
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* Thread Header */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 1.5, mb: 1.5, pb: 1.2, borderBottom: '1px solid #e2e8f0', flexWrap: 'wrap' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, flex: 1, minWidth: 220 }}>
              <IconButton size="small" onClick={() => setSelectedQuery(null)} sx={{ mt: 0.2 }}>
                <ArrowBackRounded fontSize="small" />
              </IconButton>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                  #{selectedQuery.ticketId || selectedQuery.id} &bull; {selectedQuery.subject || selectedQuery.ticketName}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
                  Target: <b>{selectedQuery.targetOffice || 'BO'}</b> &bull; Priority: <b>{selectedQuery.priority || 'Medium'}</b> &bull; Created: {formatDateAndTime(selectedQuery.createdAt || selectedQuery.created_at)}
                </Typography>
                {activeRaisedBy && (
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" sx={{ mt: 0.4 }}>
                    <Typography variant="caption" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, color: '#334155', fontWeight: 600 }}>
                      <PersonOutlineRounded sx={{ fontSize: 13 }} />
                      Raised by: <b>{activeRaisedBy.name}</b>
                    </Typography>
                    {activeRaisedBy.role && (
                      <Chip
                        label={activeRaisedBy.role}
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: '10px',
                          fontWeight: 700,
                          bgcolor: getRoleColor(activeRaisedBy.role),
                          color: '#ffffff',
                        }}
                      />
                    )}
                    {/* {activeRaisedBy.pfId && (
                      <Typography variant="caption" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, color: '#475569' }}>
                        <BadgeRounded sx={{ fontSize: 13 }} />
                        PF: {activeRaisedBy.pfId}
                      </Typography>
                    )} */}
                    {/* {activeRaisedBy.office && (
                      <Typography variant="caption" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.3, color: '#475569' }}>
                        <BusinessRounded sx={{ fontSize: 13 }} />
                        {activeRaisedBy.office}
                      </Typography>
                    )} */}
                    {activeRaisedBy.designation && activeRaisedBy.designation.toLowerCase() !== 'officer' && (
                      <Typography variant="caption" sx={{ color: '#64748b' }}>
                        &bull; {activeRaisedBy.designation}
                      </Typography>
                    )}
                    {/* {selectedQuery.isReadByTarget && selectedQuery.readByName && (
                      <Typography variant="caption" sx={{ color: '#15803d', fontWeight: 600, display: 'block', width: '100%' }}>
                        ✓ Viewed by {selectedQuery.readByName}
                      </Typography>
                    )} */}
                  </Stack>
                )}
              </Box>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
              <Chip
                label={selectedQuery.status || 'Open'}
                size="small"
                color={selectedQuery.status === 'Resolved' ? 'success' : 'warning'}
                sx={{ fontWeight: 700, fontSize: '11px' }}
              />
              {selectedQuery.status !== 'Resolved' && (
                <Button
                  size="small"
                  variant="outlined"
                  color="success"
                  startIcon={<CheckCircleOutline sx={{ fontSize: 15 }} />}
                  onClick={() => handleUpdateStatus('Resolved')}
                  sx={{ textTransform: 'none', fontSize: '11px', fontWeight: 700 }}
                >
                  Mark Resolved
                </Button>
              )}
            </Box>
          </Box>

          {/* Chat Messages */}
          <Box sx={{ flex: 1, minHeight: 240, maxHeight: 340, overflowY: 'auto', p: 1.5, bgcolor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0', mb: 1.5 }}>
            <Stack spacing={1.5}>
              {activeMessages.map((msg, idx) => {
                const isMe = isMessageFromCurrentUser(msg, currentUserIdentity);
                const roleBg = getRoleColor(msg.role);
                const detailParts = [
                  msg.pfId ? `PF: ${msg.pfId}` : '',
                  msg.office || '',
                  msg.designation || '',
                ].filter(Boolean);

                return (
                  <Box
                    key={idx}
                    sx={{
                      display: 'flex',
                      flexDirection: isMe ? 'row-reverse' : 'row',
                      alignItems: 'flex-start',
                      gap: 1,
                    }}
                  >
                    <Avatar
                      sx={{
                        width: 30,
                        height: 30,
                        fontSize: '11px',
                        fontWeight: 700,
                        bgcolor: isMe ? '#0E4F8D' : roleBg,
                        mt: 0.3,
                        flexShrink: 0,
                      }}
                    >
                      {getInitials(msg.senderName || msg.sender)}
                    </Avatar>

                    <Box
                      sx={{
                        maxWidth: '78%',
                        minWidth: 200,
                        bgcolor: isMe ? '#0E4F8D' : '#ffffff',
                        color: isMe ? '#ffffff' : 'text.primary',
                        p: 1.4,
                        borderRadius: isMe ? '12px 2px 12px 12px' : '2px 12px 12px 12px',
                        boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                        border: isMe ? 'none' : '1px solid #e2e8f0',
                      }}
                    >
                      {/* Sender Name + Role Badge */}
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', mb: detailParts.length > 0 ? 0.25 : 0.5 }}>
                        <Stack direction="row" spacing={0.7} alignItems="center">
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 800,
                              fontSize: '11.5px',
                              color: isMe ? '#ffffff' : '#0f172a',
                            }}
                          >
                            {msg.senderName || msg.sender}
                          </Typography>
                          {msg.role && (
                            <Chip
                              label={msg.role}
                              size="small"
                              sx={{
                                height: 16,
                                fontSize: '9.5px',
                                fontWeight: 700,
                                bgcolor: isMe ? 'rgba(255,255,255,0.22)' : `${roleBg}1A`,
                                color: isMe ? '#ffffff' : roleBg,
                                '& .MuiChip-label': { px: 0.7 },
                              }}
                            />
                          )}
                        </Stack>
                        {isMe && (
                          <Typography variant="caption" sx={{ fontSize: '9.5px', color: 'rgba(255,255,255,0.75)', fontWeight: 600 }}>
                            You
                          </Typography>
                        )}
                      </Box>

                      {/* Sender Details Row: PF ID • Office • Designation */}
                      {detailParts.length > 0 && (
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            mb: 0.6,
                            fontSize: '10.5px',
                            color: isMe ? 'rgba(255,255,255,0.82)' : '#64748b',
                            borderBottom: isMe ? '1px solid rgba(255,255,255,0.16)' : '1px solid #f1f5f9',
                            pb: 0.45,
                          }}
                        >
                          {detailParts.join(' • ')}
                        </Typography>
                      )}

                      {/* Message Content */}
                      <Typography variant="body2" sx={{ fontSize: '12.5px', lineHeight: 1.45, whiteSpace: 'pre-line', wordBreak: 'break-word' }}>
                        {msg.text}
                      </Typography>

                      {/* Message Timestamp */}
                      {msg.timestamp && (
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 0.35, mt: 0.6 }}>
                          <AccessTimeRounded sx={{ fontSize: 11, opacity: 0.7 }} />
                          <Typography variant="caption" sx={{ fontSize: '10px', opacity: 0.78 }}>
                            {msg.timestamp}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                  </Box>
                );
              })}
              <div ref={chatEndRef} />
            </Stack>
          </Box>

          {/* Reply Input Box */}
          <Typography variant="caption" color="text.secondary" sx={{ mb: 0.5, fontSize: '10.5px' }}>
            Replying as: <b>{formatIdentitySummary(currentUserIdentity)}</b>
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <TextField
              fullWidth
              size="small"
              placeholder="Type your response or clarification here..."
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendReply();
                }
              }}
            />
            <Button
              variant="contained"
              color="primary"
              endIcon={<SendRounded />}
              disabled={sendingReply || !replyText.trim()}
              onClick={handleSendReply}
              sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '8px', px: 2.5, whiteSpace: 'nowrap' }}
            >
              Send
            </Button>
          </Box>
        </Box>
      ) : (
        /* ── View 3: Full Query Tickets List ── */
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
          {/* Search and Raise Query Bar */}
          <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
            <TextField
              size="small"
              fullWidth
              placeholder="Search queries by ID, subject, sender name, PF ID, or message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: <SearchRounded sx={{ color: 'text.secondary', mr: 0.8, fontSize: 18 }} />,
              }}
            />
            {!isFinalApproved && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddCircleOutlineRounded />}
                onClick={() => setActiveTab('create')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  borderRadius: '8px',
                  px: 2.5,
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                + Raise New Query
              </Button>
            )}
          </Box>

          {/* Queries List */}
          {loading ? (
            <Box display="flex" justifyContent="center" alignItems="center" py={6}>
              <CircularProgress size={28} />
            </Box>
          ) : filteredQueries.length === 0 ? (
            <Paper
              elevation={0}
              sx={{
                p: 4,
                textAlign: 'center',
                borderRadius: '12px',
                bgcolor: '#f8fafc',
                border: '1.5px dashed #cbd5e1',
              }}
            >
              <QuestionAnswerRounded sx={{ fontSize: 40, color: '#94a3b8', mb: 1 }} />
              <Typography variant="subtitle1" fontWeight={700} color="#475569" gutterBottom>
                {searchQuery ? 'No queries match your search' : 'No queries found'}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2, maxWidth: 460, mx: 'auto', fontSize: '12.5px' }}>
                Need clarification regarding merchant documents, turn-over projections, or quotes? Raise a query directly.
              </Typography>
              {!isFinalApproved && (
                <Button
                  variant="contained"
                  size="small"
                  startIcon={<AddCircleOutlineRounded />}
                  onClick={() => setActiveTab('create')}
                  sx={{ textTransform: 'none', fontWeight: 700, borderRadius: '8px' }}
                >
                  Raise First Query
                </Button>
              )}
            </Paper>
          ) : (
            <Stack spacing={1.5}>
              {filteredQueries.map((ticket) => {
                const isResolved = ticket.status === 'Resolved' || ticket.status === 'Closed';
                const raisedBy = getRaisedBy(ticket);
                const msgCount = ticket.messageCount ?? getTicketMessages(ticket).length;
                const myRoleNorm = String(currentUserIdentity?.role || '').toUpperCase().trim() === 'ADMIN'
                  ? 'CO'
                  : String(currentUserIdentity?.role || '').toUpperCase().trim();
                const pendingRoleNorm = String(ticket.pendingForRole || ticket.targetOffice || '').toUpperCase().trim() === 'ADMIN'
                  ? 'CO'
                  : String(ticket.pendingForRole || ticket.targetOffice || '').toUpperCase().trim();
                const isUnreadForMe = !isResolved && !ticket.isReadByTarget && Boolean(pendingRoleNorm) && pendingRoleNorm === myRoleNorm;
                const previewText =
                  ticket.description || ticket.message || ticket.chats || ticket.comments || 'No description provided.';

                return (
                  <Paper
                    key={ticket.ticketId || ticket.id}
                    elevation={0}
                    onClick={() => handleSelectQuery(ticket)}
                    sx={{
                      p: 1.8,
                      borderRadius: '10px',
                      bgcolor: isUnreadForMe ? '#fff7ed' : '#ffffff',
                      border: '1.5px solid',
                      borderColor: isUnreadForMe ? '#ea580c' : isResolved ? '#86efac' : '#e2e8f0',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                      '&:hover': {
                        borderColor: 'primary.main',
                        boxShadow: '0 4px 12px rgba(14, 79, 141, 0.08)',
                        transform: 'translateY(-1px)',
                      },
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1.5} mb={0.5}>
                      <Box sx={{ minWidth: 0 }}>
                        <Stack direction="row" spacing={0.8} alignItems="center" flexWrap="wrap">
                          <Typography variant="subtitle2" fontWeight={800} color="primary.main">
                            #{ticket.ticketId || ticket.id} &bull; {ticket.subject || ticket.ticketName}
                          </Typography>
                          {isUnreadForMe && (
                            <Chip
                              label="New • Unread"
                              size="small"
                              color="error"
                              sx={{ height: 18, fontSize: '9.5px', fontWeight: 800 }}
                            />
                          )}
                        </Stack>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            mt: 0.25,
                          }}
                        >
                          {previewText}
                        </Typography>
                      </Box>

                      <Stack direction="row" spacing={0.8} alignItems="center" flexShrink={0}>
                        <Chip
                          label={ticket.priority || 'Medium'}
                          size="small"
                          color={ticket.priority === 'Urgent' || ticket.priority === 'High' ? 'error' : 'primary'}
                          sx={{ fontWeight: 700, fontSize: '10.5px', height: 20 }}
                        />
                        <Chip
                          label={ticket.status || 'Open'}
                          size="small"
                          color={isResolved ? 'success' : 'warning'}
                          sx={{ fontWeight: 700, fontSize: '10.5px', height: 20 }}
                        />
                      </Stack>
                    </Box>

                    {/* Raised By Sender Details */}
                    {raisedBy && (
                      <Stack
                        direction="row"
                        spacing={0.8}
                        alignItems="center"
                        flexWrap="wrap"
                        sx={{ mt: 0.7, mb: 0.4 }}
                      >
                        <Avatar
                          sx={{
                            width: 22,
                            height: 22,
                            fontSize: '9.5px',
                            fontWeight: 700,
                            bgcolor: getRoleColor(raisedBy.role),
                          }}
                        >
                          {getInitials(raisedBy.name)}
                        </Avatar>
                        <Typography variant="caption" sx={{ color: '#334155', fontSize: '11.2px' }}>
                          Raised by: <b>{raisedBy.name}</b>
                          {raisedBy.role ? ` (${raisedBy.role})` : ''}
                          {raisedBy.pfId ? ` • PF: ${raisedBy.pfId}` : ''}
                          {raisedBy.office ? ` • ${raisedBy.office}` : ''}
                        </Typography>
                      </Stack>
                    )}

                    <Divider sx={{ my: 0.8 }} />

                    <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                      <Typography variant="caption" color="text.secondary">
                        Target: <b>{ticket.targetOffice || 'BO'}</b> &bull; Updated: {formatDateAndTime(ticket.createdAt || ticket.created_at)}
                        {msgCount > 0 ? ` • ${msgCount} ${msgCount === 1 ? 'message' : 'messages'}` : ''}
                      </Typography>

                      <Button
                        size="small"
                        endIcon={<ChatBubbleOutlineRounded sx={{ fontSize: 14 }} />}
                        sx={{ textTransform: 'none', fontWeight: 700, fontSize: '11.5px', color: 'primary.main' }}
                      >
                        Open Chat & Replies &rarr;
                      </Button>
                    </Box>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Box>
      )}
    </DialogWithHeader>
  );
};

ApplicationQueryModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  applicationId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  customerDetails: PropTypes.object,
  onRefresh: PropTypes.func,
};

export default ApplicationQueryModal;

