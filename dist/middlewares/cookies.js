import Jwt from 'jsonwebtoken';
import { serialize } from 'cookie';
import { getUserByEmail } from '../DB/nodePG/users.js';
export var eAccessGranted;
(function (eAccessGranted) {
    eAccessGranted["Granted"] = "is granted";
    eAccessGranted["NotAllowed"] = "not allowed";
})(eAccessGranted || (eAccessGranted = {}));
export const generateAndSerializeToken = (args) => {
    const now = new Date();
    const renewCookieAfter = new Date(now); //copy to prevent mutation
    renewCookieAfter.setHours(now.getHours() + 25);
    // renewCookieAfter.setSeconds(now.getSeconds() + 5);  //for testing
    const payload = {
        email: args.email,
        accessGranted: args.accessGranted,
        user_id: args.user_id.toString(),
        name: args.name,
        role: args.role,
        ValidFrontEnd: "ValidFrontEnd",
        renewCookieAfter: renewCookieAfter.toISOString(),
        iat: Math.floor(now.getTime() / 1000), //standard unix 
    };
    const SECRET = process.env.SECRET;
    if (!SECRET || SECRET.length < 10) {
        throw new Error(`There is no secret for cookies`);
    }
    const token = Jwt.sign(payload, SECRET, {
        expiresIn: '2 Days',
    });
    const serialized = serialize("SessionToken", token, {
        path: "/",
        maxAge: 60 * 60 * 24 * 2, //these are secconds, don't trust anyone telling the opposite
        sameSite: 'strict', //prevents cross site request forgery
        secure: process.env.environment == 'development' ? false : true, //https only?
        httpOnly: true
    });
    return serialized;
};
export const validateSession = async (req, res, next) => {
    const denyAccess = () => {
        console.log("denying access");
        res.status(403).json({
            ok: false,
            message: "Please log in to proceed"
        });
        return;
        if (req.path.startsWith('/api')) {
            console.log("denying api");
            res.status(403).json({
                ok: false,
                message: "Please log in to proceed"
            });
            return;
        }
        else {
            console.log("denying page");
            // For non-API routes, redirect
            res.redirect('/auth'); //does't work
            return;
        }
    };
    const token = req.cookies.SessionToken;
    if (!token) {
        return denyAccess();
    }
    try {
        const SECRET = process.env.SECRET;
        if (!SECRET || SECRET.length < 10) {
            throw new Error(`There is no secret for cookies`);
        }
        const payload = Jwt.verify(token, SECRET);
        if (!payload || (payload === null || payload === void 0 ? void 0 : payload.ValidFrontEnd) !== 'ValidFrontEnd') {
            // Logger.error('','Payload not found')
            return denyAccess();
        }
        if (payload.accessGranted !== eAccessGranted.Granted) {
            // console.log("access not granted")
            return denyAccess();
        }
        //This logic is to avoid checking the database everytime
        const today = new Date();
        const renewCookieAfter = new Date(payload.renewCookieAfter);
        // console.log(renewCookieAfter)
        if (renewCookieAfter < today) { //requires renewal
            // console.log("renewing cookie")
            const user = await getUserByEmail(payload.email);
            if (user == null || user == undefined) {
                // console.log('User not found')
                denyAccess();
                return;
            }
            //renewing cookie
            const newToken = generateAndSerializeToken({
                accessGranted: eAccessGranted.Granted,
                email: user.email,
                name: user.name,
                role: user.role,
                user_id: user.user_id
            });
            // res.setHeader TO DO
            // Error: Cannot set headers after they are sent to the client
            res.append('Set-Cookie', newToken);
            // console.log("cookie has been renewed")
            req.user = payload;
            next();
            return;
        }
        else {
            req.user = payload;
            // console.log("catching the end")
            next(); // Only call next if validation succeeds
        }
    }
    catch (error) {
        return denyAccess();
    }
};
export const emptyAndSerializedCookie = serialize("SessionToken", "", {
    path: "/",
    maxAge: 0, //this are secconds, don't trust anyone telling the opposite
    sameSite: 'strict', //prevents cross site reques forgery
    secure: process.env.environment == 'development' ? false : true, //https only
    httpOnly: true
});
