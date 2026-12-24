import path from 'path';
import mime from 'mime-types';
import express, { type Request, type Response } from 'express';
// import { validateTokenAPI } from '../middlewares/cookies.js';

const __dirname=process.cwd();

export const pages=express.Router();

pages.use(express.static(path.join(__dirname,
  'public'), {
  setHeaders: (res, path) => {
    res.setHeader('Content-Type', mime.lookup(path) || 'application/octet-stream');
  }
}));


pages.get('/private',(req:Request,res:Response)=>{
  res.sendFile(path.join(__dirname, "public", "index.html"));
})

pages.get('/*foo',
  async(req, res) => {
    const filePath = path.join(__dirname, 'public', `index.html`);
    res.sendFile(filePath) 
  }
);
