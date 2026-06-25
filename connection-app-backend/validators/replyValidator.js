import { body } from "express-validator";

export const createReplyValidation = [
    body("trigger").notEmpty(),
    body("reply").notEmpty()
];