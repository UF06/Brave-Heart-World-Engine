// Cross-world shell: keep all original controls and provide stable focus + design semantics.
const app=document.getElementById('app');
const extras=['pulseBtn','genesisBtn','nexusBtn','infinityBtn','omnisBtn','aeternumBtn','celestiaBtn'];
for(const id of extras)document.getElementById(id)?.classList.add('portal-only');
const status=document.getElementById('status');status.setAttribute('role','status');
const desc=document.getElementById('description');desc.setAttribute('aria-live','polite');
const fallbackNames={sources:'Data provenance',searchDialog:'Explore data'};
function enhance(d){if(d.dataset.shellReady)return;d.dataset.shellReady='1';if(!d.getAttribute('aria-label')&&!d.getAttribute('aria-labelledby'))d.setAttribute('aria-label',fallbackNames[d.id]||d.querySelector('h2')?.textContent||'Research workspace');d.classList.add('transcendent-workspace');}
for(const d of document.querySelectorAll('dialog'))enhance(d);
new MutationObserver(entries=>{for(const entry of entries)for(const n of entry.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==='DIALOG')enhance(n);n.querySelectorAll?.('dialog').forEach(enhance);}}).observe(document.body,{childList:true,subtree:true});
// The data controls remain usable by keyboard or screen reader without manipulating the canvas.
const canvas=document.getElementById('overlay');canvas.addEventListener('focus',()=>app.classList.add('keyboard-view'));canvas.addEventListener('blur',()=>app.classList.remove('keyboard-view'));
