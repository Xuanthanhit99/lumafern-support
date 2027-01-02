const first=[[0,1,2,1],[2,1,1,0],[2,0,2,0],[],[]]
function pour(board,i,j){
 const a=board[i],b=board[j]
 if(i===j||!a.length||b.length===4||(b.length&&a.at(-1)!==b.at(-1)))return null
 const next=board.map(x=>x.slice()),color=a.at(-1)
 while(next[i].at(-1)===color&&next[j].length<4)next[j].push(next[i].pop())
 return next
}
function solved(board){return board.every(a=>!a.length||(a.length===4&&a.every(c=>c===a[0])))}
if(typeof module!=='undefined')module.exports={first,pour,solved}
else{
 const get=id=>document.getElementById(id)
 const names=['Trắng','Tím','Xanh'],marks=['●','▲','✦']
 let historyBoards=[first],selected=-1
 const url=new URL(location.href)
 const target=Number(url.searchParams.get('diem'))
 const from=studioSource(url)
 const signal=studioTrial('mau',from)
 signal('open')
 get('app').addEventListener('click',()=>signal('store'))
 const app=new URL(get('app').href)
 app.searchParams.set('ct','dv_'+from+'_mau_10')
 get('app').href=app.href
 if(Number.isInteger(target)&&target>=3&&target<=500)get('goal').textContent='Bạn mình hết '+target+' lượt. Mình thử ít hơn nhé!'
 function draw(message){
 const board=historyBoards.at(-1),count=historyBoards.length-1,win=solved(board)
 get('count').textContent=count+' lượt'+(count<=10?' / 10':'')
 if(!count&&!(Number.isInteger(target)&&target>=3&&target<=500))get('goal').textContent=selected===0?'Chạm bình 4 đang sáng để rót màu tím.':'Chạm bình 1 rồi bình 4 để rót lớp tím đầu tiên.'
 if(count)get('goal').textContent=win?'Bạn đã gom đủ ba màu!':count===1&&board[1].at(-1)===0&&!board[4].length?'Chạm bình 2 rồi bình 5 để rót màu trắng.':'Chọn một bình rồi rót vào bình trống hoặc cùng màu.'
 get('undo').disabled=!count
 get('msg').textContent=win?'Xong trong '+count+' lượt! Đố bạn bè phá kỷ lục nhé.':message
 get('rack').replaceChildren(...board.map((layers,i)=>{
 const btn=document.createElement('button')
 btn.setAttribute('aria-pressed',String(i===selected))
 btn.setAttribute('aria-label','Bình '+(i+1)+': '+(layers.slice().reverse().map(c=>names[c]).join(', ')||'trống'))
 btn.innerHTML=layers.slice().reverse().map(c=>'<span class="c'+c+'">'+marks[c]+'</span>').join('')
 btn.disabled=win
 if(count===1&&board[1].at(-1)===0&&!board[4].length&&((selected<0&&i===1)||(selected===1&&i===4)))btn.classList.add('cue')
 if(!count&&((selected<0&&i===0)||(selected===0&&i===3)))btn.classList.add('cue')
 btn.onclick=()=>{
 if(layers.length)signal('touch')
 if(selected===-1||selected===i){
 selected=layers.length&&selected!==i?i:-1
 draw(selected<0?'Chọn bình có màu trước.':'Chọn bình trống hoặc cùng màu trên cùng.')
 }else{
 const next=pour(board,selected,i)
 if(next){historyBoards.push(next);selected=-1;signal('start');if(solved(next))signal('finish')}
 draw(next?(historyBoards.length===2?'Được rồi! Giờ rót trắng từ bình 2 sang bình 5.':'Gom mỗi màu về một bình.'):'Bình đầy hoặc khác màu. Chọn bình đích khác nhé.')
 }
 }
 return btn
 }))
 get('share').onclick=async()=>{
 const link=new URL(location.pathname,location.origin)
 link.searchParams.set('via','ban')
 if(win)link.searchParams.set('diem',count)
 const text=win?'Mình xếp xong trong '+count+' lượt. Bạn phá được không?':'Bạn gom được ba màu trong 10 lượt không?'
 try{
 if(navigator.share)await navigator.share({title:'Color Kingdom',text,url:link.href})
 else{await navigator.clipboard.writeText(text+' '+link.href);get('msg').textContent='Đã chép lời thách đấu và liên kết.'}
 }catch(e){if(e.name!=='AbortError')get('msg').textContent=link.href}
 }
 }
 get('undo').onclick=()=>{if(historyBoards.length>1)historyBoards.pop();selected=-1;draw('Đã lùi một lượt.')}
 get('reset').onclick=()=>{historyBoards=[first];selected=-1;draw('Ván mới. Chọn bình đầu tiên.')}
 draw('Bình viền vàng là gợi ý. Bạn có thể thử cách khác.')
}
