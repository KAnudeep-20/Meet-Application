import ReplyTemplate from "../models/ReplyTemplate.js";

export const getReplies = async (req, res) => {
    try {

        const replies =
            await ReplyTemplate.find();

        res.status(200).json({
            success: true,
            count: replies.length,
            data: replies
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

export const getReplyById = async (
    req,
    res
) => {
    try {

        const reply =
            await ReplyTemplate.findById(
                req.params.id
            );

        if (!reply) {
            return res.status(404).json({
                success: false,
                message: "Reply not found"
            });
        }

        res.status(200).json({
            success: true,
            data: reply
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

export const createReply = async (
    req,
    res
) => {

    try {

        const reply =
            await ReplyTemplate.create(
                req.body
            );

        res.status(201).json({
            success: true,
            data: reply
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

export const updateReply = async (
    req,
    res
) => {

    try {

        const reply =
            await ReplyTemplate.findByIdAndUpdate(
                req.params.id,
                req.body,
                {
                    new: true,
                    runValidators: true
                }
            );

        if (!reply) {
            return res.status(404).json({
                success: false,
                message: "Reply not found"
            });
        }

        res.status(200).json({
            success: true,
            data: reply
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};

export const deleteReply = async (
    req,
    res
) => {

    try {

        const reply =
            await ReplyTemplate.findByIdAndDelete(
                req.params.id
            );

        if (!reply) {
            return res.status(404).json({
                success: false,
                message: "Reply not found"
            });
        }

        res.status(200).json({
            success: true,
            message:
                "Reply deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};