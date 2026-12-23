/**
 * Shared utilities for formatting and parsing application query / helpdesk chat messages
 * with full sender identity (Name, Role, PF ID, Office/Branch, Designation, Timestamp).
 * Fully backward-compatible with legacy `Name (ROLE): text` and `Branch: text` entries.
 */

const ROLE_COLOR_MAP = {
  CO: '#0E4F8D',
  ADMIN: '#0E4F8D',
  ZO: '#6D28D9',
  RO: '#0F766E',
  BO: '#B45309',
};

export const getRoleColor = (role) => {
  const key = String(role || '').toUpperCase().trim();
  return ROLE_COLOR_MAP[key] || '#475569';
};

export const getRoleFullLabel = (role) => {
  switch (String(role || '').toUpperCase().trim()) {
    case 'CO':
      return 'Central Office';
    case 'ADMIN':
      return 'Admin';
    case 'ZO':
      return 'Zonal Office';
    case 'RO':
      return 'Regional Office';
    case 'BO':
      return 'Branch Office';
    default:
      return role || 'Official';
  }
};

export const getInitials = (name) => {
  const clean = String(name || '')
    .replace(/\(.*?\)/g, '')
    .trim();
  if (!clean) return 'U';
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const cleanMetaToken = (val) =>
  String(val || '')
    .replace(/[|•:]/g, ' ')
    .replace(/[()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

export const formatChatTimestamp = (date = new Date()) => {
  try {
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return '';
  }
};

/**
 * Formats a human-readable, parseable sender header:
 * `Name (ROLE • PF: 145538 • Office • Designation • 23 Dec 2026, 11:16 AM)`
 */
export const formatSenderLabel = (identity = {}, includeTimestamp = false) => {
  const safeName = String(identity.name || 'Bank Officer')
    .replace(/[|:]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const metaParts = [];
  if (identity.role) metaParts.push(String(identity.role).toUpperCase().trim());
  if (identity.pfId && String(identity.pfId).toLowerCase() !== 'user') {
    metaParts.push(`PF: ${cleanMetaToken(identity.pfId)}`);
  }
  if (identity.office) metaParts.push(cleanMetaToken(identity.office));
  if (
    identity.designation &&
    cleanMetaToken(identity.designation).toLowerCase() !== 'officer'
  ) {
    metaParts.push(cleanMetaToken(identity.designation));
  }
  if (includeTimestamp) {
    const ts = identity.timestamp || formatChatTimestamp();
    if (ts) metaParts.push(ts);
  }

  return metaParts.length > 0 ? `${safeName} (${metaParts.join(' • ')})` : safeName;
};

/**
 * Parses a metadata string inside `(...)` such as
 * `BO • PF: 145541 • Mumbai Main Branch • Manager • 23 Dec 2026, 11:16 AM`.
 */
const parseMetaParts = (metaStr = '') => {
  const parts = String(metaStr)
    .split('•')
    .map((p) => p.trim())
    .filter(Boolean);

  let role = '';
  let pfId = '';
  let office = '';
  let designation = '';
  let timestamp = '';

  const timestampRegex = /\b\d{1,2}\s+[A-Za-z]{3}\s+\d{4}\b|\b\d{4}-\d{2}-\d{2}\b/;

  parts.forEach((part, idx) => {
    if (idx === 0 && /^(BO|RO|ZO|CO|ADMIN|USER)$/i.test(part)) {
      role = part.toUpperCase();
      return;
    }
    const pfMatch = part.match(/^PF\s*:?\s*(.+)$/i);
    if (pfMatch) {
      pfId = pfMatch[1].trim();
      return;
    }
    if (timestampRegex.test(part)) {
      timestamp = part;
      return;
    }
    if (!office) {
      office = part;
    } else if (!designation) {
      designation = part;
    } else {
      designation = `${designation} - ${part}`;
    }
  });

  return { role, pfId, office, designation, timestamp };
};

/**
 * Parses pipe-delimited `chats` string into rich message objects.
 * Supports:
 * - Rich format: `Name (ROLE • PF: 123 • Branch • Designation • 23 Dec 2026, 11:16 AM): msg`
 * - Legacy paren format: `BO Official (BO): msg`
 * - Legacy prefix format: `Branch: msg`, `CO: msg`, `Central Office: msg`
 */
export const parseChatMessages = (chatStr) => {
  if (!chatStr || typeof chatStr !== 'string') return [];

  return chatStr
    .split('|')
    .map((seg) => seg.trim())
    .filter(Boolean)
    .map((seg) => {
      // Rich or paren format: Name (metadata...): message
      const parenMatch = seg.match(/^([^:\n]+?)\s*\(([^)]+)\)\s*:\s*([\s\S]*)$/);
      if (parenMatch) {
        const senderName = parenMatch[1].trim();
        const rawMeta = parenMatch[2].trim();
        const text = parenMatch[3].trim();
        const meta = parseMetaParts(rawMeta);
        return {
          sender: `${senderName} (${rawMeta})`,
          senderLabel: `${senderName} (${rawMeta})`,
          senderName,
          role: meta.role || 'USER',
          pfId: meta.pfId,
          office: meta.office,
          designation: meta.designation,
          timestamp: meta.timestamp,
          text,
          msg: text,
        };
      }

      // Legacy plain prefix format
      if (seg.startsWith('Branch:')) {
        const text = seg.slice('Branch:'.length).trim();
        return {
          sender: 'Branch Office',
          senderLabel: 'Branch Office',
          senderName: 'Branch Office',
          role: 'BO',
          pfId: '',
          office: 'Branch Office',
          designation: '',
          timestamp: '',
          text,
          msg: text,
        };
      }

      if (seg.startsWith('CO:') || seg.startsWith('Central Office:')) {
        const text = seg.replace(/^(CO|Central Office):/, '').trim();
        return {
          sender: 'Central Office',
          senderLabel: 'Central Office',
          senderName: 'Central Office',
          role: 'CO',
          pfId: '',
          office: 'Central Office',
          designation: '',
          timestamp: '',
          text,
          msg: text,
        };
      }

      const colonIdx = seg.indexOf(':');
      if (colonIdx === -1) {
        return {
          sender: 'Official',
          senderLabel: 'Official',
          senderName: 'Official',
          role: '',
          pfId: '',
          office: '',
          designation: '',
          timestamp: '',
          text: seg,
          msg: seg,
        };
      }

      const rawSender = seg.slice(0, colonIdx).trim() || 'Official';
      const text = seg.slice(colonIdx + 1).trim();
      const roleGuess = /^(BO|RO|ZO|CO|ADMIN)$/i.test(rawSender)
        ? rawSender.toUpperCase()
        : '';

      return {
        sender: rawSender,
        senderLabel: roleGuess ? getRoleFullLabel(roleGuess) : rawSender,
        senderName: roleGuess ? getRoleFullLabel(roleGuess) : rawSender,
        role: roleGuess,
        pfId: '',
        office: '',
        designation: '',
        timestamp: '',
        text,
        msg: text,
      };
    });
};

/**
 * Formats a compact one-line summary of sender identity for captions / headers.
 */
export const formatIdentitySummary = (identity = {}) => {
  const details = [];
  if (identity.role) details.push(String(identity.role).toUpperCase());
  if (identity.pfId) details.push(`PF: ${identity.pfId}`);
  if (identity.office) details.push(identity.office);
  if (identity.designation && identity.designation.toLowerCase() !== 'officer') {
    details.push(identity.designation);
  }
  const name = identity.name || identity.senderName || 'Bank Officer';
  return details.length > 0 ? `${name} (${details.join(' • ')})` : name;
};

/**
 * Accurately determines whether a parsed message was sent by the current logged-in user.
 * Prefers exact PF ID match so two different officers with the same role aren't confused.
 */
export const isMessageFromCurrentUser = (message, currentIdentity = {}) => {
  if (!message) return false;
  const msgPf = String(message.pfId || '').trim().toLowerCase();
  const curPf = String(currentIdentity.pfId || '').trim().toLowerCase();
  if (msgPf && curPf) {
    return msgPf === curPf;
  }

  const msgName = String(message.senderName || message.sender || '').trim().toLowerCase();
  const curName = String(currentIdentity.name || '').trim().toLowerCase();
  if (curName && msgName && (msgName === curName || msgName.includes(curName))) {
    return true;
  }

  const msgRole = String(message.role || '').trim().toUpperCase();
  const curRole = String(currentIdentity.role || '').trim().toUpperCase();
  if (!msgPf && msgRole && curRole && msgName.includes('official')) {
    return msgRole === curRole;
  }
  return false;
};
