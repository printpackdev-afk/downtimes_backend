import { Router } from "express";
import { verifySync } from "@node-rs/bcrypt";
import { createUser, getUserByEmail } from "../DB/nodePG/users.js";
import z from "zod";
import { eAccessGranted, emptyAndSerializedCookie, generateAndSerializeToken } from "../middlewares/cookies.js";
export const auth = Router();
// Define Zod schema for login input
const loginSchema = z.object({
    email: z.email("Invalid email format"),
    password: z.string().min(6, "Password must be at least 6 characters")
});
auth.post('/', async (req, res) => {
    try {
        // Validate request body
        const validationResult = loginSchema.safeParse(req.body);
        if (!validationResult.success) {
            return res.status(400).json({
                message: "Invalid input",
                errors: validationResult.error
            });
        }
        const { email, password } = validationResult.data;
        const emailTrimedLowercase = email.trim().toLowerCase();
        const user = await getUserByEmail(emailTrimedLowercase);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }
        if (!verifySync(password, user.password)) {
            return res.status(401).json({
                message: "Access denied, try again"
            });
        }
        const token = generateAndSerializeToken({
            email: user.email,
            accessGranted: eAccessGranted.Granted,
            name: user.name,
            role: user.role,
            user_id: user.user_id
        });
        res.setHeader('Set-Cookie', token).status(201).json({
            ok: true,
            message: "Welcome",
            user: { name: user.name, email: user.email }
        });
    }
    catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            message: "Internal server error"
        });
    }
});
auth.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;
    if (!email || !password || !name) {
        res.status(400).json({
            message: "Some fields are missing"
        });
        return;
    }
    //validate password
    if (password.length < 8) {
        res.status(400).json({
            message: "Password is too short"
        });
        return;
    }
    if (!/\d/.test(password)) {
        res.status(400).json({
            message: "Pass needs a number"
        });
        return;
    }
    if (!/[A-Z]/.test(password)) {
        res.status(400).json({
            message: "Pass needs an uppercase"
        });
        return;
    }
    if (!/[a-z]/.test(password)) {
        res.status(400).json({
            message: "Pass needs a lowercase"
        });
        return;
    }
    //the user is valid
    const trimedName = name.trim();
    const trimedEmail = email.trim().toLowerCase();
    const prospect = { name: trimedName, email: trimedEmail, password };
    try {
        const user = await getUserByEmail(email);
        if (user) {
            res.status(409).json({
                message: "User already exists"
            });
            return;
        }
        const newUser = await createUser(prospect);
        if (!newUser) {
            res.status(500).json({
                message: `We couldn't create the user`
            });
            return;
        }
        const token = generateAndSerializeToken({
            email: newUser.email,
            accessGranted: eAccessGranted.Granted,
            name: newUser.name,
            role: newUser.role,
            user_id: newUser.user_id
        });
        res.setHeader('Set-Cookie', token).status(201).json({
            ok: true,
            message: "User created",
            user: { name: newUser.name, email: newUser.email }
        });
    }
    catch (e) {
        console.log(e);
        res.status(409).json({
            message: "An error ocurred, we are working on it"
        });
    }
});
auth.get('/logout', (req, res) => {
    try {
        res.setHeader('Set-Cookie', emptyAndSerializedCookie);
        res.json({
            message: "You are logged out now",
            ok: true
        });
        return;
    }
    catch (error) {
        // This should rarely happen, but ensures the endpoint never crashes
        console.error('Logout error:', error);
        return res.json({
            message: "You are logged out now",
            ok: true
        });
    }
});
