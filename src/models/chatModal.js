const mongoose = require('mongoose');
const { Schema } = mongoose;

/**
 * Message Schema - Individual messages within a chat
 */
const messageSchema = new Schema({
  // User who sent the message
  sender: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // User who receives the message
  receiver: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Message content
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true
  },

  // Optional image attachment (Cloudinary URL)
  image: {
    type: String,
    validate: {
      validator: function (v) {
        return !v || /^https:\/\/res\.cloudinary\.com\/[^ "]+$/.test(v);
      },
      message: props => `${props.value} is not a valid Cloudinary URL!`
    }
  },

  // Timestamps
  time: {
    type: Date,
    default: Date.now
  },
}, {
  timestamps: true
});

/**
 * Chat Schema - represents a conversation between users
 */
const chatSchema = new Schema({
  // Users participating in this chat (typically 2)
  users: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],

  // All messages in this chat
  messages: [messageSchema],

  // The last message for preview purposes
  lastMessage: {
    content: String,
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    time: {
      type: Date
    }
  },

  // The rental property this chat is about
  rentalProperty: {
    type: Schema.Types.ObjectId,
    ref: 'RentalProperty'
  },

  starred: [
    {
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      isStarred: {
        type: Boolean,
        default: false
      }
    }
  ],

  // Track unread messages for each user
  unreadMessages: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    count: {
      type: Number,
      default: 0
    }
  }],
}
  , {
    timestamps: true // Adds createdAt and updatedAt fields
  });

// Add indexes for faster queries
chatSchema.index({ users: 1 });
chatSchema.index({ rentalProperty: 1 });
chatSchema.index({ updatedAt: -1 });

// Helper method to add a message to the chat
chatSchema.methods.addMessage = async function (senderId, receiverId, content, image = null) {
  // Create new message
  const newMessage = {
    sender: senderId,
    receiver: receiverId,
    content,
    image,
    time: new Date()
  };

  // Add message to chat
  this.messages.push(newMessage);

  // Update last message
  this.lastMessage = {
    content,
    sender: senderId,
    time: new Date()
  };

  // Increment unread count for receiver
  const receiverUnread = this.unreadMessages.find(
    um => um.user.toString() === receiverId.toString()
  );

  if (receiverUnread) {
    receiverUnread.count += 1;
  } else {
    this.unreadMessages.push({
      user: receiverId,
      count: 1
    });
  }

  // Save the chat
  return this.save();
};

// Method to mark messages as read for a user
chatSchema.methods.markAsRead = async function (userId) {
  // Find user's unread messages entry
  const userUnread = this.unreadMessages.find(
    um => um.user.toString() === userId.toString()
  );

  // Reset unread count to 0
  if (userUnread) {
    userUnread.count = 0;
  }

  return this.save();
};

// Create the model
const Chat = mongoose.model('Chat', chatSchema);

module.exports = Chat;