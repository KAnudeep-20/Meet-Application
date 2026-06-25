import { body } from "express-validator";

export const updateUserValidation = [
    body("personalInfo.name")
        .optional()
        .isLength({ min: 2 }),

    body("personalInfo.age")
        .optional()
        .isInt({ min: 18, max: 100 }),

    body("profile_pic")
        .optional()
        .isURL(),

    body("about")
        .optional()
        .isLength({ min: 10 })
];