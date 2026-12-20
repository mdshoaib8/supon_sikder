import Message from "../models/Message.js";
import { parseBoolean } from "../utils/parseBoolean.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Save a visitor message from the Contact section
export const createMessage = async (req, res, next) => {
    try {
        const { name, email, subject, message } = req.body;

        if (!name || !name.trim() || !email || !email.trim() || !message || !message.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email, and message are required",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (!EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address",
            });
        }

        const savedMessage = await Message.create({
            name: name.trim(),
            email: normalizedEmail,
            subject: subject?.trim() || "Portfolio Inquiry",
            message: message.trim(),
        });

        return res.status(201).json({
            success: true,
            message: "Message sent successfully",
            data: savedMessage,
        });
    } catch (error) {
        next(error);
    }
};

// Fetch all messages (optional ?isRead=true/false filter + unreadCount)
export const getAllMessages = async (req, res, next) => {
    try {
        const { isRead } = req.query;
        const filter = {};

        if (isRead !== undefined) {
            filter.isRead = parseBoolean(isRead, false);
        }

        const [messages, unreadCount] = await Promise.all([
            Message.find(filter).sort({ createdAt: -1 }),
            Message.countDocuments({ isRead: false }),
        ]);

        return res.status(200).json({
            success: true,
            count: messages.length,
            unreadCount,
            messages,
        });
    } catch (error) {
        next(error);
    }
};

// Update read status on a message
export const markAsRead = async (req, res, next) => {
    try {
        const bodyIsRead = req.body?.isRead;
        const nextReadState =
            bodyIsRead !== undefined ? parseBoolean(bodyIsRead, true) : true;

        const updated = await Message.findByIdAndUpdate(
            req.params.id,
            { isRead: nextReadState },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Message not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Message status updated",
            data: updated,
        });
    } catch (error) {
        next(error);
    }
};

// Delete a message by ID
export const deleteMessage = async (req, res, next) => {
    try {
        const deleted = await Message.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Message not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Message deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};