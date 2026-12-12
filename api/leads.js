import { put } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
export default async function handler(req,res){
res.setHeader('Cache-Control','no-store');
if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
try{
const b=typeof req.body==='string'?JSON.parse(req.body):req.body;
if(!b||b.website||typeof b.first!=='string'||typeof b.last!=='string'||typeof b.phone!=='string')return res.status(400).json({error:'Invalid details'});
const first=b.first.trim(),last=b.last.trim(),phone=b.phone.trim();
if(!first||!last||first.length>80||last.length>80||phone.length>40||phone.replace(/\D/g,'').length<7||phone.replace(/\D/g,'').length>15)return res.status(400).json({error:'Invalid details'});
const id=randomUUID(),createdAt=new Date().toISOString();
await put('leads/'+id+'.json',JSON.stringify({id,first,last,phone,createdAt,consent:'contact about request'}),{access:'private',contentType:'application/json'});
return res.status(201).json({ok:true});
}catch(error){console.error('Lead storage failed:', error?.name, String(error?.message || '').replace(/vercel_blob_rw_[^\s]+/g,'[redacted]'));return res.status(503).json({error:'Unable to save'});}
}