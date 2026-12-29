/* Moteur commun : dessine la caisse (écrans refaits d'après la vidéo filmée en magasin) et joue le scénario V de chaque vidéo.
   V = {intro:[label,titre,sous-titre], pas:[{s,e,titre,texte,lib}], cams, taps, rings, bulles, ecrans:[[t,nom]], etat(t,api), coches, fin:{t,texte}} */
const $=id=>document.getElementById(id);
const clamp=x=>Math.min(1,Math.max(0,x)),pr=(t,a,b)=>clamp((t-a)/(b-a)),eOut=x=>1-Math.pow(1-x,3),eIn=x=>x*x*x;
const eIO=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,eBack=x=>1+2.70158*Math.pow(x-1,3)+1.70158*Math.pow(x-1,2),lerp=(a,b,x)=>a+(b-a)*x;
const box=(x,y,w,h,c,txt='',id='')=>`<div class="${c}"${id?` id="${id}"`:''} style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${txt}</div>`;
const B=(x,y,w,h,txt,id='',c='')=>box(x,y,w,h,'b '+c,txt,id);
const T=(x,y,txt,id='',st='')=>`<div class="t"${id?` id="${id}"`:''} style="left:${x}px;top:${y}px;${st}">${txt}</div>`;
const R=(x,y,w,txt,id='',st='')=>`<div class="t r"${id?` id="${id}"`:''} style="left:${x}px;top:${y}px;width:${w}px;${st}">${txt}</div>`;
const ico=d=>`<svg width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const NAV=[['Client','<path d="M3 13l5-4 5 4v7H3z"/><path d="M12 9V4h6l3 3v13h-8"/>'],['Offres/\nPromotions','<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>'],['Pizza','<path d="M4 20L20 11l-5-6z"/><circle cx="13" cy="11" r="1"/><circle cx="10" cy="15" r="1"/>'],['Extras','<path d="M5 9h5v11H5z"/><path d="M7.500 9V4"/><path d="M12 15h9v5h-9z"/>'],['Coupons','<circle cx="6" cy="6" r="2"/><circle cx="6" cy="12" r="2"/><path d="M8 7l9 6M8 11l9-6"/><path d="M10 20h10v-6" stroke-dasharray="2 2"/>'],['Paiements','<path d="M6 21h12V9H6z"/><path d="M8 9V4h8v5"/><path d="M9 13h6M9 17h6"/>'],['Terminer','<path d="M5 5l9 9M14 7v8H6"/>']];
const NY=i=>190+i*144.3;
const nav=()=>box(1330,44,270,144,'b red nav','Quitter Command<span style="position:absolute;right:26px;bottom:8px;font-size:64px;font-weight:900">X</span>')+NAV.map(([n,d],i)=>box(1330,NY(i),270,140,'b nav',n+ico(d),'nav'+i)).join('');
/* V.surplace : client au comptoir (pas de numéro ni d'adresse, nom tapé pendant la vidéo). V.paye : payé tout de suite. */
const TEL=V.surplace?'':'0400 12 34 56',NOM=`<span class="nom">${V.surplace?'':'DUPONT'}</span>`,ADR=V.surplace?['','','','']:['RUE DES LILAS','1050','IXELLES','12'],PX='€18,50',DU=V.paye?'€0,00':PX,MNT=V.paye?PX:'€0,00',TARD=V.paye?'€0,00':PX;
const ticket=k=>box(0,44,300,1156,'','','')+`<div style="left:0;top:44px;width:300px;height:1156px;background:#D9DEF3"></div><div style="left:0;top:44px;width:300px;height:150px;background:#A9B2D4"></div>`+T(14,56,NOM+'\n'+TEL,'','font-size:23px')+T(14,150,'Pick-Up','','font-size:26px;font-weight:800');
const lignePizza=id=>`<div id="${id}" style="left:0;top:194px;width:300px;height:140px;background:#fff">${T(14,12,'1 12" (30cm) Italian\nBBQ Chicken','','font-size:23px')}${R(0,92,284,PX,'','font-weight:800')}</div>`;
const totalG=(id)=>`<div style="left:0;top:1080px;width:300px;height:120px;background:#A9B2D4">${T(14,14,'Payé\nTotal','','')}${R(0,14,284,'€0,00\n<span id="'+id+'">€0,00</span>','','')}</div>`;
const tete=(x,n)=>`<div style="left:${x}px;top:44px;width:${1320-x}px;height:110px;background:linear-gradient(#5468E0,#7D9CF0)"></div><div class="h" style="left:${x+26}px;top:58px">${n}</div><div style="left:${x}px;top:140px;width:560px;height:5px;background:#fff"></div>`;
const tabs=(x,l)=>l.map((n,i)=>B(x+i*205,1096,195,92,n,'',i?'':'cur')).join('');
const E={
appels:()=>`<div class="h" style="left:26px;top:56px">Identifiant Appels</div>`+T(560,66,'Sélectionner Ligne Identifiant Appel','','font-size:28px;font-weight:700')+B(980,130,150,110,'Suspendre')+B(1150,130,170,110,'Quitter\nProgramme','','red')
 +[0,1,2,3,4,5].map(i=>B(40+(i%4)*318,270+(i>3?290:0),300,270,i||V.surplace?'Ligne# '+(i+1):`<span>Ligne# 1<br><b style="font-size:27px">${TEL}</b><br>${NOM}<br><b id="chrono" style="font-size:52px;display:block;margin:12px 0 0 110px">00:05</b></span>`,'li'+(i+1),'line')).join('')
 +B(40,880,150,100,'Connexion','','green')+B(205,880,170,100,'Déconnexion','','red')+B(390,880,130,100,'Temps')+B(1080,960,220,110,'VAE','','red')+tabs(40,['Identifiant\nAppels','Commandes\ndu jour','Unpaid\nNon-Delivery','Liste Appels\nIdentifiés']),
offres:()=>tete(0,'Offres/Promotions')+`<div style="left:480px;top:56px;width:820px;height:104px;background:#EEF1FF;border-radius:16px;box-shadow:0 0 0 3px #4A59B8"></div>`+T(504,68,'Proposez une boisson, une entrée ou un dessert\nen plus d\'un plat.','','font-size:31px;font-weight:800;font-style:italic')
 +box(24,190,626,880,'pan')+box(24,190,626,38,'ph','Adresse Client')+T(48,244,NOM+(V.surplace?'':'\n12 RUE DES LILAS'))+T(48,340,'Total Nb Commandes\nMontant Total\nDate Dernière Commande','','color:#5A648F')
 +box(48,500,580,130,'pan')+T(70,508,'Numéro Téléphone')+box(68,550,340,58,'in',TEL)+box(24,660,626,38,'ph','LIV / VAE')+B(48,714,170,120,'Delivery','bDel')+B(234,714,170,120,'Pick-Up','bPick')+B(420,714,170,120,'Dine-In','bDine')+box(24,860,626,38,'ph','Différée DTO')+B(48,914,170,120,'Priorité')+B(234,914,170,120,'Heure\nSouhaitée')
 +box(672,190,630,880,'pan')+box(672,190,630,38,'ph','Accueil_Offres')+[1,2,3,4].map(i=>B(720,60+i*195,530,175,'Promo du moment '+i)).join('')+tabs(24,['LIV / VAE\nOffres','Plus\nd\'Offres']),
pizza:()=>ticket()+lignePizza('lp')+totalG('totP')+tete(310,'Pizza')+B(560,56,170,90,'Ajout\nPizza','bAjout','green')+B(742,56,90,90,'▼','bM')+box(844,56,100,90,'in','1','')+B(956,56,90,90,'▲','bP')+B(1058,56,190,90,'Supprimer\nPizza','bSup','red')+T(336,158,'Sélectionner Taille Pizza, Pâte et Ingrédients','','font-weight:700')
 +box(326,200,980,160,'pan')+box(326,200,980,38,'ph','Taille')+['10"\n(25cm)','12"\n(30cm)','14"\n(35cm)','16"\n(40cm)','9"\n(22cm)'].map((n,i)=>B(342+i*160,248,148,102,n,'ta'+i)).join('')
 +box(326,372,980,160,'pan')+box(326,372,980,38,'ph','Crust')+['Hand\nTossed','Italian','Gluten\nfree','Cheesy\nCrust','Thin\nCrispy','Detroit\nPizza'].map((n,i)=>B(342+i*160,420,148,102,n,'cr'+i)).join('')
 +box(326,544,980,536,'pan')+box(326,544,980,38,'ph','Specialty Pizzas')+['(GF)\nPepperoni','4 Cheeses','4 Seasons','À Volonté','American Supreme\nMeatlovers','Basic','BBQ\nChicken','BBQ Chicken\nBacon','BBQ\nGrill','Cannibale','Cannibale\nDetroit','▶'].map((n,i)=>B(342+(i%3)*318,594+Math.floor(i/3)*121,i==11?140:304,110,n,'sp'+i)).join('')
 +tabs(326,['Carte\nPizzas','Moitié -\nMoitié','Ingrédients','Instructions\nCuisson']),
client:()=>tete(0,'Client')+T(440,60,'Mise à jour Information\nClient et Commentaires','','font-size:27px;font-weight:700')+box(24,170,1280,460,'pan')+box(24,170,1280,38,'ph','Adresse Client')
 +[['Téléphone #',TEL,380],['Nom',NOM,620],['Adresse',ADR[0],620],['Postal',ADR[1],240],['Ville, Région',ADR[2],320]].map(([a,v,w],i)=>T(50,238+i*74,a,'','font-size:28px')+box(260,228+i*74,w,58,'in',v)).join('')+T(900,340,'No.')+box(900,376,120,58,'in',ADR[3])
 +box(24,650,630,330,'pan')+box(24,650,630,38,'ph','Instructions Livraison')+box(44,704,590,256,'in')+box(674,650,630,330,'pan')+box(674,650,630,38,'ph','Commentaires Client')+box(694,704,590,256,'in')+tabs(24,['Adresse','Informations','Historique\nCde','Coupons','Sur\ncompte']),
paiement:()=>`<div style="left:300px;top:44px;width:1030px;height:1156px;background:#2C37BE"></div>`+ticket()+`<div style="left:0;top:334px;width:300px;height:746px;background:#4FB765"></div><div id="cash" style="left:0;top:194px;width:300px;height:140px;background:#fff">${T(14,12,'Cash','cashT','font-weight:800')}<div id="nol" style="left:0;top:92px;width:260px;height:36px;background:#F0603A;font-weight:700;font-size:23px;line-height:36px;padding-left:14px">Now or Later?</div>${R(0,92,284,PX,'cashP','font-weight:800')}</div>`+totalG('totQ')+tete(310,'Betaling')+B(920,56,150,90,'Nouveau','','off')+B(1084,56,170,90,'Supprimer','','red')
 +box(326,170,980,244,'pan')+['Espèces','Chèque','Trade\nRec.','Credit\nCard','Crédit','Cadeau','Voucher','Gift\nCertificate','Points','Credit Card\n(Manual)','Gift Card\n(Manual)'].map((n,i)=>B(342+(i%6)*160,184+Math.floor(i/6)*112,148,102,n,'me'+i,i==0||i==3?'':'off')).join('')
 +box(326,428,440,130,'pan')+B(342,440,196,106,'Maintenant','bNow')+B(552,440,196,106,'Plus tard','bLater')+box(326,572,440,240,'pan')+T(346,604,'Soumis :','','font-size:34px;font-weight:800')+box(540,592,206,66,'in',PX,'soumis')+box(784,428,522,440,'pan')+['7','8','9','4','5','6','1','2','3','<','0',','].map((n,i)=>B(798+(i%3)*166,440+Math.floor(i/3)*106,160,98,n)).join('')
 +box(784,884,522,300,'pan')+T(804,894,'Payé précédemment :\nPayé maintenant :\nPayer plus tard :\nSolde dû :\nA rendre','','font-size:32px;font-weight:700;line-height:1.75')+R(1100,894,190,'€0,00\n<span id="nowV">€0,00</span>\n<span id="later">€0,00</span>\n<span id="dueV">'+PX+'</span>\n€0,00','','font-size:32px;font-weight:700;line-height:1.75'),
recap:()=>ticket()+lignePizza('lr')+totalG('totR')+tete(310,'Terminer')+T(700,74,'Récapituler Commande','','font-size:32px;font-weight:800')+box(326,170,980,900,'pan')+T(350,190,'Résumé Commande')+box(620,186,664,270,'in','')+T(642,204,'1 12" (30cm) Italian\nBBQ Chicken','','font-size:36px;font-weight:800')
 +T(350,500,'Votre Total est de : <b>'+PX+'</b>\nDésirez-vous autre chose ?'+(TEL?'\nVotre numéro de téléphone est le :\n<b>'+TEL+'</b>':''),'','font-size:34px;line-height:1.5')+B(350,860,220,130,'Accepter','bAcc')+T(760,800,'Payé précédemment\nPayé maintenant :\nPayer plus tard :\nSolde dû :\nA rendre','','font-size:30px;font-weight:700;line-height:1.7')+R(1090,800,190,'€0,00\n'+MNT+'\n'+TARD+'\n'+DU+'\n€0,00','','font-size:30px;font-weight:700;line-height:1.7')+tabs(326,['Confirmer\nCommande'])
 +`<div id="pop" style="left:400px;top:330px;width:800px;height:520px;background:linear-gradient(#7FB0F0 0,#5E7BE4 110px,#2A35A8 112px);box-shadow:0 24px 60px rgba(0,0,0,.5),0 0 0 4px #10173F">${T(40,30,'Commande Terminée ?','','color:#fff;font-size:44px;font-weight:800')}${T(40,150,'Numéro de commande : 14\nBalance : '+DU,'','color:#fff;font-size:38px;font-weight:800')}${B(180,330,200,140,'Oui','bOui','green')}${B(420,330,200,140,'Non','','red')}</div>`
};
const ACT={appels:-1,offres:1,pizza:2,client:0,paiement:5,recap:6};
const names=[...new Set(V.ecrans.map(e=>e[1]))],N=V.pas.length,G=N>6?8:14,SW=(882-G*(N-1))/N,RES=V.resume||V.pas.map(p=>p.resume||p.titre),NR=RES.length,CH=V.chap||V.pas.map((p,i)=>[p.lib,i,i]);
$('stage').innerHTML=`<div class="ilbl" id="iL">${V.intro[0]}</div><div class="ittl" id="iT">${V.intro[1]}</div><div class="isub" id="iS">${V.intro[2]}</div>`
+V.pas.map((p,i)=>`<div class="hdr" id="h${i}"><div class="pill">ÉTAPE ${i+1} / ${N}</div><div class="ttl">${p.titre}</div></div><div class="ftr" id="f${i}">${p.texte}</div>`).join('')
+`<div id="win">${V.scene||''}<div id="device"><div id="screen">${names.map(n=>`<div class="scr" id="s_${n}">${E[n]()}</div>`).join('')}<div id="navbar" class="scr">${nav()}</div>
<div class="top"><div style="left:16px">Ligne 1</div><div style="left:240px">Hôtesse : Léa</div><div style="left:640px">Heure VAE 8 - 13</div><div style="left:1400px">18:00</div></div>
${(V.rings||[]).map((r,i)=>`<div class="ring" id="rg${i}" style="left:${r[2]}px;top:${r[3]}px;width:${r[4]}px;height:${r[5]}px"></div>`).join('')}${V.taps.map((_,i)=>`<div class="tap" id="tp${i}"><i class="rp"></i><i class="c"></i></div>`).join('')}</div></div>
${(V.bulles||[]).map((b,i)=>`<div class="bub ${b[2]}" id="bu${i}" style="top:${b[3]}px"><small>${b[2]=='me'?'TOI':'CLIENT'}</small>${b[4]}</div>`).join('')}
<div id="check"><svg width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg></div></div>`
+`<div id="prog">${V.pas.map((p,i)=>`<div class="seg" style="left:${i*(SW+G)}px;width:${SW}px"><i></i></div>`).join('')}${CH.map(c=>`<div class="seglbl" style="left:${c[1]*(SW+G)-G/2}px;width:${(c[2]-c[1]+1)*(SW+G)}px">${c[0]}</div>`).join('')}</div>`
+`<div class="ilbl" id="oL" style="top:400px">EN RÉSUMÉ</div>`+RES.map((p,i)=>`<div class="orow" id="o${i}" style="top:${480+i*128}px"><div class="n">${i+1}</div>${p}</div>`).join('')+`<div class="obye" id="oB" style="top:${560+NR*128}px">${V.fin.texte}</div>`;
const api={nom:v=>document.querySelectorAll('.nom').forEach(e=>{e.textContent=v}),on:(id,v)=>$(id).classList.toggle('on',v),off:(id,v)=>$(id).classList.toggle('off',v),txt:(id,s)=>{$(id).textContent=s},show:(id,o)=>{$(id).style.opacity=o;$(id).style.visibility=o>.001?'inherit':'hidden'}};
function bloc(el,t,s,e,dy=44){const i=eOut(pr(t,s,s+.5)),o=eIn(pr(t,e-.32,e)),op=i*(1-o);el.style.opacity=op;el.style.transform=`translateY(${(1-i)*dy-o*28}px)`;el.style.visibility=op>.001?'visible':'hidden'}
function tapA(el,t,q,x,y){const c=el.children[1],p=el.children[0];el.style.left=x+'px';el.style.top=y+'px';const a=pr(t,q-.4,q-.12),o=pr(t,q+.3,q+.6);const sc=t<q-.12?lerp(1.35,1,eOut(a)):t<q?lerp(1,.78,pr(t,q-.12,q)):lerp(.78,1,eOut(pr(t,q,q+.18)));c.style.opacity=eOut(a)*(1-o);c.style.transform=`scale(${sc})`;const r=pr(t,q,q+.55);p.style.opacity=t>=q&&r<1?.9*(1-r):0;p.style.transform=`scale(${lerp(.7,2.6,eOut(r))})`}
function render(t){
  const F=V.fin.t;
  [['iL',.15],['iT',.3],['iS',.55]].forEach(([id,s])=>bloc($(id),t,s,2.85+(s-.15)*.3,60));
  V.pas.forEach((p,i)=>{bloc($('h'+i),t,p.s+.05,p.e);bloc($('f'+i),t,p.s+.18,p.e,30);document.querySelectorAll('.seg i')[i].style.width=pr(t,p.s,p.e)*100+'%'});
  CH.forEach((c,i)=>{const s=V.pas[c[1]].s,e=V.pas[c[2]].e;document.querySelectorAll('.seglbl')[i].style.color=t>=s&&t<e?'#FFA24D':t>=e?'rgba(255,255,255,.7)':'rgba(255,255,255,.38)'});
  $('prog').style.opacity=eOut(pr(t,2.9,3.4))*(1-pr(t,F-.1,F+.3));
  let c=V.cams[0].slice(1);for(const m of V.cams.slice(1)){if(t>=m[0]+.75){c=m.slice(1);continue}if(t>m[0]){const x=eIO(pr(t,m[0],m[0]+.75));c=[lerp(c[0],m[1],x),lerp(c[1],m[2],x),Math.exp(lerp(Math.log(c[2]),Math.log(m[3]),x))]}break}
  const d0=V.device||2.75,op=eOut(pr(t,d0,d0+.6))*(1-pr(t,F-.1,F+.3)),z=c[2];
  $('device').style.opacity=op;$('win').style.visibility=t>2.7&&t<F+.3?'visible':'hidden';
  $('device').style.transform=`translate(${540-z*(c[0]+28)}px,${480-z*(c[1]+28)+(1-eOut(pr(t,d0,d0+.8)))*120}px) scale(${z})`;
  let cur=V.ecrans[0][1];V.ecrans.forEach(e=>{if(t>=e[0])cur=e[1]});
  names.forEach(n=>{$('s_'+n).style.visibility=n==cur?'visible':'hidden'});
  for(let i=0;i<7;i++){$('nav'+i).classList.toggle('on',ACT[cur]==i)}$('navbar').style.opacity=cur=='appels'?.35:1;
  V.taps.forEach((q,i)=>{tapA($('tp'+i),t,q[0],q[1],q[2]);if(q[3])$(q[3]).classList.toggle('dn',t>=q[0]-.06&&t<q[0]+.2)});
  (V.rings||[]).forEach((r,i)=>{const e=$('rg'+i);e.style.opacity=pr(t,r[0],r[0]+.3)*(1-pr(t,r[1]-.3,r[1]));e.style.transform=`scale(${1+.015*Math.sin((t-r[0])*9)})`});
  (V.bulles||[]).forEach((b,i)=>{const e=$('bu'+i),k=pr(t,b[0],b[0]+.4),o=pr(t,b[1]-.25,b[1]);e.style.opacity=Math.min(1,k*2.5)*(1-o);e.style.transform=`scale(${lerp(.7,1,eBack(k))})`;e.style.transformOrigin=b[2]=='me'?'0 100%':'100% 100%'});
  let ck=0,co=0;(V.coches||[]).forEach(q=>{if(t>=q&&t<q+1.1){ck=eBack(pr(t,q,q+.4));co=Math.min(1,(t-q)*8)*(1-pr(t,q+.8,q+1.1))}});$('check').style.opacity=co;$('check').style.transform=`scale(${Math.max(0,ck)})`;
  V.etat(t,api);
  bloc($('oL'),t,F+.25,999);RES.forEach((_,i)=>{const s=F+.4+i*.15,e=$('o'+i),k=eOut(pr(t,s,s+.5));e.style.opacity=k;e.style.transform=`translateX(${(1-k)*-70}px)`;e.firstElementChild.style.transform=`scale(${Math.max(0,eBack(pr(t,s+.1,s+.5)))})`});
  const b=pr(t,F+.9+NR*.15,F+1.4+NR*.15);$('oB').style.opacity=Math.min(1,b*2.5);$('oB').style.transform=`scale(${lerp(.7,1,eBack(b))})`;
}
window.render=render;render(0);
