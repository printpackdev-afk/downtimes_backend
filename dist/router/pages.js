import { Router } from 'express';
import path from 'path';
import mime from 'mime-types';
import express from 'express';
export const pages = Router();
const distPath = path.join(process.cwd(), 'public');
pages.use("/assets", express.static(path.join(distPath, "assets"), {
    etag: true,
    lastModified: true,
    maxAge: "1y",
    immutable: true,
}));
pages.use(express.static(distPath, {
    setHeaders: (res, path) => {
        res.setHeader('Content-Type', mime.lookup(path) || 'application/octet-stream');
    }
}));
pages.get('/*foo', (req, res, next) => {
    if (req.path.startsWith('/assets/')) {
        return next();
    }
    res.sendFile(path.join(distPath, 'index.html'));
});
