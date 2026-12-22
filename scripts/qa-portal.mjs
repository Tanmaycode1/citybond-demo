// Build first. Browser tests only touch this temporary local store, never Vercel Blob.
import {spawn} from 'node:child_process';
import {randomBytes,scryptSync} from 'node:crypto';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {resolve} from 'node:path';
const store=await mkdtemp(tmpdir()+'/citybond-portal-tests-');
const port=process.env.QA_PORT || '3025';
const base=`http://localhost:${port}`;
const output=resolve(process.env.QA_OUTPUT || 'test-results/portal');
await mkdir(output,{recursive:true});
const password=randomBytes(24).toString('base64url'),salt=randomBytes(16).toString('hex');
const env={...process.env,
  BLOB_STORE_ID:'',BLOB_READ_WRITE_TOKEN:'',VERCEL:'',MODEL_API_KEY:'',
  CMS_LOCAL_DIR:store,CMS_PASSWORD_HASH:salt+':'+scryptSync(password,salt,64).toString('hex'),CMS_SESSION_SECRET:randomBytes(48).toString('hex'),
  SITE_INDEXABLE:'false',CHECK_BASE:base,QA_PASSWORD:password,QA_STORE:store,QA_OUTPUT:output,
};
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',port],{env,stdio:['ignore','pipe','pipe']});
let logs='';server.stdout.on('data',b=>logs+=b);server.stderr.on('data',b=>logs+=b);
let child;
try{
  let ready=false;
  for(let i=0;i<80;i++){
    if(server.exitCode!==null)throw new Error('QA server exited: '+logs);
    try{ready=(await fetch(base+'/studio-7c9e')).ok;}catch{}
    if(ready)break;
    await new Promise(resolve=>setTimeout(resolve,250));
  }
  if(!ready)throw new Error('Local QA server did not start. Run npm run build first.');
  child=spawn(process.execPath,['node_modules/@playwright/test/cli.js','test',...process.argv.slice(2)],{env,stdio:'inherit'});
  const code=await new Promise(resolve=>child.on('exit',resolve));
  process.exitCode=typeof code==='number'?code:1;
}finally{
  child?.kill('SIGTERM');server.kill('SIGTERM');
  await new Promise(resolve=>server.exitCode!==null?resolve():server.once('exit',resolve));
  await writeFile(output+'/server.log',logs);
  await rm(store,{recursive:true,force:true});
  console.log('Portal QA evidence: '+output);
}
