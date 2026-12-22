
const RPC_ENDPOINTS=['https://solana-rpc.publicnode.com','https://api.mainnet-beta.solana.com','https://solana.drpc.org'];
const DEV='aKfVwecu6UTRvYE4WaoYvaTA8Lk59nwBiZcmq8RbuXE';
const $=id=>document.getElementById(id);
async function rpc(method,params){let lastError=null;for(const endpoint of RPC_ENDPOINTS){const controller=new AbortController();let timer;try{const request=fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params}),signal:controller.signal}).then(async r=>{if(!r.ok)throw Error('HTTP '+r.status);const j=await r.json();if(j.error)throw Error(j.error.message||'RPC error');return j.result});const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(Error('request timed out'))},12000)});return await Promise.race([request,timeout])}catch(e){lastError=e}finally{clearTimeout(timer)}}throw Error('All public Solana RPC endpoints failed. Last error: '+(lastError?.message||'unknown error'))}
function validAddress(s){return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(s)}
function show(id,html){$(id).innerHTML=html;$(id).classList.add('show')}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function card(label,value,cls=''){return '<div class="check"><b>'+label+'</b><span class="'+cls+'">'+value+'</span></div>'}
const SCAN_HISTORY_KEY='ghostkey_scan_history_v1';
function readScanHistory(){try{return JSON.parse(localStorage.getItem(SCAN_HISTORY_KEY)||'[]')}catch(e){return []}}
function saveScanHistory(item){const rows=[item,...readScanHistory()].slice(0,30);localStorage.setItem(SCAN_HISTORY_KEY,JSON.stringify(rows));renderScanHistory()}
function renderScanHistory(){const rows=readScanHistory();const host=$('historyResult');if(!host)return;$('historyCount').textContent=rows.length+' saved scans';host.innerHTML=rows.length?rows.map(x=>'<div class="history-item"><div><strong>'+escapeHtml(x.type.toUpperCase())+' · '+escapeHtml(x.address)+'</strong><small>'+escapeHtml(new Date(x.time).toLocaleString())+' · '+escapeHtml(x.summary||'Snapshot saved')+'</small></div><div class="quick"><button class="btn btn-secondary" type="button" data-load-scan="'+escapeHtml(x.type)+'" data-address="'+escapeHtml(x.address)+'">Open in scanner</button><a class="link" target="_blank" rel="noopener" href="https://solscan.io/'+(x.type==='token'?'token/':'account/')+encodeURIComponent(x.address)+'">Solscan ↗</a></div></div>').join(''):'<span class="muted">No scans saved on this device yet.</span>';host.querySelectorAll('[data-load-scan]').forEach(btn=>btn.addEventListener('click',()=>{const type=btn.dataset.loadScan,address=btn.dataset.address;if(type==='token')$('mint').value=address;else $('wallet').value=address;document.querySelector('[data-tab="overview"]')?.click();window.scrollTo({top:0,behavior:'smooth'})}))}
function b58(data){const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';let n=0n;for(const x of data)n=n*256n+BigInt(x);let out='';while(n){out=alphabet[Number(n%58n)]+out;n/=58n}for(const x of data){if(x!==0)break;out='1'+out}return out||'1'}
async function scanToken(){const mint=$('mint').value.trim(),btn=$('scanToken');if(!validAddress(mint)){show('tokenResult','<span class="bad">Enter a valid-looking Solana mint address (32–44 base58 characters).</span>');return}btn.disabled=true;btn.textContent='Scanning…';show('tokenResult','<span class="loading">Reading mint account, largest holders and market data…</span>');try{
const [acct,supply,largest,pairs]=await Promise.allSettled([rpc('getAccountInfo',[mint,{encoding:'base64',commitment:'confirmed'}]),rpc('getTokenSupply',[mint]),rpc('getTokenLargestAccounts',[mint]),fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(mint)).then(r=>{if(!r.ok)throw Error('Market data unavailable');return r.json()})]);
if(acct.status!=='fulfilled'||!acct.value.value)throw Error('Mint account not found on Solana or RPC could not read it.');
const a=acct.value.value,owner=a.owner,bytes=Uint8Array.from(atob(a.data[0]),c=>c.charCodeAt(0));
const SPL='TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',TOKEN2022='TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb';
const isSpl=owner===SPL,is2022=owner===TOKEN2022,knownProgram=isSpl||is2022;
let mintAuth='Unknown / unsupported layout',freezeAuth='Unknown / unsupported layout',extensions=[],extensionDetails=[],extensionParseStatus='Not applicable';
const u32=(i)=>bytes[i]|bytes[i+1]<<8|bytes[i+2]<<16|bytes[i+3]<<24;
const optionalKey=data=>data&&data.length===32&&data.some(x=>x!==0)?b58(data):'Not set / zero';
if(knownProgram&&bytes.length>=82){const opt1=u32(0),opt2=u32(46);mintAuth=opt1===0?'Revoked':opt1===1?b58(bytes.slice(4,36)):'Unknown';freezeAuth=opt2===0?'Revoked':opt2===1?b58(bytes.slice(50,82)):'Unknown'}
if(is2022){
 const names={1:'Transfer fee configuration',2:'Transfer fee amount',3:'Mint close authority',4:'Confidential transfer mint',5:'Confidential transfer account',6:'Default account state',7:'Immutable owner',8:'Memo transfer',9:'Non-transferable',10:'Interest-bearing configuration',11:'CPI guard',12:'Permanent delegate',13:'Non-transferable account',14:'Transfer hook',15:'Transfer hook account',16:'Confidential transfer fee configuration',17:'Confidential transfer fee amount',18:'Metadata pointer',19:'Token metadata',20:'Token group pointer',21:'Token group',22:'Token group member pointer',23:'Token group member',24:'Confidential mint/burn',25:'Scaled UI amount',26:'Pausable mint',27:'Pausable account'};
 extensionParseStatus='Parsed';
 if(bytes.length<166){extensionParseStatus='Mint data shorter than Token-2022 base layout'}else{
 let pos=166,guard=0,malformed=false;
 while(pos+4<=bytes.length&&guard++<128){const type=bytes[pos]|(bytes[pos+1]<<8),len=bytes[pos+2]|(bytes[pos+3]<<8);pos+=4;if(type===0&&len===0)break;if(pos+len>bytes.length){malformed=true;break}const data=bytes.slice(pos,pos+len),label=names[type]||('Unknown extension '+type);extensions.push(label);
 if(type===1&&len>=108){const olderBps=data[88]|(data[89]<<8),newerBps=data[106]|(data[107]<<8);extensionDetails.push('Transfer fees: older '+(olderBps/100).toFixed(2)+'%, newer '+(newerBps/100).toFixed(2)+'%; fee configuration authority '+optionalKey(data.slice(0,32))+'.')}
 if(type===3&&len>=32)extensionDetails.push('Mint close authority: '+optionalKey(data.slice(0,32))+'.');
 if(type===6&&len>=1)extensionDetails.push('Default account state: '+(data[0]===2?'FROZEN':data[0]===1?'INITIALIZED':'Unknown state ('+data[0]+')')+'.');
 if(type===12&&len>=32)extensionDetails.push('Permanent delegate: '+optionalKey(data.slice(0,32))+'.');
 if(type===14&&len>=64)extensionDetails.push('Transfer hook program: '+optionalKey(data.slice(32,64))+'.');
 if(type===26&&len>=33)extensionDetails.push('Pausable mint authority: '+optionalKey(data.slice(0,32))+'.');
 pos+=len;
 }
 if(malformed||guard>=128)extensionParseStatus='Partially parsed — malformed or unusually long extension data';
 }
}
const mintRevoked=mintAuth==='Revoked',freezeRevoked=freezeAuth==='Revoked';
const activeMint=mintAuth!=='Revoked'&&mintAuth!=='Unknown / unsupported layout'&&mintAuth!=='Unknown';
const activeFreeze=freezeAuth!=='Revoked'&&freezeAuth!=='Unknown / unsupported layout'&&freezeAuth!=='Unknown';
const sensitiveExtensions=extensions.filter(x=>['Transfer fee configuration','Mint close authority','Default account state','Non-transferable','Permanent delegate','Transfer hook','Confidential transfer mint','Confidential transfer fee configuration','Confidential transfer fees','Pausable mint'].includes(x));
let holders='Unavailable',holderWarn=false;if(largest.status==='fulfilled'&&largest.value.value?.length){const arr=largest.value.value;const total=Number(supply.status==='fulfilled'?supply.value.value.amount:0);const top=arr.slice(0,5).reduce((n,x)=>n+Number(x.amount),0);const pct=total?top/total*100:0;holders=pct.toFixed(1)+'% held by top 5 accounts';holderWarn=pct>50}
let liquidity='No indexed pair found',volume='—',pairLink='';if(pairs.status==='fulfilled'&&pairs.value.pairs?.length){const ps=pairs.value.pairs.filter(p=>p.chainId==='solana').sort((x,y)=>(y.liquidity?.usd||0)-(x.liquidity?.usd||0));if(ps.length){const p=ps[0];liquidity=p.liquidity?.usd!=null?'$'+Number(p.liquidity.usd).toLocaleString(undefined,{maximumFractionDigits:0}):'Not reported';volume=p.volume?.h24!=null?'$'+Number(p.volume.h24).toLocaleString(undefined,{maximumFractionDigits:0}):'—';pairLink=p.url||''}}
const liquidityUsd=pairLink&&pairs.status==='fulfilled'&&pairs.value.pairs?Math.max(0,...pairs.value.pairs.filter(p=>p.chainId==='solana').map(p=>Number(p.liquidity?.usd)||0)):null;
let holderRows=[];
if(largest.status==='fulfilled'&&largest.value.value?.length){
 const topAccounts=largest.value.value.slice(0,10);
 let ownerRows=[];
 try{
  const ownerResult=await rpc('getMultipleAccounts',[topAccounts.map(x=>x.address),{encoding:'base64',commitment:'confirmed'}]);
  ownerRows=ownerResult.value||[];
 }catch(e){}
 const decimals=supply.status==='fulfilled'?Number(supply.value.value.decimals)||0:0;
 const totalRaw=supply.status==='fulfilled'?Number(supply.value.value.amount):0;
 holderRows=topAccounts.map((h,i)=>{
  let owner='';
  const raw=ownerRows[i]?.data?.[0];
  if(raw){try{const bytes=Uint8Array.from(atob(raw),c=>c.charCodeAt(0));if(bytes.length>=64)owner=b58(bytes.slice(32,64))}catch(e){}}
  const amount=Number(h.amount);
  return {address:h.address,owner,amount:decimals<=12?amount/Math.pow(10,decimals):amount,share:totalRaw>0?amount/totalRaw*100:0};
 });
}
const checks=[mintRevoked,freezeRevoked,holders!=='Unavailable'&&!holderWarn,liquidityUsd!==null&&liquidityUsd>=10000];
const known=[mintAuth==='Revoked'||activeMint,freezeAuth==='Revoked'||activeFreeze,holders!=='Unavailable',liquidityUsd!==null];
const score=checks.filter(Boolean).length,confirmed=known.filter(Boolean).length;
let risk=1,riskReasons=[],riskChecks=0;
if(mintRevoked||activeMint){riskChecks++;if(activeMint){risk+=2;riskReasons.push('Mint authority is still active, so additional tokens may be mintable.')}else{riskReasons.push('Mint authority is revoked.');}}
if(freezeRevoked||activeFreeze){riskChecks++;if(activeFreeze){risk+=2;riskReasons.push('Freeze authority is still active and may restrict token-account transfers.')}else{riskReasons.push('Freeze authority is revoked.');}}
if(holders!=='Unavailable'){riskChecks++;if(holderWarn){risk+=2;riskReasons.push('The top five token accounts hold more than 50% of supply.')}else{riskReasons.push('Top-five account concentration is not above 50% in this snapshot.');}}
if(liquidityUsd!==null){riskChecks++;if(liquidityUsd<5000){risk+=2;riskReasons.push('Indexed liquidity is below $5,000.')}else if(liquidityUsd<20000){risk+=1;riskReasons.push('Indexed liquidity is below $20,000.')}else{riskReasons.push('Indexed liquidity is at least $20,000.');}}
risk=Math.max(1,Math.min(10,risk));
const riskClass=riskChecks===0?'warn':risk>=7?'bad':risk>=4?'warn':'good';
const verdict=riskChecks<3?'LIMITED DATA':risk>=7?'HIGH RISK SIGNALS':risk>=4?'ELEVATED RISK SIGNALS':'LOWER OBSERVED RISK SIGNALS';
const riskHtml='<div class="verdict"><b>Overall interpretation</b><span class="'+riskClass+'">'+verdict+'</span></div><div class="risk-meter"><div class="risk-line"><b>Rug-pull risk indicator</b><span class="risk-number '+riskClass+'">'+(riskChecks?risk+'/10':'N/A')+'</span></div><div class="risk-track"><div class="risk-fill" style="width:'+(riskChecks?risk*10:0)+'%"></div></div><div class="hint">'+riskChecks+'/4 risk checks had usable data. This is a heuristic signal, not a probability or audit; unavailable checks are not treated as safe.</div><ul class="risk-reasons">'+(riskReasons.length?riskReasons.map(x=>'<li>'+escapeHtml(x)+'</li>').join(''):'<li>Not enough data to calculate an indicator.</li>')+'</ul></div>';
const whaleRows=holderRows.map((h,i)=>'<tr><td>'+(i+1)+'</td><td><a class="link" target="_blank" rel="noopener" href="https://solscan.io/account/'+encodeURIComponent(h.owner||h.address)+'">'+escapeHtml((h.owner||h.address).slice(0,6)+'…'+(h.owner||h.address).slice(-5))+'</a><div class="hint">'+(h.owner?'Owner wallet':'Token account; owner unavailable')+'</div></td><td>'+h.amount.toLocaleString(undefined,{maximumFractionDigits:3})+'</td><td>'+h.share.toFixed(2)+'%</td></tr>').join('');
const whaleHtml=holderRows.length?'<div class="check" style="margin-top:12px"><b>Whale tracker · largest 10 accounts</b><span>Ranked by token balance. Owner wallet is decoded when the RPC returns readable classic token-account data.</span><div class="holder-wrap"><table class="holder-table"><thead><tr><th>#</th><th>Wallet / token account</th><th>Tokens</th><th>Supply</th></tr></thead><tbody>'+whaleRows+'</tbody></table></div></div>':'<div class="check" style="margin-top:12px"><b>Whale tracker</b><span>Largest-holder data was unavailable for this scan.</span></div>';
const scoreText=confirmed===0?'Insufficient data':score===confirmed?'Favorable observed checks':score===0?'No favorable checks confirmed':'Mixed / incomplete signals';
const extensionHtml=is2022?`<div class="check" style="margin-top:8px"><b>Token-2022 extensions (${extensions.length})</b><span>${extensions.length?extensions.map(escapeHtml).join(' · '):'No extension records detected in the parsed mint data'}<br><small class="muted">Parser status: ${escapeHtml(extensionParseStatus)}</small>${extensionDetails.length?'<br>'+extensionDetails.map(escapeHtml).join('<br>'):''}</span></div>`:'';
const sensitiveHtml=sensitiveExtensions.length?`<p class="hint warn">Review these Token-2022 features carefully: ${sensitiveExtensions.map(escapeHtml).join(', ')}. They can materially affect transfers, fees or control; presence alone does not prove abuse.</p>`:'';
const programHtml=!knownProgram?'<p class="hint warn">Unrecognized token program owner. Mint authority parsing was skipped; some token standards or custom programs are not supported.</p>':'';
const pairHtml=pairLink?`<p class="hint"><a class="link" target="_blank" rel="noopener" href="${escapeHtml(pairLink)}">Open market pair ↗</a></p>`:'';
const tokenHtml=`<div class="result-title"><h3>${escapeHtml(mint.slice(0,7)+'…'+mint.slice(-6))}</h3><div class="score ${score>=3?'':score>=1?'warn':'bad'}">${score}/4</div></div>${riskHtml}${whaleHtml}<p class="muted" style="font-size:11px;margin:2px 0 8px">${scoreText} · ${confirmed}/4 checks had enough data (not an audit score)</p><div class="checks">${card('Mint authority',escapeHtml(mintAuth),mintRevoked?'good':activeMint?'bad':'warn')}${card('Freeze authority',escapeHtml(freezeAuth),freezeRevoked?'good':activeFreeze?'bad':'warn')}${card('Holder concentration',escapeHtml(holders),holderWarn?'bad':'')}${card('Liquidity',escapeHtml(liquidity),liquidityUsd===null?'warn':liquidityUsd>=10000?'good':'warn')}${card('24h volume',escapeHtml(volume))}${card('Token program',isSpl?'Classic SPL Token':is2022?'Token-2022':owner,knownProgram?'good':'warn')}</div>${extensionHtml}${sensitiveHtml}${programHtml}${pairHtml}<p class="hint">Data is a snapshot. Holder accounts are not necessarily unique beneficial owners. Token-2022 extensions are listed for review, not automatically treated as malicious. This parser decodes selected Token-2022 settings where layouts are recognized. Other extensions may be listed by type only; unsupported or malformed data remains unknown and should be independently reviewed.</p>`;
show('tokenResult',tokenHtml);latestTokenReport={mint,risk:riskChecks?risk+'/10':'N/A',verdict,riskReasons:[...riskReasons],checksAvailable:riskChecks,mintAuthority:mintAuth,freezeAuthority:freezeAuth,holders,liquidity,volume,pair:pairLink||'Not available',tokenProgram:is2022?'Token-2022':isSpl?'Classic SPL Token':owner,extensions:[...extensions],extensionDetails:[...extensionDetails],extensionParseStatus,time:Date.now()};saveScanHistory({type:'token',address:mint,time:Date.now(),summary:verdict+' · risk '+(riskChecks?risk+'/10':'N/A')});
}catch(e){show('tokenResult','<span class="bad">Scan incomplete: '+escapeHtml(e.message)+'</span><p class="hint">Try again in a moment. Public RPC providers can rate-limit requests.</p>')}finally{btn.disabled=false;btn.textContent='Scan token ↗'}}
async function scanWallet(){const addr=$('wallet').value.trim(),btn=$('scanWallet');if(!validAddress(addr)){show('walletResult','<span class="bad">Enter a valid-looking Solana wallet address.</span>');return}btn.disabled=true;btn.textContent='Checking…';show('walletResult','<span class="loading">Connecting to Solana RPC providers…</span>');try{
const tasks=await Promise.allSettled([rpc('getBalance',[addr,{commitment:'confirmed'}]),rpc('getSignaturesForAddress',[addr,{limit:25,commitment:'confirmed'}]),rpc('getAccountInfo',[addr,{encoding:'base64',commitment:'confirmed'}])]);
const [balTask,sigTask,acctTask]=tasks;
const failures=tasks.filter(x=>x.status==='rejected').map(x=>x.reason?.message||'Request failed');
const bal=balTask.status==='fulfilled'?balTask.value:null,sigs=sigTask.status==='fulfilled'?sigTask.value:null,acct=acctTask.status==='fulfilled'?acctTask.value:null;
if(!bal&&!sigs&&!acct)throw Error('No wallet data could be retrieved. '+failures.join(' · '));
const sol=bal?((bal.value/1e9).toFixed(4)+' SOL'):'Unavailable';
const failed=sigs?sigs.filter(x=>x.err!==null).length:null;
const dated=sigs?sigs.filter(x=>Number.isFinite(x.blockTime)):[];
const oldest=dated.length?Math.min(...dated.map(x=>x.blockTime)):null,newest=dated.length?Math.max(...dated.map(x=>x.blockTime)):null;
const age=oldest===null?'Unavailable':Math.max(0,Math.floor((Date.now()/1000-oldest)/86400))+' days of sampled history';
const last=newest===null?'Unavailable':new Date(newest*1000).toLocaleString();
const failureRate=sigs&&sigs.length?(failed/sigs.length*100):null;
const account=acct?.value,program=account?.owner||'Unavailable',accountType=!acct?'Unavailable':!account?'Account not found':account.executable?'Executable program account':account.data&&account.data[0]&&account.data[0].length>0?'Program-owned account':'System / empty-data account';
const failureLabel=!sigs?'Unavailable':failureRate===null?'No signatures in sample':failed+' failed ('+failureRate.toFixed(0)+'%)';
const failureClass=failureRate!==null&&failureRate>=40?'warn':'';
const historyLabel=sigs?sigs.length+' transactions sampled (max 25)':'Unavailable';
const notes=[];
if(failureRate!==null&&failureRate>=40)notes.push('A high share of the sampled transactions failed. Failed transactions can result from normal user errors, bots or congestion; this is not proof of malicious behavior.');
if(sigs&&sigs.length===25)notes.push('The activity sample is capped at 25 recent signatures and does not establish the wallet’s full history.');
if(sigs&&!dated.length)notes.push('The RPC did not provide usable block timestamps for the sampled signatures.');
if(failures.length)notes.push('Some checks could not load: '+failures.join(' · '));
show('walletResult','<div class="result-title"><h3>Wallet snapshot</h3><span class="tag">'+(failures.length?'PARTIAL DATA':'LOOKUP COMPLETE')+'</span></div><div class="checks">'+card('SOL balance',escapeHtml(sol))+card('Recent activity',escapeHtml(historyLabel))+card('Failed transactions',escapeHtml(failureLabel),failureClass)+card('Last observed activity',escapeHtml(last))+card('Sampled history span',escapeHtml(age))+card('Account classification',escapeHtml(accountType))+card('Account owner program',escapeHtml(program))+card('Project disclosure',addr===DEV?'Official developer wallet':'Not listed as an official project wallet',addr===DEV?'good':'')+'</div>'+(notes.length?'<div class="check" style="margin-top:8px"><b>Data notes</b><span>'+notes.map(escapeHtml).join('<br>')+'</span></div>':'')+'<p class="hint">Wallet activity indicators describe only the sampled public data. They do not identify the wallet owner, establish intent, or prove that a wallet is safe or malicious.</p><p class="hint"><a class="link" href="https://solscan.io/account/'+encodeURIComponent(addr)+'" target="_blank" rel="noopener">View wallet on Solscan ↗</a></p>');saveScanHistory({type:'wallet',address:addr,time:Date.now(),summary:failures.length?'Partial wallet snapshot':'Wallet snapshot completed'});
}catch(e){show('walletResult','<span class="bad">Wallet lookup failed: '+escapeHtml(e.message)+'</span><p class="hint">GhostKey tried multiple public RPC providers. Please try again shortly.</p>')}finally{btn.disabled=false;btn.textContent='Inspect'}}
$('scanToken').addEventListener('click',scanToken);$('scanWallet').addEventListener('click',scanWallet);$('mint').addEventListener('keydown',e=>{if(e.key==='Enter')scanToken()});$('wallet').addEventListener('keydown',e=>{if(e.key==='Enter')scanWallet()});

let latestTokenReport=null,watchTimer=null,watchBusy=false;
const WATCH_KEY='ghostkey_watchlist_v1',SNAP_KEY='ghostkey_whale_snapshot_v1';
const shortAddr=a=>a.slice(0,6)+'…'+a.slice(-5);
const readWatch=()=>{try{return JSON.parse(localStorage.getItem(WATCH_KEY)||'[]').filter(validAddress)}catch(e){return []}};
const writeWatch=a=>localStorage.setItem(WATCH_KEY,JSON.stringify([...new Set(a)].slice(0,30)));
function renderWatch(){const a=readWatch();$('watchResult').innerHTML=a.length?a.map(m=>'<div class="check" style="margin-bottom:8px;display:flex;justify-content:space-between;gap:8px"><span><b>'+escapeHtml(shortAddr(m))+'</b> <a class="link" target="_blank" rel="noopener" href="https://solscan.io/token/'+encodeURIComponent(m)+'">Solscan ↗</a></span><button class="btn btn-secondary" data-remove="'+m+'" aria-label="Remove '+escapeHtml(shortAddr(m))+' from watchlist" style="padding:5px 9px">Remove</button></div>').join(''):'<span class="muted">No tokens saved yet.</span>'; $('watchResult').querySelectorAll('[data-remove]').forEach(b=>b.addEventListener('click',()=>{writeWatch(readWatch().filter(x=>x!==b.dataset.remove));renderWatch();if(!readWatch().length){stopWatch();show('alertResult','<span class="muted">Watchlist is empty. Add a token to resume alerts.</span>')}}))}
async function investigateWallet(){const addr=$('intelWallet').value.trim(),btn=$('investigate');if(!validAddress(addr)){show('intelResult','<span class="bad">Enter a valid-looking Solana address (32–44 base58 characters).</span>');return}btn.disabled=true;btn.textContent='Investigating…';show('intelResult','<span class="loading">Step 1/2: Loading recent wallet transactions…</span>');try{const sigs=await rpc('getSignaturesForAddress',[addr,{limit:20,commitment:'confirmed'}]);if(!sigs.length){show('intelResult','<span class="warn">No recent transactions were returned for this address.</span>');return}show('intelResult','<span class="loading">Step 2/2: Inspecting up to 8 transactions for parsed token-mint creation instructions…</span>');const sampled=sigs.slice(0,8),txs=await Promise.allSettled(sampled.map(x=>rpc('getTransaction',[x.signature,{encoding:'jsonParsed',maxSupportedTransactionVersion:0,commitment:'confirmed'}])));let events=[],read=0;for(let i=0;i<txs.length;i++){if(txs[i].status!=='fulfilled'||!txs[i].value)continue;read++;const tx=txs[i].value,ins=(tx.transaction?.message?.instructions||[]).concat(...(tx.meta?.innerInstructions||[]).map(x=>x.instructions||[]));for(const ix of ins){const typ=ix.parsed?.type||'';if(/initializemint/i.test(typ)){const mint=ix.parsed.info?.mint;if(mint)events.push({mint,sig:sampled[i].signature})}}}const unique=[...new Map(events.map(x=>[x.mint,x])).values()];const list=unique.length?unique.map(x=>'<li><a class="link" target="_blank" rel="noopener" href="https://solscan.io/token/'+encodeURIComponent(x.mint)+'">'+escapeHtml(shortAddr(x.mint))+'</a> · <a class="link" target="_blank" rel="noopener" href="https://solscan.io/tx/'+encodeURIComponent(x.sig)+'">view transaction</a></li>').join(''):'<li>No parsed mint-initialization instructions were found in the inspected transactions. This does not prove this wallet has never created a token.</li>';show('intelResult','<div class="checks">'+card('Recent signatures',sigs.length)+card('Transactions inspected',read+'/'+sampled.length)+card('Parsed mint events',unique.length)+card('Failed recent transactions',sigs.filter(x=>x.err!==null).length)+'</div><div class="check" style="margin-top:10px"><b>Potential creator history</b><ul class="risk-reasons">'+list+'</ul></div><p class="hint">This is a limited sample of recent transactions. Some creation flows use other programs or formats and will not be detected. It does not identify the real-world owner, prove a wallet relationship, or establish wrongdoing.</p><p class="hint"><a class="link" target="_blank" rel="noopener" href="https://solscan.io/account/'+encodeURIComponent(addr)+'">View full wallet history on Solscan ↗</a></p>')}catch(e){show('intelResult','<span class="bad">Developer lookup failed: '+escapeHtml(e.message)+'</span><p class="hint">The RPC providers may be rate-limited. Try again shortly.</p>')}finally{btn.disabled=false;btn.textContent='Investigate wallet'}}
async function checkLiquidity(){const mint=$('liqMint').value.trim(),btn=$('checkLiquidity');if(!validAddress(mint)){show('liqResult','<span class="bad">Enter a valid-looking token mint.</span>');return}btn.disabled=true;btn.textContent='Checking…';show('liqResult','<span class="loading">Checking pool data and third-party liquidity-lock records…</span>');try{const [dexResult,rugResult,summaryResult]=await Promise.allSettled([fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(mint)).then(r=>{if(!r.ok)throw Error('Market data HTTP '+r.status);return r.json()}),fetch('https://api.rugcheck.xyz/v1/tokens/'+encodeURIComponent(mint)+'/report').then(r=>{if(!r.ok)throw Error('RugCheck HTTP '+r.status);return r.json()}),fetch('https://api.rugcheck.xyz/v1/tokens/'+encodeURIComponent(mint)+'/report/summary').then(r=>{if(!r.ok)throw Error('RugCheck summary HTTP '+r.status);return r.json()})]);if(dexResult.status!=='fulfilled')throw dexResult.reason;const d=dexResult.value,p=(d.pairs||[]).filter(x=>x.chainId==='solana').sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0];if(!p){show('liqResult','<span class="warn">No indexed Solana pool found. Liquidity lock status cannot be determined.</span>');return}let acct='Not independently verified';try{const a=await rpc('getAccountInfo',[p.pairAddress,{encoding:'base64'}]);acct=a.value?'Pool account exists on-chain':'Pool account not found'}catch(e){acct='RPC check unavailable'}const report=rugResult.status==='fulfilled'?rugResult.value:null,summary=summaryResult.status==='fulfilled'?summaryResult.value:null,markets=Array.isArray(report?.markets)?report.markets:[],match=markets.find(m=>m.pubkey===p.pairAddress),marketPct=match?.lp?.lpLockedPct,summaryPct=summary?.lpLockedPct,reportPct=report?.lpLockedPct,lpPct=[marketPct,reportPct,summaryPct].find(v=>v!==undefined&&v!==null&&Number.isFinite(Number(v))),lockKnown=lpPct!==undefined,lockLabel=lockKnown?(Number(lpPct)>=95?'Provider reports >=95% locked':Number(lpPct)>0?'Provider reports partially locked':'Provider reports 0% locked'):'UNKNOWN / NOT MATCHED',lockClass=lockKnown?(Number(lpPct)>=95?'good':Number(lpPct)>0?'warn':'bad'):'warn';const riskRows=Array.isArray(report?.risks)?report.risks:Array.isArray(summary?.risks)?summary.risks:[];const risksHtml=riskRows.length?'<div class="check" style="margin-top:10px"><b>RugCheck findings (third-party)</b><ul class="risk-reasons">'+riskRows.slice(0,8).map(x=>'<li><b>'+escapeHtml(x.level||'Note')+': '+escapeHtml(x.name||'Risk signal')+'</b> — '+escapeHtml(x.description||x.value||'')+'</li>').join('')+'</ul></div>':'';const rugStatus=rugResult.status==='fulfilled'?(match?'Full report matched pool '+(match.marketType||'market'):'Full report loaded; exact DEX pool match not found'):'Full report unavailable';const summaryStatus=summaryResult.status==='fulfilled'?'Summary report loaded':'Summary report unavailable';const liqUsd=Number(p.liquidity?.usd||0),smallPool=liqUsd<1000;show('liqResult','<div class="checks">'+card('Indexed liquidity',p.liquidity?.usd!=null?'$'+Number(p.liquidity.usd).toLocaleString():'Not reported')+card('DEX',escapeHtml(p.dexId||'Unknown'))+card('Pool account',escapeHtml(acct))+card('LP lock status',escapeHtml(lockLabel),lockClass)+'</div><div class="notice"><b>How to read this:</b> '+(lockKnown?'RugCheck reports '+Number(lpPct).toFixed(2)+'% of liquidity locked for the token. This is a third-party indexed finding, not an independent on-chain audit by GhostKey. Confirm the pool and lock details before relying on it.':'GhostKey could not verify a lock percentage from the available provider reports. Unknown does not mean unlocked or safe.')+'</div><p class="hint">'+escapeHtml(rugStatus)+' · '+escapeHtml(summaryStatus)+(smallPool?' · Pool is below $1,000; RugCheck documents that such pools may be excluded from lock analysis.':'')+'</p>'+risksHtml+'<p><a class="link" target="_blank" rel="noopener" href="'+escapeHtml(p.url||'https://dexscreener.com/solana')+'">Open pool market page ↗</a> · <a class="link" target="_blank" rel="noopener" href="https://rugcheck.xyz/tokens/'+encodeURIComponent(mint)+'">Open full RugCheck report ↗</a></p><p class="hint">A provider-reported lock percentage is not a guarantee. Verify the actual locker, unlock date and pool identity. Locked liquidity does not guarantee sellability or prevent other rug mechanisms.</p>')}catch(e){show('liqResult','<span class="bad">Liquidity check failed: '+escapeHtml(e.message)+'</span>')}finally{btn.disabled=false;btn.textContent='Check liquidity'}}async function compareTokens(){const list=[...new Set($('compareMints').value.split(',').map(x=>x.trim()).filter(Boolean))],btn=$('compare');if(list.length<2||list.length>4||list.some(x=>!validAddress(x))){show('compareResult','<span class="bad">Enter 2–4 unique, valid-looking mint addresses separated by commas.</span>');return}btn.disabled=true;btn.textContent='Comparing…';show('compareResult','<span class="loading">Fetching market snapshots…</span>');try{const rows=await Promise.all(list.map(async mint=>{try{const response=await fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(mint));if(!response.ok)throw Error('Market data HTTP '+response.status);const d=await response.json(),p=(d.pairs||[]).filter(x=>x.chainId==='solana').sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0];return {mint,p,error:null}}catch(e){return {mint,p:null,error:e.message}}}));show('compareResult','<div class="holder-wrap"><table class="holder-table"><thead><tr><th>Mint</th><th>DEX</th><th>Liquidity</th><th>24h volume</th><th>24h change</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><a class="link" target="_blank" rel="noopener" href="https://solscan.io/token/'+encodeURIComponent(x.mint)+'">'+escapeHtml(shortAddr(x.mint))+'</a></td><td>'+escapeHtml(x.p?.dexId||(x.error?'Unavailable':'No pair'))+'</td><td>'+(x.p?.liquidity?.usd!=null?'
async function pollWatchlist(){if(watchBusy)return;const list=readWatch();if(!list.length){show('alertResult','<span class="muted">Add a token to start monitoring.</span>');return}watchBusy=true;try{let old={};try{old=JSON.parse(localStorage.getItem(SNAP_KEY)||'{}')}catch(e){}let next={...old},alerts=[],checked=0,failures=[];for(const mint of list){try{const [response,h]=await Promise.all([fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(mint)),rpc('getTokenLargestAccounts',[mint])]);if(!response.ok)throw Error('Market data HTTP '+response.status);const d=await response.json(),p=(d.pairs||[]).filter(x=>x.chainId==='solana').sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0],top=(h.value||[]).slice(0,5).map(x=>({address:x.address,amount:x.amount})),now={price:p?.priceUsd?Number(p.priceUsd):null,top};if(old[mint]){if(old[mint].price&&now.price&&Math.abs(now.price/old[mint].price-1)>=.05)alerts.push(shortAddr(mint)+' price moved '+((now.price/old[mint].price-1)*100).toFixed(2)+'%');const map=Object.fromEntries((old[mint].top||[]).map(x=>[x.address,Number(x.amount)]));for(const x of top){const before=map[x.address],after=Number(x.amount);if(before>0&&Math.abs(after/before-1)>=.1)alerts.push(shortAddr(mint)+' top account '+shortAddr(x.address)+' balance changed '+((after/before-1)*100).toFixed(1)+'%')}}next[mint]=now;checked++}catch(e){failures.push(shortAddr(mint)+': '+(e.message||'check unavailable'))}}localStorage.setItem(SNAP_KEY,JSON.stringify(next));const items=[...alerts.map(x=>'<li>'+escapeHtml(x)+'</li>'),...failures.map(x=>'<li class="warn">'+escapeHtml(x)+'</li>')];show('alertResult','<b>'+(alerts.length?'Changes detected':failures.length?'Some checks unavailable':'No threshold changes detected')+'</b><ul class="risk-reasons">'+(items.length?items.join(''):'<li>Baseline refreshed for '+checked+' watched token(s).</li>')+'</ul><p class="hint">Checked '+checked+'/'+list.length+' token(s) at '+new Date().toLocaleTimeString()+'. Thresholds: 5% price movement or 10% top-five account balance change between snapshots. First successful check sets the baseline.</p>')}catch(e){show('alertResult','<span class="bad">Alert check failed: '+escapeHtml(e.message)+'</span>')}finally{watchBusy=false}}
function stopWatch(){if(watchTimer)clearInterval(watchTimer);watchTimer=null;if($('alertStatus'))$('alertStatus').textContent='Alerts paused'}
function startWatch(){stopWatch();if(!readWatch().length){$('alertStatus').textContent='Add a token first';show('alertResult','<span class="warn">Add at least one token to your watchlist before starting alerts.</span>');return}$('alertStatus').textContent='Checks running · 30s';pollWatchlist();watchTimer=setInterval(pollWatchlist,30000)}
function reportText(){if(!latestTokenReport)return '';return 'GHOSTKEY SECURITY REPORT\nToken mint: '+latestTokenReport.mint+'\nScan time: '+new Date(latestTokenReport.time).toISOString()+'\nInterpretation: '+latestTokenReport.verdict+'\nHeuristic risk indicator: '+latestTokenReport.risk+'\nChecks with usable data: '+latestTokenReport.checksAvailable+'/4\nMint authority: '+latestTokenReport.mintAuthority+'\nFreeze authority: '+latestTokenReport.freezeAuthority+'\nTop-five account concentration: '+latestTokenReport.holders+'\nIndexed liquidity: '+latestTokenReport.liquidity+'\n24h volume: '+latestTokenReport.volume+'\nToken program: '+latestTokenReport.tokenProgram+'\nMarket pair: '+latestTokenReport.pair+'\nToken-2022 extensions: '+(latestTokenReport.extensions?.join(', ')||'None detected / not applicable')+'\nExtension settings: '+(latestTokenReport.extensionDetails?.join(' ')||'No selected settings decoded')+'\nExtension parser status: '+(latestTokenReport.extensionParseStatus||'Not applicable')+'\nObserved notes:\n'+latestTokenReport.riskReasons.map(x=>'- '+x).join('\n')+'\n\nLIMITATIONS: Informational snapshot, not an audit or guarantee. Holder accounts may not be beneficial owners. Liquidity does not prove LP lock. Selected Token-2022 extension settings are decoded; unsupported extension settings remain unknown. Missing data is unknown, not safe. Market and chain data can change after this scan.'}
function createReport(){const t=reportText();if(!t){show('reportResult','<span class="warn">Scan a token first to create a report.</span>');return}const url=location.href.split('#')[0]+'#report='+encodeURIComponent(btoa(unescape(encodeURIComponent(t))));show('reportResult','<p class="good">Snapshot link ready:</p><div class="field"><input id="reportUrl" readonly value="'+escapeHtml(url)+'"><button class="btn btn-secondary" id="copyReport" type="button">Copy link</button></div><p class="hint">This link contains a fixed snapshot, not live data.</p>');$('copyReport').addEventListener('click',async()=>{const b=$('copyReport');try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);else{const input=$('reportUrl');input.focus();input.select();if(!document.execCommand('copy'))throw Error('Copy unavailable')}b.textContent='Copied'}catch(e){b.textContent='Select link';$('reportUrl').focus();$('reportUrl').select()}})}
$('investigate').addEventListener('click',investigateWallet);$('intelWallet').addEventListener('keydown',e=>{if(e.key==='Enter')investigateWallet()});
$('checkLiquidity').addEventListener('click',checkLiquidity);$('compare').addEventListener('click',compareTokens);
function addWatchToken(){const m=$('watchMint').value.trim();if(!validAddress(m)){show('alertResult','<span class="bad">Enter a valid-looking mint address.</span>');$('watchMint').focus();return}if(readWatch().includes(m)){show('alertResult','<span class="warn">That token is already on your watchlist.</span>');return}writeWatch([...readWatch(),m]);$('watchMint').value='';renderWatch();show('alertResult','<span class="good">Token added to your local watchlist.</span>');if(watchTimer)pollWatchlist()}
$('addWatch').addEventListener('click',addWatchToken);
$('watchMint').addEventListener('keydown',e=>{if(e.key==='Enter')addWatchToken()});
$('liqMint').addEventListener('keydown',e=>{if(e.key==='Enter')checkLiquidity()});
$('compareMints').addEventListener('keydown',e=>{if(e.key==='Enter')compareTokens()});
$('startAlerts').addEventListener('click',startWatch);$('stopAlerts').addEventListener('click',stopWatch);$('makeReport').addEventListener('click',createReport);
$('downloadReport').addEventListener('click',()=>{const t=reportText();if(!t){show('reportResult','<span class="warn">Scan a token first.</span>');return}const a=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.href=u;a.download='ghostkey-security-report.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
renderWatch();
renderScanHistory();
// Shared report links contain a fixed, encoded snapshot. Render it on arrival.
function loadSharedReport(){const match=location.hash.match(/^#report=(.+)$/);if(!match)return;try{const report=decodeURIComponent(escape(atob(match[1])));show('reportResult','<div class="check"><b>Shared fixed snapshot</b><pre class="shared-report">'+escapeHtml(report)+'</pre></div><p class="hint">This is a captured report and does not refresh with live market or chain data.</p>');document.querySelector('[data-tab="reports"]')?.click();$('reportResult').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})}catch(e){show('reportResult','<span class="bad">This shared report link is invalid or incomplete.</span>');document.querySelector('[data-tab="reports"]')?.click()}}
loadSharedReport();
$('clearHistory').addEventListener('click',()=>{if(confirm('Clear locally saved scan history on this device?')){localStorage.removeItem(SCAN_HISTORY_KEY);renderScanHistory()}});

// Dashboard tabs: keep each tool group in its own compact view.
const tabButtons=[...document.querySelectorAll('.tab-btn')];
const tabPanels=[...document.querySelectorAll('.tab-panel')];
tabButtons.forEach(b=>b.setAttribute('aria-selected',String(b.classList.contains('active'))));
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasAnime=typeof window.anime==='function';

function revealPanel(panel){
  if(!hasAnime||reduceMotion)return;
  window.anime.set(panel,{opacity:0,translateY:9});
  window.anime({targets:panel,opacity:[0,1],translateY:[9,0],duration:360,easing:'easeOutCubic'});
}
tabButtons.forEach(button=>button.addEventListener('click',()=>{
  const target=button.dataset.tab;
  tabButtons.forEach(b=>{const active=b===button;b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));});
  tabPanels.forEach(panel=>{
    const active=panel.id==='tab-'+target;
    panel.classList.toggle('active',active);
    if(active)revealPanel(panel);
  });
}));

// Anime.js adds restrained editorial motion to the existing signal illustration.
if(hasAnime&&!reduceMotion){
  window.anime.timeline({easing:'easeOutCubic'})
    .add({targets:'.hero-copy > *',opacity:[0,1],translateY:[12,0],duration:620,delay:window.anime.stagger(75)})
    .add({targets:'.signal-float',opacity:[0,1],translateY:[8,0],duration:520,delay:window.anime.stagger(110),offset:'-=360'})
    .add({targets:'.orbit-one',opacity:[.72,1],duration:900},'-=250');
  window.anime({targets:'.orbit-one',rotate:18,duration:4200,direction:'alternate',loop:true,easing:'easeInOutSine'});
  window.anime({targets:'.signal-float',translateY:[0,-4],duration:2600,direction:'alternate',loop:true,easing:'easeInOutSine',delay:window.anime.stagger(280)});
}

// Give newly rendered evidence panels a quiet entrance without changing their content.
if(hasAnime&&!reduceMotion){
  document.querySelectorAll('.result').forEach(node=>{
    const observer=new MutationObserver(()=>{
      if(node.classList.contains('show')){
        window.anime.remove(node);
        window.anime({targets:node,opacity:[0,1],translateY:[5,0],duration:240,easing:'easeOutQuad'});
      }
    });
    observer.observe(node,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
  });
}
+Number(x.p.liquidity.usd).toLocaleString():'—')+'</td><td>'+(x.p?.volume?.h24!=null?'
async function pollWatchlist(){if(watchBusy)return;const list=readWatch();if(!list.length){show('alertResult','<span class="muted">Add a token to start monitoring.</span>');return}watchBusy=true;try{let old={};try{old=JSON.parse(localStorage.getItem(SNAP_KEY)||'{}')}catch(e){}let next={},alerts=[];for(const mint of list){try{const [d,h]=await Promise.all([fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(mint)).then(r=>r.json()),rpc('getTokenLargestAccounts',[mint])]);const p=(d.pairs||[]).filter(x=>x.chainId==='solana').sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0],top=(h.value||[]).slice(0,5).map(x=>({address:x.address,amount:x.amount})),now={price:p?.priceUsd?Number(p.priceUsd):null,top};if(old[mint]){if(old[mint].price&&now.price&&Math.abs(now.price/old[mint].price-1)>=.05)alerts.push(shortAddr(mint)+' price moved '+((now.price/old[mint].price-1)*100).toFixed(2)+'%');const map=Object.fromEntries((old[mint].top||[]).map(x=>[x.address,Number(x.amount)]));for(const x of top){const before=map[x.address],after=Number(x.amount);if(before>0&&Math.abs(after/before-1)>=.1)alerts.push(shortAddr(mint)+' top account '+shortAddr(x.address)+' balance changed '+((after/before-1)*100).toFixed(1)+'%')}}next[mint]=now}catch(e){alerts.push(shortAddr(mint)+' check unavailable')}}localStorage.setItem(SNAP_KEY,JSON.stringify(next));show('alertResult','<b>'+(alerts.length?'Changes detected':'No threshold changes detected')+'</b><ul class="risk-reasons">'+(alerts.length?alerts.map(x=>'<li>'+escapeHtml(x)+'</li>').join(''):'<li>Baseline refreshed for '+list.length+' watched token(s).</li>')+'</ul><p class="hint">Thresholds: 5% price movement or 10% top-five account balance change between snapshots. First check sets baseline.</p>')}finally{watchBusy=false}}
function stopWatch(){if(watchTimer)clearInterval(watchTimer);watchTimer=null;if($('alertStatus'))$('alertStatus').textContent='Alerts paused'}
function startWatch(){stopWatch();$('alertStatus').textContent='Checks running · 30s';pollWatchlist();watchTimer=setInterval(pollWatchlist,30000)}
function reportText(){if(!latestTokenReport)return '';return 'GHOSTKEY SECURITY REPORT\nToken mint: '+latestTokenReport.mint+'\nScan time: '+new Date(latestTokenReport.time).toISOString()+'\nInterpretation: '+latestTokenReport.verdict+'\nHeuristic risk indicator: '+latestTokenReport.risk+'\nChecks with usable data: '+latestTokenReport.checksAvailable+'/4\nMint authority: '+latestTokenReport.mintAuthority+'\nFreeze authority: '+latestTokenReport.freezeAuthority+'\nTop-five account concentration: '+latestTokenReport.holders+'\nIndexed liquidity: '+latestTokenReport.liquidity+'\n24h volume: '+latestTokenReport.volume+'\nToken program: '+latestTokenReport.tokenProgram+'\nMarket pair: '+latestTokenReport.pair+'\nToken-2022 extensions: '+(latestTokenReport.extensions?.join(', ')||'None detected / not applicable')+'\nExtension settings: '+(latestTokenReport.extensionDetails?.join(' ')||'No selected settings decoded')+'\nExtension parser status: '+(latestTokenReport.extensionParseStatus||'Not applicable')+'\nObserved notes:\n'+latestTokenReport.riskReasons.map(x=>'- '+x).join('\n')+'\n\nLIMITATIONS: Informational snapshot, not an audit or guarantee. Holder accounts may not be beneficial owners. Liquidity does not prove LP lock. Selected Token-2022 extension settings are decoded; unsupported extension settings remain unknown. Missing data is unknown, not safe. Market and chain data can change after this scan.'}
function createReport(){const t=reportText();if(!t){show('reportResult','<span class="warn">Scan a token first to create a report.</span>');return}const url=location.href.split('#')[0]+'#report='+encodeURIComponent(btoa(unescape(encodeURIComponent(t))));show('reportResult','<p class="good">Snapshot link ready:</p><div class="field"><input id="reportUrl" readonly value="'+escapeHtml(url)+'"><button class="btn secondary" id="copyReport">Copy link</button></div><p class="hint">This link contains a fixed snapshot, not live data.</p>');$('copyReport').addEventListener('click',()=>navigator.clipboard?.writeText(url).then(()=>$('copyReport').textContent='Copied').catch(()=>{}))}
$('investigate').addEventListener('click',investigateWallet);$('intelWallet').addEventListener('keydown',e=>{if(e.key==='Enter')investigateWallet()});
$('checkLiquidity').addEventListener('click',checkLiquidity);$('compare').addEventListener('click',compareTokens);
$('addWatch').addEventListener('click',()=>{const m=$('watchMint').value.trim();if(!validAddress(m)){show('alertResult','<span class="bad">Enter a valid-looking mint address.</span>');return}writeWatch([...readWatch(),m]);$('watchMint').value='';renderWatch()});
$('startAlerts').addEventListener('click',startWatch);$('stopAlerts').addEventListener('click',stopWatch);$('makeReport').addEventListener('click',createReport);
$('downloadReport').addEventListener('click',()=>{const t=reportText();if(!t){show('reportResult','<span class="warn">Scan a token first.</span>');return}const a=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.href=u;a.download='ghostkey-security-report.txt';a.click();URL.revokeObjectURL(u)});
renderWatch();
renderScanHistory();
$('clearHistory').addEventListener('click',()=>{if(confirm('Clear locally saved scan history on this device?')){localStorage.removeItem(SCAN_HISTORY_KEY);renderScanHistory()}});

// Dashboard tabs: keep each tool group in its own compact view.
const tabButtons=[...document.querySelectorAll('.tab-btn')];
const tabPanels=[...document.querySelectorAll('.tab-panel')];
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasAnime=typeof window.anime==='function';

function revealPanel(panel){
  if(!hasAnime||reduceMotion)return;
  window.anime.set(panel,{opacity:0,translateY:9});
  window.anime({targets:panel,opacity:[0,1],translateY:[9,0],duration:360,easing:'easeOutCubic'});
}
tabButtons.forEach(button=>button.addEventListener('click',()=>{
  const target=button.dataset.tab;
  tabButtons.forEach(b=>b.classList.toggle('active',b===button));
  tabPanels.forEach(panel=>{
    const active=panel.id==='tab-'+target;
    panel.classList.toggle('active',active);
    if(active)revealPanel(panel);
  });
}));

// Anime.js adds restrained editorial motion to the existing signal illustration.
if(hasAnime&&!reduceMotion){
  window.anime.timeline({easing:'easeOutCubic'})
    .add({targets:'.hero-copy > *',opacity:[0,1],translateY:[12,0],duration:620,delay:window.anime.stagger(75)})
    .add({targets:'.signal-float',opacity:[0,1],translateY:[8,0],duration:520,delay:window.anime.stagger(110),offset:'-=360'})
    .add({targets:'.orbit-one',opacity:[.72,1],duration:900},'-=250');
  window.anime({targets:'.orbit-one',rotate:18,duration:4200,direction:'alternate',loop:true,easing:'easeInOutSine'});
  window.anime({targets:'.signal-float',translateY:[0,-4],duration:2600,direction:'alternate',loop:true,easing:'easeInOutSine',delay:window.anime.stagger(280)});
}

// Give newly rendered evidence panels a quiet entrance without changing their content.
if(hasAnime&&!reduceMotion){
  document.querySelectorAll('.result').forEach(node=>{
    const observer=new MutationObserver(()=>{
      if(node.classList.contains('show')){
        window.anime.remove(node);
        window.anime({targets:node,opacity:[0,1],translateY:[5,0],duration:240,easing:'easeOutQuad'});
      }
    });
    observer.observe(node,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
  });
}
+Number(x.p.volume.h24).toLocaleString():'—')+'</td><td>'+(x.p?.priceChange?.h24!=null?Number(x.p.priceChange.h24).toFixed(2)+'%':'—')+'</td></tr>').join('')+'</tbody></table></div><p class="hint">Market-data comparison only, not a safety ranking. Missing data is unavailable, not zero. '+rows.filter(x=>x.error).length+' lookup(s) could not be completed.</p>')}catch(e){show('compareResult','<span class="bad">Comparison failed: '+escapeHtml(e.message)+'</span>')}finally{btn.disabled=false;btn.textContent='Compare'}}
async function pollWatchlist(){if(watchBusy)return;const list=readWatch();if(!list.length){show('alertResult','<span class="muted">Add a token to start monitoring.</span>');return}watchBusy=true;try{let old={};try{old=JSON.parse(localStorage.getItem(SNAP_KEY)||'{}')}catch(e){}let next={},alerts=[];for(const mint of list){try{const [d,h]=await Promise.all([fetch('https://api.dexscreener.com/latest/dex/tokens/'+encodeURIComponent(mint)).then(r=>r.json()),rpc('getTokenLargestAccounts',[mint])]);const p=(d.pairs||[]).filter(x=>x.chainId==='solana').sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0],top=(h.value||[]).slice(0,5).map(x=>({address:x.address,amount:x.amount})),now={price:p?.priceUsd?Number(p.priceUsd):null,top};if(old[mint]){if(old[mint].price&&now.price&&Math.abs(now.price/old[mint].price-1)>=.05)alerts.push(shortAddr(mint)+' price moved '+((now.price/old[mint].price-1)*100).toFixed(2)+'%');const map=Object.fromEntries((old[mint].top||[]).map(x=>[x.address,Number(x.amount)]));for(const x of top){const before=map[x.address],after=Number(x.amount);if(before>0&&Math.abs(after/before-1)>=.1)alerts.push(shortAddr(mint)+' top account '+shortAddr(x.address)+' balance changed '+((after/before-1)*100).toFixed(1)+'%')}}next[mint]=now}catch(e){alerts.push(shortAddr(mint)+' check unavailable')}}localStorage.setItem(SNAP_KEY,JSON.stringify(next));show('alertResult','<b>'+(alerts.length?'Changes detected':'No threshold changes detected')+'</b><ul class="risk-reasons">'+(alerts.length?alerts.map(x=>'<li>'+escapeHtml(x)+'</li>').join(''):'<li>Baseline refreshed for '+list.length+' watched token(s).</li>')+'</ul><p class="hint">Thresholds: 5% price movement or 10% top-five account balance change between snapshots. First check sets baseline.</p>')}finally{watchBusy=false}}
function stopWatch(){if(watchTimer)clearInterval(watchTimer);watchTimer=null;if($('alertStatus'))$('alertStatus').textContent='Alerts paused'}
function startWatch(){stopWatch();$('alertStatus').textContent='Checks running · 30s';pollWatchlist();watchTimer=setInterval(pollWatchlist,30000)}
function reportText(){if(!latestTokenReport)return '';return 'GHOSTKEY SECURITY REPORT\nToken mint: '+latestTokenReport.mint+'\nScan time: '+new Date(latestTokenReport.time).toISOString()+'\nInterpretation: '+latestTokenReport.verdict+'\nHeuristic risk indicator: '+latestTokenReport.risk+'\nChecks with usable data: '+latestTokenReport.checksAvailable+'/4\nMint authority: '+latestTokenReport.mintAuthority+'\nFreeze authority: '+latestTokenReport.freezeAuthority+'\nTop-five account concentration: '+latestTokenReport.holders+'\nIndexed liquidity: '+latestTokenReport.liquidity+'\n24h volume: '+latestTokenReport.volume+'\nToken program: '+latestTokenReport.tokenProgram+'\nMarket pair: '+latestTokenReport.pair+'\nToken-2022 extensions: '+(latestTokenReport.extensions?.join(', ')||'None detected / not applicable')+'\nExtension settings: '+(latestTokenReport.extensionDetails?.join(' ')||'No selected settings decoded')+'\nExtension parser status: '+(latestTokenReport.extensionParseStatus||'Not applicable')+'\nObserved notes:\n'+latestTokenReport.riskReasons.map(x=>'- '+x).join('\n')+'\n\nLIMITATIONS: Informational snapshot, not an audit or guarantee. Holder accounts may not be beneficial owners. Liquidity does not prove LP lock. Selected Token-2022 extension settings are decoded; unsupported extension settings remain unknown. Missing data is unknown, not safe. Market and chain data can change after this scan.'}
function createReport(){const t=reportText();if(!t){show('reportResult','<span class="warn">Scan a token first to create a report.</span>');return}const url=location.href.split('#')[0]+'#report='+encodeURIComponent(btoa(unescape(encodeURIComponent(t))));show('reportResult','<p class="good">Snapshot link ready:</p><div class="field"><input id="reportUrl" readonly value="'+escapeHtml(url)+'"><button class="btn secondary" id="copyReport">Copy link</button></div><p class="hint">This link contains a fixed snapshot, not live data.</p>');$('copyReport').addEventListener('click',()=>navigator.clipboard?.writeText(url).then(()=>$('copyReport').textContent='Copied').catch(()=>{}))}
$('investigate').addEventListener('click',investigateWallet);$('intelWallet').addEventListener('keydown',e=>{if(e.key==='Enter')investigateWallet()});
$('checkLiquidity').addEventListener('click',checkLiquidity);$('compare').addEventListener('click',compareTokens);
$('addWatch').addEventListener('click',()=>{const m=$('watchMint').value.trim();if(!validAddress(m)){show('alertResult','<span class="bad">Enter a valid-looking mint address.</span>');return}writeWatch([...readWatch(),m]);$('watchMint').value='';renderWatch()});
$('startAlerts').addEventListener('click',startWatch);$('stopAlerts').addEventListener('click',stopWatch);$('makeReport').addEventListener('click',createReport);
$('downloadReport').addEventListener('click',()=>{const t=reportText();if(!t){show('reportResult','<span class="warn">Scan a token first.</span>');return}const a=document.createElement('a'),u=URL.createObjectURL(new Blob([t],{type:'text/plain'}));a.href=u;a.download='ghostkey-security-report.txt';a.click();URL.revokeObjectURL(u)});
renderWatch();
renderScanHistory();
$('clearHistory').addEventListener('click',()=>{if(confirm('Clear locally saved scan history on this device?')){localStorage.removeItem(SCAN_HISTORY_KEY);renderScanHistory()}});

// Dashboard tabs: keep each tool group in its own compact view.
const tabButtons=[...document.querySelectorAll('.tab-btn')];
const tabPanels=[...document.querySelectorAll('.tab-panel')];
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasAnime=typeof window.anime==='function';

function revealPanel(panel){
  if(!hasAnime||reduceMotion)return;
  window.anime.set(panel,{opacity:0,translateY:9});
  window.anime({targets:panel,opacity:[0,1],translateY:[9,0],duration:360,easing:'easeOutCubic'});
}
tabButtons.forEach(button=>button.addEventListener('click',()=>{
  const target=button.dataset.tab;
  tabButtons.forEach(b=>b.classList.toggle('active',b===button));
  tabPanels.forEach(panel=>{
    const active=panel.id==='tab-'+target;
    panel.classList.toggle('active',active);
    if(active)revealPanel(panel);
  });
}));

// Anime.js adds restrained editorial motion to the existing signal illustration.
if(hasAnime&&!reduceMotion){
  window.anime.timeline({easing:'easeOutCubic'})
    .add({targets:'.hero-copy > *',opacity:[0,1],translateY:[12,0],duration:620,delay:window.anime.stagger(75)})
    .add({targets:'.signal-float',opacity:[0,1],translateY:[8,0],duration:520,delay:window.anime.stagger(110),offset:'-=360'})
    .add({targets:'.orbit-one',opacity:[.72,1],duration:900},'-=250');
  window.anime({targets:'.orbit-one',rotate:18,duration:4200,direction:'alternate',loop:true,easing:'easeInOutSine'});
  window.anime({targets:'.signal-float',translateY:[0,-4],duration:2600,direction:'alternate',loop:true,easing:'easeInOutSine',delay:window.anime.stagger(280)});
}

// Give newly rendered evidence panels a quiet entrance without changing their content.
if(hasAnime&&!reduceMotion){
  document.querySelectorAll('.result').forEach(node=>{
    const observer=new MutationObserver(()=>{
      if(node.classList.contains('show')){
        window.anime.remove(node);
        window.anime({targets:node,opacity:[0,1],translateY:[5,0],duration:240,easing:'easeOutQuad'});
      }
    });
    observer.observe(node,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
  });
}
