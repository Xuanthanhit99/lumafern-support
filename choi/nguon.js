function studioSource(url) {
 const params=url.searchParams
 if(params.has('diem'))return 'ban'
 const channel=params.get('via')
 if(['yt','fb','hub','rot','qr','yt2','fb2','qr2','zalo','ban'].includes(channel))return channel
 return params.has('fbclid')?'fb':'web'
}
function studioTrial(game,source){
 const testing=new URL(location.href).searchParams.get('test')==='studio'
 const seen=new Set()
 return function signal(action){
  if(seen.has(action))return
  seen.add(action)
  try{
   if(!testing){
   const id='dv11:'+game+':'+source+':'+action
   const last=Number(sessionStorage.getItem(id)||0)
   if(Date.now()-last<1800000)return
   sessionStorage.setItem(id,String(Date.now()))
   const key='dv11:'+new Date().toISOString().slice(0,10)+':'+game+':'+source+':'+action
   localStorage.setItem(key,String(Number(localStorage.getItem(key)||0)+1))
   }
  }catch{}
  try{
   const event=testing?'test':action
   const endpoint='https://dao-co-qa.up.railway.app/trial/'+game+'/'+source+'/'+event
   fetch(endpoint,{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store'}).catch(()=>{})
  }catch{}
 }
}
if(typeof module!=='undefined')module.exports={studioSource,studioTrial}
