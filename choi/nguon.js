// The campaign is allowlisted. Never include personal identifiers or the referring URL.
function studioSource(url) {
  const p=url.searchParams
  if(p.has('diem'))return 'ban'
  const via=p.get('via')
  if(['fb','yt','qr','fb2','yt2','qr2','zalo','ban','hub','rot','web'].includes(via))return via
  if(p.has('fbclid'))return 'fb'
  try{
    const host=new URL(document.referrer).hostname
    if(/(^|\.)(facebook\.com|fb\.com)$/.test(host))return 'fb'
    if(/(^|\.)(youtube\.com|youtu\.be)$/.test(host))return 'yt'
  }catch{}
  return 'web'
}
function studioTrial(game,source){
  const testing=new URL(location.href).searchParams.get('test')==='studio'
  const pending=new Set(),sent=new Set()
  return function signal(action){
    if(pending.has(action)||sent.has(action))return
    const id='dv11:'+game+':'+source+':'+action
    try{
      if(!testing&&Date.now()-Number(sessionStorage.getItem(id)||0)<1800000)return
    }catch{}
    const endpoint='https://dao-co-qa.up.railway.app/trial/'+game+'/'+source+'/'+action+(testing?'/test':'')
    pending.add(action)
    function record(){
      pending.delete(action)
      sent.add(action)
      if(!testing)try{sessionStorage.setItem(id,String(Date.now()))}catch{}
    }
    async function send(retry=true){
      try{
        const r=await fetch(endpoint,{method:'POST',mode:'cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store'})
        if(r.status===204){record();return}
        if(retry && (r.status===503||r.status===502)){setTimeout(()=>send(false),900);return}
      }catch{
        if(retry&&navigator.onLine===false){window.addEventListener('online',()=>send(false),{once:true});return}
      }
      pending.delete(action)
    }
    send()
  }
}
if(typeof module!=='undefined')module.exports={studioSource,studioTrial}
