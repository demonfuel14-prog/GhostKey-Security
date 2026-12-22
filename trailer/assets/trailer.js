const nav=document.getElementById('mainNav');
const menu=document.getElementById('mobileMenu');
if(nav&&menu){
  menu.addEventListener('click',()=>{
    const open=nav.classList.toggle('open');
    menu.setAttribute('aria-expanded',String(open));
    menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
    nav.classList.remove('open');
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-label','Open navigation');
  }));
}

const views={
  token:{
    title:'Token security scan',subtitle:'Authority and ownership snapshot',
    label:'TOKEN MINT ADDRESS',address:'7xK...mN4',
    metrics:[['MINT AUTHORITY','Revoked','Sample token setting'],['TOP 10 ACCOUNTS','38.4%','Illustrative concentration'],['PAIR LIQUIDITY','$184.2K','Sample market snapshot']],
    chart:'ACCOUNT DISTRIBUTION',note:'Largest token accounts are not necessarily separate beneficial owners.',
    bars:[['Top 10',38.4],['Next 40',25],['Other',36.6]],
    checks:[['Mint authority','Revoked','good'],['Freeze authority','Revoked','good'],['Token extensions','Review','review']]
  },
  wallet:{
    title:'Wallet investigation',subtitle:'Balance and recent signature activity',
    label:'PUBLIC WALLET ADDRESS',address:'9aF...3uQ',
    metrics:[['OBSERVED BALANCE','12.84 SOL','Illustrative balance'],['SIGNATURES','25','Maximum sample shown'],['ACCOUNT AGE','184 days','Example timestamp span']],
    chart:'SAMPLED TRANSACTION OUTCOMES',note:'A limited recent sample does not establish the wallet’s full activity or owner.',
    bars:[['Successful',72],['Failed',18],['Other',10]],
    checks:[['Public balance','Available','good'],['Recent signatures','Sampled','good'],['Owner identity','Unknown','unknown']]
  },
  market:{
    title:'Market data review',subtitle:'Available pair and liquidity snapshot',
    label:'TOKEN MINT OR PAIR',address:'7xK...mN4',
    metrics:[['INDEXED PAIRS','03','Illustrative sample'],['PAIR LIQUIDITY','$184.2K','Sample pool depth'],['24H VOLUME','$62.7K','Sample market volume']],
    chart:'MARKET SOURCE COVERAGE',note:'Indexed liquidity does not establish LP lock, sellability or market depth at execution.',
    bars:[['Pair A',55],['Pair B',29],['Pair C',16]],
    checks:[['Pair data','Available','good'],['Liquidity value','Reported','good'],['LP lock status','Not verified','review']]
  },
  holders:{
    title:'Holder distribution',subtitle:'Largest account balances and concentration',
    label:'TOKEN MINT ADDRESS',address:'7xK...mN4',
    metrics:[['LARGEST ACCOUNTS','20','Sample accounts'],['TOP 10 SHARE','38.4%','Illustrative concentration'],['OWNER IDENTITY','Unknown','Not beneficial owners']],
    chart:'SUPPLY BY ACCOUNT GROUP',note:'On-chain token accounts are not the same as unique people or beneficial owners.',
    bars:[['Largest',17],['Next 9',21.4],['Other',61.6]],
    checks:[['Largest accounts','Available','good'],['Concentration','Calculated','good'],['Beneficial owners','Unknown','unknown']]
  }
};

const tabs=[...document.querySelectorAll('.preview-tab')];
const panel=document.getElementById('previewPanel');
const metricHost=document.getElementById('previewMetrics');
const barHost=document.getElementById('previewBars');
const checkHost=document.getElementById('previewChecks');
const text=(id,value)=>{
  const node=document.getElementById(id);
  if(node)node.textContent=value;
};

function element(tag,className,value){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(value!==undefined)node.textContent=value;
  return node;
}

function renderView(key){
  const view=views[key];
  if(!view)return;
  tabs.forEach(tab=>{
    const active=tab.dataset.view===key;
    tab.classList.toggle('is-active',active);
    tab.setAttribute('aria-selected',String(active));
    tab.tabIndex=active?0:-1;
  });
  if(panel)panel.setAttribute('aria-labelledby','tab-'+key);
  text('previewTitle',view.title);
  text('previewSubtitle',view.subtitle);
  text('previewAddressLabel',view.label);
  text('previewAddress',view.address);
  text('previewChartTitle',view.chart);
  text('previewChartNote',view.note);

  if(metricHost){
    const fragment=document.createDocumentFragment();
    view.metrics.forEach(item=>{
      const metric=element('div','preview-metric');
      metric.append(element('span','',item[0]));
      metric.append(element('b','',item[1]));
      metric.append(element('small','',item[2]));
      fragment.append(metric);
    });
    metricHost.replaceChildren(fragment);
  }
  if(barHost){
    const fragment=document.createDocumentFragment();
    view.bars.forEach(item=>{
      const row=element('div','bar-row');
      row.append(element('span','',item[0]));
      const track=element('div','bar-track');
      const fill=element('i');
      fill.style.width=Math.max(0,Math.min(100,item[1]))+'%';
      track.append(fill);
      row.append(track);
      row.append(element('b','',item[1].toFixed(1)+'%'));
      fragment.append(row);
    });
    barHost.replaceChildren(fragment);
  }
  if(checkHost){
    const fragment=document.createDocumentFragment();
    view.checks.forEach(item=>{
      const row=element('div','check-row');
      row.append(element('span','',item[0]));
      row.append(element('b','check-status status-'+item[2],item[1]));
      fragment.append(row);
    });
    checkHost.replaceChildren(fragment);
  }
}

tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>renderView(tab.dataset.view));
  tab.addEventListener('keydown',event=>{
    if(!['ArrowDown','ArrowUp','ArrowRight','ArrowLeft','Home','End'].includes(event.key))return;
    event.preventDefault();
    let next=index;
    if(event.key==='Home')next=0;
    else if(event.key==='End')next=tabs.length-1;
    else if(event.key==='ArrowDown'||event.key==='ArrowRight')next=(index+1)%tabs.length;
    else next=(index-1+tabs.length)%tabs.length;
    tabs[next].focus();
    renderView(tabs[next].dataset.view);
  });
});
