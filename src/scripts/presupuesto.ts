// A4 vectorial. Los textos se limitan a las opciones traducidas del configurador.
export function crearPDF(form:HTMLFormElement, amount:number, monthly:number){
 const fields=Array.from(form.querySelectorAll('select'));
 const lang=document.documentElement.lang;
 const en=lang==='en', ca=lang==='ca';
 const words=en?['Website estimate','Project scope','One-time cost','Monthly service','No maintenance','Estimate only, excluding VAT. Third-party subscriptions are separate.','Basic analytics and a gallery included.','Next step','Send me your selection on WhatsApp for a written quote within 24 hours.','From','Website design','No extras selected']:
 ca?['Pressupost orientatiu','El teu projecte','Pagament únic','Quota mensual','Sense manteniment','Estimació sense IVA. Les subscripcions externes es paguen a part.','Inclou analítica bàsica i galeria.','Següent pas','Envia’m la selecció per WhatsApp i et faré un pressupost per escrit en 24 h.','Des de','Disseny web','Sense extres']:
 ['Presupuesto orientativo','Tu proyecto','Pago único','Cuota mensual','Sin mantenimiento','Estimación sin IVA. Las suscripciones externas se pagan aparte.','Incluye analítica básica y galería.','Siguiente paso','Envíame tu selección por WhatsApp y te preparo un presupuesto por escrito en 24 h.','Desde','Diseño web','Sin extras'];
 const base=fields[1].selectedOptions[0];
 const extras=Array.from(form.querySelectorAll<HTMLInputElement>('input:checked'));
 const orange='0.73 0.235 0.092',ink='0.135 0.14 0.115',grey='0.32 0.32 0.28',white='1 1 1';
 const ops:string[]=[];
 const hex=(s:string)=>Array.from(s,c=>({ '€':128,'’':146,'·':183,'–':150 }[c]??(c.charCodeAt(0)<256?c.charCodeAt(0):63)).toString(16).padStart(2,'0')).join('');
 function txt(s:string,x:number,y:number,size=11,font='R',color=ink){
  ops.push('BT /'+font+' '+size+' Tf '+color+' rg '+x+' '+(842-y)+' Td <'+hex(s)+'> Tj ET');
 }
 function rect(x:number,y:number,w:number,h:number,c:string){ops.push(c+' rg '+x+' '+(842-y-h)+' '+w+' '+h+' re f')}
 function rule(y:number){rect(46,y,503,.65,'0.81 0.8 0.76')}
 rect(0,0,595,842,'0.985 0.98 0.965');
 for(let i=0;i<12;i++){
   const a=i*Math.PI/6,x=Math.cos(a),y=Math.sin(a);
   ops.push(orange+' RG 2.4 w '+(60+3*x)+' '+(788+3*y)+' m '+(60+14*x)+' '+(788+14*y)+' l S');
 }
 txt('Sergio García',84,60,18,'B');
 txt(new Intl.DateTimeFormat(en?'en-GB':ca?'ca-ES':'es-ES',{dateStyle:'medium'}).format(new Date()),434,58,11,'R',grey);
 rule(86);txt(words[0],46,141,34,'B');txt(words[1],46,185,19,'I',orange);
 let y=212;
 for(const f of [fields[0],fields[2]]){
  if(f.value){txt(f.dataset.label||'',46,y,10,'R',grey);txt(f.value,205,y,11,'B');y+=21}
 }
 rule(250);
 const item=(name:string,cost:string,line:number)=>{txt(name,46,line,12,'R');txt(cost,456,line,12,'B');rule(line+12)};
 item(words[10]+'  /  '+base.value.split(' · ')[0],(fields[1].selectedIndex===4?words[9]+' ':'')+base.dataset.cost+' €',276);
 extras.forEach((e,i)=>item(e.value,e.dataset.cost+' €',310+i*32));
 if(!extras.length)txt(words[11],46,314,11,'I',grey);
 rect(46,484,503,107,ink);
 txt(words[2],65,514,12,'B',white);txt(words[3],325,514,12,'B',white);
 txt((fields[1].selectedIndex===4?words[9]+' ':'')+amount+' €',65,553,22,'B',white);
 txt(monthly+' € / '+form.dataset.month,325,553,21,'B',white);
 txt(monthly?fields[3].value.split(' · ')[0]:words[4],325,574,10,'R',white);
 txt(words[5],46,618,11,'B');txt(words[6],46,638,11,'R',grey);
 txt(words[7],46,693,21,'I',orange);txt(words[8],46,717,11);
 rule(762);txt('sergiogarciaweb.com',46,792,11,'B');txt('info@sergiogarciaweb.com',220,792,10);txt('+34 620 650 597',457,792,10);
 const stream=ops.join('\n')+'\n';
 const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
 '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R /I 6 0 R >> >> /Contents 7 0 R >>',
 ...['Helvetica','Helvetica-Bold','Times-Italic'].map(font=>'<< /Type /Font /Subtype /Type1 /BaseFont /'+font+' /Encoding /WinAnsiEncoding >>'),
 '<< /Length '+stream.length+' >>\nstream\n'+stream+'endstream'];
 let doc='%PDF-1.4\n';
 const offsets=objects.map((o,i)=>{const pos=doc.length;doc+=(i+1)+' 0 obj\n'+o+'\nendobj\n';return String(pos).padStart(10,'0')+' 00000 n \n'});
 const xref=doc.length;
 doc+='xref\n0 8\n0000000000 65535 f \n'+offsets.join('')+'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';
 return new Blob([doc],{type:'application/pdf'});
}
