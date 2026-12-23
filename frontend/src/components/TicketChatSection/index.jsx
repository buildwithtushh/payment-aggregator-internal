import { getCurrentUserIdentity } from "&src/utils/auth";
import {
    parseChatMessages,
    formatSenderLabel,
    getInitials,
    getRoleColor,
    isMessageFromCurrentUser,
} from "&src/utils/queryChat";
import HelpdeskServices from "&src/services/helpdesk";
import SendIcon from "@mui/icons-material/Send";
import AttachFileRounded from "@mui/icons-material/AttachFileRounded";
import { Avatar, Box, Chip, IconButton, Paper, Stack, TextField, Typography, Tooltip, CircularProgress } from "@mui/material";
import applicationServices from "&src/services/applications";
import { useEffect, useRef, useState } from "react";

// Helper to render message content with clickable attachment links
const renderMessageContent = (text, isCurrentUser) => {
    if (!text) return null;
    const attachmentRegex = /\[Attachment:\s*([^\]]+)\]\(([^)]+)\)/;
    const match = text.match(attachmentRegex);
    if (!match) {
        return <Typography sx={{ fontSize: "13.5px", lineHeight: 1.45, whiteSpace: "pre-line", wordBreak: "break-word" }}>{text}</Typography>;
    }
    const cleanText = text.replace(attachmentRegex, "").trim();
    const fileName = match[1];
    const fileUrl = match[2];

    return (
        <Box>
            {cleanText && (
                <Typography sx={{ fontSize: "13.5px", lineHeight: 1.45, mb: 0.8, whiteSpace: "pre-line", wordBreak: "break-word" }}>
                    {cleanText}
                </Typography>
            )}
            <Box
                component="a"
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={fileName}
                sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.8,
                    p: "4px 10px",
                    borderRadius: "6px",
                    bgcolor: isCurrentUser ? "rgba(255,255,255,0.25)" : "#e2e8f0",
                    color: isCurrentUser ? "#ffffff" : "#0f172a",
                    textDecoration: "none",
                    fontSize: "12px",
                    fontWeight: 600,
                    "&:hover": {
                        textDecoration: "underline",
                        bgcolor: isCurrentUser ? "rgba(255,255,255,0.35)" : "#cbd5e1",
                    },
                }}
            >
                {fileName}
            </Box>
        </Box>
    );
};

const convertToPipeString = (messages) => {
    return messages
        .filter((m) => (m.sender || m.senderLabel) && (m.text || m.msg))
        .map((m) => `${m.sender || m.senderLabel}: ${m.text || m.msg}`)
        .join(" | ");
};

const TicketChatSection = ({ ticketData, openMessegner }) => {
    const { chats, comments, id: ticketId } = ticketData || {};
    const rawChatString = chats || comments || "";
    const currentUserIdentity = getCurrentUserIdentity();
    const [messages, setMessages] = useState([]);
    const [msg, setMsg] = useState("");
    const [uploadingFile, setUploadingFile] = useState(false);
    const fileInputRef = useRef(null);
    const chatEndRef = useRef(null);

    useEffect(() => {
        if (chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const handleFileAttach = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setUploadingFile(true);
        try {
            const uploaded = await applicationServices.uploadAttachmentFile(file);
            if (uploaded?.url) {
                setMsg((prev) => (prev ? `${prev} [Attachment: ${uploaded.name}](${uploaded.url})` : `[Attachment: ${uploaded.name}](${uploaded.url})`));
            }
        } catch (err) {
            console.error("Attachment upload failed:", err);
        } finally {
            setUploadingFile(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    };

    // Send Message with full sender identity & timestamp
    const sendMessage = async () => {
        if (!msg.trim() || !ticketId) return;

        const identity = getCurrentUserIdentity();
        const senderHeader = formatSenderLabel(identity, true);
        const formatted = {
            sender: senderHeader,
            senderLabel: senderHeader,
            senderName: identity.name,
            role: identity.role,
            pfId: identity.pfId,
            office: identity.office,
            designation: identity.designation,
            timestamp: new Date().toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            }),
            text: msg.trim(),
            msg: msg.trim(),
        };

        const updatedMessages = [...messages, formatted];
        const pipeString = convertToPipeString(updatedMessages);

        try {
            const res = await HelpdeskServices.addTicketComment(ticketId, {
                comment: msg.trim(),
                senderLabel: senderHeader,
                senderName: identity.name,
                senderRole: identity.role,
                senderId: identity.pfId,
            });
            const serverMessages = res?.data?.chatMessages;
            setMessages(Array.isArray(serverMessages) && serverMessages.length > 0 ? serverMessages : updatedMessages);
        } catch {
            await HelpdeskServices.updateHelpdesk(ticketId, { chats: pipeString });
            setMessages(updatedMessages);
        }

        setMsg("");
    };

    useEffect(() => {
        if (openMessegner) {
            const parsedMessages = Array.isArray(ticketData?.chatMessages) && ticketData.chatMessages.length > 0
                ? ticketData.chatMessages
                : parseChatMessages(rawChatString);
            setMessages(parsedMessages);
        } else {
            setMessages([]);
        }
    }, [rawChatString, ticketData?.chatMessages, openMessegner]);

    return (
        <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            {/* HIDDEN FILE INPUT */}
            <input
                type="file"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleFileAttach}
                accept=".pdf,.png,.jpg,.jpeg,.docx,.doc,.xlsx,.xls"
            />

            {/* MESSAGE LIST */}
            <Box sx={{ flex: 1, overflowY: "auto", p: 2 }}>
                {messages.length === 0 ? (
                    <Typography
                        sx={{
                            color: "#888",
                            textAlign: "center",
                            mt: 5,
                            fontStyle: "italic",
                        }}
                    >
                        No messages yet...
                    </Typography>
                ) : (
                    messages.map((m, i) => {
                        const isCurrentUser = isMessageFromCurrentUser(m, currentUserIdentity);
                        const roleBg = getRoleColor(m.role);
                        const detailParts = [
                            m.pfId ? `PF: ${m.pfId}` : "",
                            m.office || "",
                            m.designation || "",
                        ].filter(Boolean);

                        return (
                            <Box
                                key={i}
                                sx={{
                                    display: "flex",
                                    flexDirection: isCurrentUser ? "row-reverse" : "row",
                                    alignItems: "flex-start",
                                    gap: 1,
                                    mb: 1.5,
                                }}
                            >
                                <Avatar
                                    sx={{
                                        width: 30,
                                        height: 30,
                                        fontSize: "11px",
                                        fontWeight: 700,
                                        bgcolor: isCurrentUser ? "#176FC1" : roleBg,
                                        mt: 0.3,
                                        flexShrink: 0,
                                    }}
                                >
                                    {getInitials(m.senderName || m.senderLabel)}
                                </Avatar>

                                <Paper
                                    elevation={1}
                                    sx={{
                                        px: 2,
                                        py: 1.3,
                                        borderRadius: isCurrentUser ? "12px 2px 12px 12px" : "2px 12px 12px 12px",
                                        maxWidth: "78%",
                                        minWidth: 190,
                                        bgcolor: isCurrentUser ? "#176FC1" : "#f1f5f9",
                                        color: isCurrentUser ? "white" : "#0f172a",
                                        border: isCurrentUser ? "none" : "1px solid #e2e8f0",
                                    }}
                                >
                                    <Stack direction="row" spacing={0.7} alignItems="center" sx={{ mb: detailParts.length > 0 ? 0.25 : 0.5 }}>
                                        <Typography variant="caption" sx={{ fontWeight: 800, fontSize: "11.5px" }}>
                                            {m.senderName || m.senderLabel}
                                        </Typography>
                                        {m.role && (
                                            <Chip
                                                label={m.role}
                                                size="small"
                                                sx={{
                                                    height: 16,
                                                    fontSize: "9.5px",
                                                    fontWeight: 700,
                                                    bgcolor: isCurrentUser ? "rgba(255,255,255,0.22)" : `${roleBg}1A`,
                                                    color: isCurrentUser ? "#ffffff" : roleBg,
                                                    "& .MuiChip-label": { px: 0.7 },
                                                }}
                                            />
                                        )}
                                    </Stack>

                                    {detailParts.length > 0 && (
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                display: "block",
                                                mb: 0.5,
                                                fontSize: "10.5px",
                                                opacity: isCurrentUser ? 0.85 : 0.7,
                                            }}
                                        >
                                            {detailParts.join(" • ")}
                                        </Typography>
                                    )}

                                    {renderMessageContent(m.text || m.msg, isCurrentUser)}

                                    {m.timestamp && (
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                display: "block",
                                                mt: 0.5,
                                                opacity: 0.75,
                                                fontSize: "10px",
                                                textAlign: "right",
                                            }}
                                        >
                                            {m.timestamp}
                                        </Typography>
                                    )}
                                </Paper>
                            </Box>
                        );
                    })
                )}

                <div ref={chatEndRef}></div>
            </Box>

            {/* INPUT BOX */}
            <Box
                sx={{
                    display: "flex",
                    gap: 1,
                    alignItems: "center",
                    borderTop: "1px solid #e0e0e0",
                    pt: 1.2,
                }}
            >
                <Tooltip title="Attach File / Screenshot">
                    <IconButton
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingFile}
                        sx={{ color: "#64748b" }}
                    >
                        {uploadingFile ? <CircularProgress size={20} /> : <AttachFileRounded />}
                    </IconButton>
                </Tooltip>

                <TextField
                    fullWidth
                    size="small"
                    placeholder="Write a message..."
                    value={msg}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            sendMessage();
                        }
                    }}
                    onChange={(e) => setMsg(e.target.value)}
                    sx={{
                        "& .MuiOutlinedInput-root": {
                            borderRadius: "20px",
                        },
                    }}
                />

                <IconButton
                    onClick={sendMessage}
                    disabled={!msg.trim()}
                    color="primary"
                    sx={{
                        bgcolor: "#176FC1",
                        color: "white",
                        "&:hover": { bgcolor: "#0E4F8D" },
                        "&.Mui-disabled": { bgcolor: "#cbd5e1", color: "#94a3b8" },
                    }}
                >
                    <SendIcon />
                </IconButton>
            </Box>
        </Box>
    );
};

export { TicketChatSection };
export default TicketChatSection;
