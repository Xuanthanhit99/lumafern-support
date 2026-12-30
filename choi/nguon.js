function studioSource(url) {
 const params=url.searchParams
 if(params.has('diem'))return 'ban'
 const channel=params.get('via')
 if(['yt','fb','hub','rot','qr','yt2','fb2','qr2','zalo','ban'].includes(channel))return channel
 return params.has('fbclid')?'fb':'web'
}
function studioTrial(game,source){
 const seen=new Set()
 return function signal(action){
  if(seen.has(action))return
  seen.add(action)
  try{
   const id='dv11:'+game+':'+source+':'+action
   const last=Number(sessionStorage.getItem(id)||0)
   if(Date.now()-last<1800000)return
   sessionStorage.setItem(id,String(Date.now()))
   const key='dv11:'+new Date().toISOString().slice(0,10)+':'+game+':'+source+':'+action
   localStorage.setItem(key,String(Number(localStorage.getItem(key)||0)+1))
  }catch{}
 }
}
if(typeof module!=='undefined')module.exports={studioSource,studioTrial}
