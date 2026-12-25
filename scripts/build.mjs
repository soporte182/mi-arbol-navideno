import {readFileSync,writeFileSync,mkdirSync,cpSync,existsSync} from 'node:fs';
const assets={};
for(const file of ['index.html','style.css','app.js','config.js'])assets['/'+file]=readFileSync(file,'utf8');
assets['/']=assets['/index.html'];
mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
writeFileSync('dist/server/index.js','const ASSETS = '+JSON.stringify(assets)+';\n'+readFileSync('worker/index.js','utf8'));
cpSync(existsSync('.openai/hosting.json')?'.openai/hosting.json':'.openai/hosting.example.json','dist/.openai/hosting.json');
cpSync('drizzle','dist/drizzle',{recursive:true});
