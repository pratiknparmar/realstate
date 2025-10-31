const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const authMiddleware = require('../middleware/authMiddleware');
const {upload} = require('../middleware/multer')

// All chat routes require authentication
router.use(authMiddleware);

// Get all chats for current user
router.get('/', chatController.getChats);

// Get searched chas
router.get('/search',chatController.searchChats)

router.get('/role', chatController.getChatsByRole);

router.get('/has-sent-message',chatController.hasSentMessage)

// Get unread message count for current user
router.get('/unread-count', chatController.getUnreadCount);

// Get single chat with messages
router.get('/:id', chatController.getChat);

// Start a new chat
router.post('/', chatController.startChat);

// Send message to existing chat
router.post('/:id/messages', upload.single('messageImage'), chatController.sendMessage);

// Mark chat as read
router.put('/:id/read', chatController.markAsRead);

// Star a message
router.post('/:chatId/star', chatController.starChat);

router.delete('/property/:propertyId',chatController.deleteChatsByPropertyId)



module.exports = router;