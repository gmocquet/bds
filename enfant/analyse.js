'use strict'
const challenges=[
 [116,24,'L’étoile jaune','Comment Bernard a-t-il bouché le trou du cerf-volant ?',['Avec un bouton de veste','Avec une étoile en papier','Avec un peu de sable'],1,'Bernard a trouvé une façon de réparer le cerf-volant. Quel dessin aurais-tu choisi pour cacher le trou ?'],
 [127,36,'Le bol tordu','Pourquoi Bernard choisit-il le bol qui n’est pas tout rond ?',['Son pouce tient dans le creux','C’est le plus grand','Il est en or'],0,'Une petite bosse peut rendre un objet unique. Trouve un objet que tu reconnaîtrais les yeux fermés.'],
 [139,55,'Sous le drap bleu','Qui Lenina choisit-elle de jouer dans la pièce ?',['La princesse','Le bateau','La mer'],2,'Elle devient la mer en secouant un drap. Comment ferais-tu le bruit du vent ?'],
 [136,60,'Une chaise près de John','Que demande John quand sa maison lui manque ?',['Que Lenina reste avec lui','Une grande fête','Des photos'],0,'Parfois, rester près de quelqu’un lui fait du bien. Et toi, qu’est-ce qui te console ?'],
 [101,12,'Toutes les couleurs','Qui décide de la couleur des habits au Centre ?',['Chacun choisit','Le Directeur','L’oiseau'],1,'Le Directeur décide même du métier de chacun. Quel métier aimerais-tu essayer le temps d’une journée ?'],
 [148,28,'La chanson de la mer','Que croit entendre Lenina au bord de la mer ?',['Un violon','Un réveil','Un géant qui respire'],2,'Bernard entend des petits pas. Imagine une vague et invente un autre son.']
]
let challengeIndex=0,answer=-1
const badges=new Set(read('jeux',[]))
function showAnalysis(){
 const [img,n,title,q,choices,correct,extra]=challenges[challengeIndex],done=answer===correct,score=badges.size
 hub.innerHTML='<div class="wrap playground"><div class="analysisHead"><div><p class="eyebrow">LE CERF-VOLANT ROUGE</p><h1>Jeux de lecture</h1></div><div class="cta"><span class="score" aria-live="polite">★ &nbsp;'+score+' / '+challenges.length+'</span><button class="outline" data-read>'+icon('book')+(resumeInfo?'Retour au livre':'Lire le livre')+'</button></div></div><div class="tabs">'+challenges.map(([a,b,t],i)=>'<button data-quiz="'+i+'" aria-pressed="'+(challengeIndex===i)+'">'+(badges.has(i)?'★ ':'')+t+'</button>').join('')+'</div><div class="playcard"><div class="questpic"><img alt="" src="'+artAt(cfg.s,img)+'"><button class="outline" data-go="'+n+'">'+icon('book')+' Relire la page '+n+'</button></div><div class="challenge"><p class="eyebrow">DÉFI '+(challengeIndex+1)+' SUR 6</p><h2>'+q+'</h2>'+choices.map((t,i)=>'<button class="guess" data-answer="'+i+'" aria-pressed="'+(answer===i)+'" '+(done?'disabled':'')+'><span>'+('ABC'[i])+'</span>'+t+'</button>').join('')+'<div role="status">'+(done?'<p><b>Bravo !</b> '+extra+'</p><button class="prime" data-next-question>'+(score===6?'Rejouer':challengeIndex===5?'Un autre défi':'Défi suivant')+' →</button>':answer<0?'':'<p>Essaie encore. Tu peux aussi relire la page !</p>')+'</div></div></div></div>'
}
function analysisClick(b){
 const d=b.dataset
 if('quiz' in d){challengeIndex=+d.quiz;answer=-1}
 else if('answer' in d){
  answer=+d.answer
  if(answer===challenges[challengeIndex][5]){badges.add(challengeIndex);write('jeux',[...badges])}
 }else if('nextQuestion' in d){
  if(badges.size===challenges.length){badges.clear();write('jeux',[]);challengeIndex=0}
  else do{challengeIndex=(challengeIndex+1)%challenges.length}while(badges.has(challengeIndex))
  answer=-1
 }else return
 showAnalysis()
}
