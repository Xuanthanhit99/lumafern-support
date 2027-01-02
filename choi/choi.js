const seaMap='sea,reef,storm,cargo,storm,beacon,lighthouse,storm,storm,cargo,sea,sea,cargo,storm,sea,sea,sea,reef,sea,sea,sea,sea,reef,fuel,sea,sea,reef,sea,sea,sea,storm,storm,reef,beacon,sea,sea,sea,reef,sea,sea,sea,reef,sea,sea,beacon,sea,fuel,sea,reef'.split(',')
function near(a,b,n){return Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1}
function turn(state,i){
 if(!Number.isInteger(i)||i<0||i>=state.cells.length||state.done)return
 const s={...state,cells:state.cells.slice(),steps:state.steps+1}
 if(s.sea){
 const tile=seaMap[i],cost=tile==='storm'?3:1
 if(!near(s.pos,i,7)||tile==='reef'||s.fuel<cost||(tile==='lighthouse'&&s.lights<2))return
 s.pos=i;s.fuel-=cost
 if(!s.cells[i]){
 if(tile==='fuel')s.fuel=Math.min(19,s.fuel+7)
 if(tile==='cargo')s.box++
 if(tile==='beacon')s.lights++
 }
 s.cells[i]=true;s.done=i===6
 }else{
 if(s.cells[i])return
 const side=state.steps%2+1
 const gain=1+s.cells.filter((owner,j)=>owner===side&&near(i,j,5)).length
 s.points=s.points.slice();s.points[side-1]+=gain;s.cells[i]=side;s.done=s.steps===25
 }
 return s
}
function start(sea){return {sea,steps:0,cells:Array(sea?49:25).fill(0),pos:42,fuel:19,lights:0,box:0,points:[0,0],done:false}}
if(typeof module!=='undefined')module.exports={start,turn,near}
else{
 const el=id=>document.getElementById(id),sea=document.body.dataset.game==='bien',n=sea?7:5
 const signs={reef:'🪨',storm:'⚡',beacon:'🔥',cargo:'📦',fuel:'⛽',lighthouse:'🗼',sea:''}
 const names={reef:'Đá',storm:'Bão',beacon:'Đèn',cargo:'Hàng',fuel:'Kho',lighthouse:'Hải đăng',sea:'Biển'}
 const historyList=[start(sea)],colors=['','Vàng','Ngọc']
 const url=new URL(location.href),goal=url.searchParams.get('diem')
 const dest=new URL(el('load').href)
 if(goal&&/^[0-9]{1,3}$/.test(goal))el('goal').textContent='Bạn bè thách bạn vượt '+goal+' điểm.'
 const src=studioSource(url)
 const signal=studioTrial(document.body.dataset.game,src)
 const heading=document.querySelector('h1'),original=heading.textContent,initialGoal=el('goal').textContent
 signal('open')
 el('load').addEventListener('click',()=>signal('store'))
 dest.searchParams.set('ct','dv_'+src+'_'+document.body.dataset.game+'_demo11');el('load').href=dest.href
 function render(){
 const s=historyList.at(-1),[a,b]=s.points
 heading.textContent=!s.steps?original:s.done?'Kết quả ván chơi':sea?'Đã bật '+s.lights+'/2 đèn • Bước '+s.steps:'Đến lượt '+colors[s.steps%2+1]+' • '+(25-s.steps)+' ô trống'
 el('goal').textContent=!s.steps?initialGoal:s.done?'Tải bản iPhone để chơi tiếp.':sea?(s.lights===2?'Tìm đường tới tháp ở góc phải trên.':'Đi qua 🔥 để bật đèn. Tránh bão ⚡ tốn 3 nhiên liệu.'):'Đặt sát quân cùng màu để cộng điểm. Số trên ô là điểm bạn nhận.'
 let score=sea?100+20*s.box+10*(s.lights-2)+s.fuel-s.steps:Math.max(a,b)
 el('score').textContent=sea?'⛽ '+s.fuel+' / 19　🔥 '+s.lights+' / 2　📦 '+s.box:'🟡 Vàng '+a+'　•　🟢 Ngọc '+b
 el('board').replaceChildren(...s.cells.map((owner,i)=>{
 let button=document.createElement('button'),next=turn(s,i),type=seaMap[i]
 button.disabled=!next
 button.setAttribute('aria-label','Hàng '+(Math.floor(i/n)+1)+', cột '+(i%n+1)+' · '+(sea?(i===s.pos?'Tàu':owner?'Đã ghé':names[type]):colors[owner]||'Cộng '+(next?next.points[s.steps%2]-s.points[s.steps%2]:0)))
 button.textContent=sea?(s.pos===i?'⛵':owner&&['beacon','cargo','fuel'].includes(type)?'✓':signs[type]):owner?['','🟡','🟢'][owner]:next?'+'+(next.points[s.steps%2]-s.points[s.steps%2]):''
 button.className=sea?(i===s.pos?'boat':type):owner?'taken':''
 if(!s.steps && i===(sea?43:12))button.classList.add('cue')
 button.onclick=()=>{if(next){signal('touch');historyList.push(next);signal('start');if(next.done)signal('finish');render()}}
 return button
 }))
 el('status').textContent=s.done?(sea?'Đã cập bến! '+score+' điểm sau '+s.steps+' bước.':a===b?'Hòa!':(a>b?'Vàng':'Ngọc')+' thắng '+score+'–'+Math.min(a,b)+'!'):sea?(!el('board').querySelector('button:enabled')?'Mắc kẹt! Lùi một bước nhé.':s.lights<2?'Chạm ô sáng để bật đủ 2 đèn hiệu.':'Đưa tàu về tháp ở góc trên bên phải.'):'Lượt '+colors[s.steps%2+1]+' · Chọn một ô trống.'
 if(!s.steps)el('status').textContent=sea?'Đi sang phải 2 ô để bật đèn đầu tiên.':'Vàng đi trước. Đặt cạnh quân cùng màu để được thêm điểm.'

 el('undo').disabled=!s.steps
 el('share').onclick=async()=>{
 const link=new URL(location.pathname,location.origin)
 link.searchParams.set('via','ban')
 if(s.done)link.searchParams.set('diem',score)
 const text=s.done?'Mình đạt '+score+' điểm. Bạn vượt được không?':sea?'Bạn về được hải đăng với 19 nhiên liệu không?':'Đấu với mình một ván trên cùng điện thoại nhé!'
 try{if(navigator.share)await navigator.share({text,url:link.href});else{await navigator.clipboard.writeText(text+' '+link.href);el('status').textContent='Đã chép liên kết.'}}catch(e){if(e.name!=='AbortError')el('status').textContent=link.href}
 }
 }
 el('undo').onclick=()=>{if(historyList.length>1)historyList.pop();render()}
 el('restart').onclick=()=>{historyList.length=1;render()}
 render()
}
