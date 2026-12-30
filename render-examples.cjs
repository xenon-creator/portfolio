(()=>{
const lime='#58ff86', coral='#ff997f', muted='#397461'
const label=(x,y,text,style='',align='middle')=>`<text x="${x}" y="${y}" text-anchor="${align}" class="${style}">${text}</text>`
const dot=(x,y,r=4,color=lime,pulse=false)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" class="${pulse?'beacon':''}"/>`
const line=(points,color=lime)=>`<polyline points="${points}" stroke="${color}" stroke-width="2" fill="none" pathLength="1" class="trace"/>`
const bar=(x,y,w,h,color)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${color}"/>`
const examples=[
 ['Alert queue',['All alerts','Urgent only'],i=>{
   const rows=[['Critical',4,coral],['High',7,'#ffce8f'],['Medium',13,lime],['Low',9,'#7dded0']]
   return [rows.map(([name,n,color],j)=>{
     const y=14+j*38,v=i&&j>1?0:n
     return label(0,y+14,name,'','start')+Array.from({length:14},(_,k)=>bar(94+k*16,y,13,18,k<v?color:'#193d39')).join('')+label(346,y+14,v)
   }).join(''),i?'11 alerts remain after filtering for high and critical severity.':'33 sample alerts grouped into four priority levels.']
 }],
 ['Finding sources',['Network','Web'],i=>{
   const names=i?['Page','Form','Header','Cookie']:['Host','Service','Port','OS']
   return [names.map((n,j)=>{
     const y=19+j*40
     return label(48,y+5,n)+line('91,'+y+' 145,80',muted)+dot(91,y)
   }).join('')+bar(145,58,82,44,'#1c4c3b')+label(186,85,i?'ZAP':'Nmap')+line('227,80 312,80')+dot(312,80,6,lime,true)+label(310,110,'Findings'),i?'Web application findings enter the same dashboard as network results.':'Network observations are grouped into findings for review.']
 }],
 ['Traffic baseline',['Normal flow','Outlier'],i=>{
   const ys=[99,87,94,75,84,90,86,95,80,90,87,79,82,i?18:94,79,96,87,84,90,94]
   return [bar(8,68,344,40,'#194438')+line(ys.map((y,j)=>[9+j*18,y].join(',')).join(' '))+dot(243,ys[13],5,i?coral:lime,true)+label(12,138,'Typical range','','start')+label(348,138,'Time →','','end'),i?'This flow stands out from the learned pattern. An analyst can review it.':'The shaded band illustrates typical flow activity. The model considers several features together.']
 }],
 ['Offline OCR',['Scan page','Extract text'],i=>{
   const page=bar(22,10,114,144,'#d2ffea')+bar(35,26,47,8,'#163831')+
     [76,89,70,82,44,73,87,56].map((w,k)=>bar(35,48+k*12,w,4,'#5b7c70')).join('')
   const scan=bar(10,70,138,19,'#34ff8855')+line('9,80 149,80')+dot(148,80,4,lime,true)
   const text=i?['CASE 042','Entry 01','Item received','Camera bag']:['Page 01','Camera scan','English','Offline']
   return [page+(i?line('141,80 181,80 174,74 181,80 174,86'):scan)+
     text.map((t,k)=>label(192,40+k*30,t,k===0?'value':'','start')).join(''),
     i?'Sample OCR output is ready for review before export to a searchable PDF or DOCX.':'A sample page is ready to scan. Choose Extract text to see the example transcription.']
 }],
 ['Company review',['Approve','Blacklist'],i=>{
   const names=['Request','Review',i?'Blocked':'Approved']
   return [line('44,68 316,68')+names.map((n,j)=>dot(44+j*136,68,20,'#143c33')+dot(44+j*136,68,7,i&&j===2?coral:lime,j===2)+label(44+j*136,115,n)).join(''),'The admin decision is recorded in the audit log. This example ends with a '+(i?'blocked':'verified')+' company.']
 }],
 ['Grading review',['High confidence','Low confidence'],i=>{
   const n=i?56:94
   return [label(12,35,'OCR → Semantic scoring','','start')+label(342,37,n+'%','value','end')+Array.from({length:25},(_,j)=>bar(12+j*13.5,60,10,42,j<n/4?(i?coral:lime):'#245044')).join('')+label(12,135,i?'Teacher review':'Suggested grade','','start'),i?'Low confidence sends this response to the teacher’s review queue.':'The percentage reflects confidence in the evaluation, not the student’s mark.']
 }],
 ['Terminal preview',['Python','JavaScript'],i=>{
   return [label(16,30,i?'main.js':'main.py','','start')+line('16,46 344,46',muted)+label(16,80,i?'console.log("Hello, X3NON")':'print("Hello, X3NON")','','start')+label(16,126,'> Hello, X3NON','value','start')+bar(198,108,9,21,lime),'Both snippets produce the same output. This preview shows a sample run without executing code.']
 }],
 ['Price model',['Horsepower','Engine size'],i=>{
   const errors=[13,-9,8,-22,6,-14,16,-4,-10,9,-15,13,-5,8,-6,4]
   return [line('24,12 24,133 350,133',muted)+label(38,24,'Price','','start')+label(345,154,i?'Engine size':'Horsepower','','end')+errors.map((e,j)=>dot(45+19*j,114-j*(i?4:6)+errors[i?15-j:j],4,'#86dace')).join('')+line(i?'35,116 343,51':'35,117 343,20'),'Each dot represents an example car. The line illustrates a linear fit with other features held constant.']
 }]
]
const fs=require('node:fs')
let index=0
const html=fs.readFileSync('dist/index.html','utf8').replace(/<figure class="demo">[\s\S]*?<\/figure>/g,()=>{
 const [title,options,render]=examples[index++]
 const name='chart'+index
 const controls=options.map((option,i)=>`<input type="radio" name="${name}" id="${name}-${i}" ${i?'':'checked'}><label for="${name}-${i}">${option}</label>`).join('')
 const panels=options.map((_,i)=>{
   const [image,summary]=render(i)
   return `<div class="plot"><svg viewBox="0 0 360 165" role="img" aria-label="${title} — ${options[i]}">${image}</svg><output>${summary}</output></div>`
 }).join('')
 return `<figure class="demo"><figcaption>${title}<span>Sample</span></figcaption>${controls}${panels}</figure>`
})
if(index!==examples.length)throw Error('Missing project')
fs.writeFileSync('dist/index.html',html)
})()
