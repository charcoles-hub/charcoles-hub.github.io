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
 // Trazado vectorial de public/favicon.svg en coordenadas PDF.
 ops.push(' q 0.5 0 0 -0.5 45 804 cm 0.1686 0.2902 0.6196 rg 14 0 m 50 0 l 57.73 0 64 6.27 64 14 c 64 50 l 64 57.73 57.73 64 50 64 c 14 64 l 6.27 64 0 57.73 0 50 c 0 14 l 0 6.27 6.27 0 14 0 c f 1 1 1 rg 25.3 53.43 m 24.5267 53.43 23.6667 53.3533 22.72 53.2 c 21.7733 53.0467 20.8833 52.8533 20.05 52.62 c 19.2167 52.3867 18.57 52.1367 18.11 51.87 c 17.8367 51.71 17.6333 51.5433 17.5 51.37 c 17.3667 51.1967 17.3 50.8967 17.3 50.47 c 17.01 41.37 l 17.01 40.5967 17.26 40.21 17.76 40.21 c 18.1867 40.21 18.4767 40.5567 18.63 41.25 c 19.15 43.46 l 20.4633 48.9867 22.92 51.75 26.52 51.75 c 28.4533 51.75 29.99 51.1033 31.13 49.81 c 32.27 48.51 32.84 46.6833 32.84 44.33 c 32.84 42.0433 32.25 39.9167 31.07 37.95 c 29.89 35.9767 28.0067 34.0233 25.42 32.09 c 22.5533 30.0367 20.4633 28.0533 19.15 26.14 c 17.8367 24.2267 17.18 22.1867 17.18 20.02 c 17.18 17.16 18.1767 14.87 20.17 13.15 c 22.1567 11.43 24.6967 10.57 27.79 10.57 c 28.95 10.57 30.0733 10.7067 31.16 10.98 c 32.24 11.2467 33.13 11.6333 33.83 12.14 c 34.0567 12.2933 34.24 12.4667 34.38 12.66 c 34.5133 12.8533 34.58 13.1033 34.58 13.41 c 34.75 22.17 l 34.75 22.83 34.5 23.16 34 23.16 c 33.6533 23.16 33.4033 22.8867 33.25 22.34 c 32.84 20.89 l 31.9867 17.9167 31.1067 15.7433 30.2 14.37 c 29.2933 12.9967 27.99 12.31 26.29 12.31 c 24.6233 12.31 23.2967 12.85 22.31 13.93 c 21.3233 15.0167 20.83 16.5467 20.83 18.52 c 20.83 20.18 21.3733 21.7633 22.46 23.27 c 23.54 24.7767 25.4333 26.6133 28.14 28.78 c 31.04 31.14 33.1567 33.4133 34.49 35.6 c 35.8233 37.78 36.49 40.11 36.49 42.59 c 36.49 44.75 36.0067 46.6433 35.04 48.27 c 34.0733 49.8967 32.75 51.1633 31.07 52.07 c 29.39 52.9767 27.4667 53.43 25.3 53.43 c f 0.663 0.741 0.949 rg 46.99 49.68 m 46.99 51.751 45.311 53.43 43.24 53.43 c 41.169 53.43 39.49 51.751 39.49 49.68 c 39.49 47.609 41.169 45.93 43.24 45.93 c 45.311 45.93 46.99 47.609 46.99 49.68 c f Q');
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
