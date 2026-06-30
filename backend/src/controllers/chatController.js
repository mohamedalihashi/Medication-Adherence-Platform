import asyncHandler from 'express-async-handler';
import Chat from '../models/Chat.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { emitToChat, emitToUser } from '../services/socketService.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPE } from '../models/Notification.js';

// @desc    Get or create a 1:1 chat with another user
// @route   POST /api/chats
// @access  Private
export const getOrCreateChat = asyncHandler(async (req, res) => {
  const { participantId, type } = req.body;
  if (!participantId) {
    res.status(400);
    throw new Error('participantId is required');
  }

  let chat = await Chat.findOne({
    participants: { $all: [req.user._id, participantId], $size: 2 },
  }).populate('participants', '-password');

  if (!chat) {
    chat = await Chat.create({
      participants: [req.user._id, participantId],
      type: type || 'patient_doctor',
    });
    chat = await chat.populate('participants', '-password');
  }

  res.status(200).json({ success: true, data: chat });
});

// @desc    List the current user's chats
// @route   GET /api/chats
// @access  Private
export const getMyChats = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { participants: req.user._id };

  const [chats, total] = await Promise.all([
    Chat.find(filter)
      .populate('participants', '-password')
      .select('-messages')
      .skip(skip)
      .limit(limit)
      .sort({ updatedAt: -1 }),
    Chat.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(chats, total, page, limit));
});

// @desc    Get messages for a chat
// @route   GET /api/chats/:id/messages
// @access  Private
export const getMessages = asyncHandler(async (req, res) => {
  const chat = await Chat.findById(req.params.id).populate('messages.sender', 'firstName lastName role profileImage');
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }
  if (!chat.participants.some((p) => p.toString() === req.user._id.toString())) {
    res.status(403);
    throw new Error('Not authorized to view this chat');
  }
  res.status(200).json({ success: true, data: chat.messages });
});

// @desc    Send a message in a chat
// @route   POST /api/chats/:id/messages
// @access  Private
export const sendMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    res.status(400);
    throw new Error('Message content is required');
  }

  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }
  if (!chat.participants.some((p) => p.toString() === req.user._id.toString())) {
    res.status(403);
    throw new Error('Not authorized to post in this chat');
  }

  const message = {
    sender: req.user._id,
    content: content.trim(),
    attachmentUrl: req.file ? req.file.path || req.file.secure_url : undefined,
    readBy: [req.user._id],
    sentAt: new Date(),
  };

  chat.messages.push(message);
  chat.lastMessage = { content: message.content, sender: req.user._id, sentAt: message.sentAt };
  await chat.save();

  const created = chat.messages[chat.messages.length - 1];

  // Real-time delivery to the chat room and notification to the other party.
  emitToChat(chat._id.toString(), 'chat:message', { chatId: chat._id, message: created });

  const recipients = chat.participants.filter((p) => p.toString() !== req.user._id.toString());
  await Promise.all(
    recipients.map((recipientId) => {
      emitToUser(recipientId.toString(), 'chat:message', { chatId: chat._id, message: created });
      return createNotification({
        user: recipientId,
        title: 'New Message',
        message: content.trim().slice(0, 80),
        type: NOTIFICATION_TYPE.CHAT,
        data: { chatId: chat._id.toString() },
      });
    })
  );

  res.status(201).json({ success: true, message: 'Message sent', data: created });
});

// @desc    Mark all messages in a chat as read
// @route   PATCH /api/chats/:id/read
// @access  Private
export const markChatRead = asyncHandler(async (req, res) => {
  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }

  chat.messages.forEach((msg) => {
    if (!msg.readBy.some((id) => id.toString() === req.user._id.toString())) {
      msg.readBy.push(req.user._id);
    }
  });
  await chat.save();

  res.status(200).json({ success: true, message: 'Chat marked as read' });
});
