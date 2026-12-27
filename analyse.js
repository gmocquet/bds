'use strict'
const guideParts=['À retenir','18 chapitres','Lieux clés','Personnages','Philosophie']
const scenes=[
 [43,13,'Le travail avant la naissance','Le Centre produit les futurs travailleurs en fonction des besoins de chaque caste. Dans la fiction, un seul œuf peut donner de huit à quatre-vingt-seize embryons par le procédé Bokanovsky.','Pourquoi compter les individus comme des pièces de fabrication ?'],
 [44,30,'Fabriquer un réflexe','Des bébés apprennent à craindre les fleurs et les livres. La nuit, des slogans répétés dans leur sommeil leur enseignent à aimer leur rang.','Quel adulte pourrait se rappeler l’origine de cette peur ?'],
 [2,43,'Même le désir a ses règles','Fanny reproche à Lenina ses quatre mois avec Henry. Une société qui encourage les relations sexuelles rend l’attachement exclusif suspect.','A-t-on vraiment le choix de rester fidèle ?'],
 [3,51,'Bernard demande un tête-à-tête','Lenina parle de leur voyage dans un ascenseur plein de monde. Bernard voudrait garder quelque chose pour eux seuls. Il trouve en Helmholtz un autre homme à l’écart.','Bernard et Helmholtz sont-ils seuls pour les mêmes raisons ?'],
 [14,66,'Être ensemble sur commande','Au service de solidarité, la musique, la danse et le soma doivent fondre douze personnes en un seul groupe. Bernard sort encore plus seul.','Peut-on programmer un sentiment d’appartenance ?'],
 [11,69,'L’expérience du silence','Au-dessus de la Manche, Bernard éteint la radio. Le même silence lui permet de se sentir libre et effraie Lenina. Plus tard, il avale le soma qu’il critiquait.','Pourquoi ce décalage entre ses idées et ses gestes ?'],
 [45,85,'Ce qu’on ne voit plus à Londres','À Malpaís, Lenina rencontre la vieillesse, l’allaitement et la maladie. Les gestes ordinaires d’une mère lui semblent obscènes.','Que révèle son dégoût sur sa propre éducation ?'],
 [31,104,'Une langue pour ce qu’on ressent','Rejeté par la communauté, John découvre Shakespeare. Il trouve des mots pour sa jalousie, ses désirs et son sentiment d’injustice.','Les livres aident-ils John à regarder Lenina telle qu’elle est ?'],
 [2,118,'Une main retenue','John retrouve Lenina endormie. Il hésite à la toucher. Ses lectures nourrissent un idéal amoureux dont elle ignore les règles.','Que sait-il vraiment de la femme qu’il idéalise ?'],
 [37,124,'Le mot qui renverse le chef','En présentant John et Linda, Bernard retourne contre le Directeur le tabou de la parenté. Devant ses employés, un père devient un objet de ridicule.','Pourquoi le rire est-il une sanction si efficace ?'],
 [3,131,'Une révolte fragile','Londres veut voir John. Devenu son intermédiaire, Bernard profite enfin du prestige qu’il enviait aux autres. Le sort de Linda attire bien moins de monde.','Quelle différence entre accueillir quelqu’un et l’exhiber ?'],
 [39,148,'Quand la porte reste fermée','John refuse de se montrer à la soirée de Bernard. Les invités s’éclipsent. Helmholtz, lui, s’intéresse aux mots de Shakespeare, même quand il en rit.','Qui écoute John sans attendre de récompense ?'],
 [21,157,'Deux sens du mot amour','John rêve d’un engagement durable. Lenina entend son aveu comme une invitation au plaisir. Il l’insulte et la brutalise. Leurs éducations éclairent le malentendu sans excuser cette violence.','Le désir de chacun laisse-t-il une place au refus de l’autre ?'],
 [38,167,'Une personne irremplaçable','Linda meurt à l’hôpital. John essaie de retrouver leur intimité en lui rappelant leurs leçons de lecture. Des enfants viennent s’habituer à la mort.','Pourquoi son chagrin dérange-t-il autant le personnel ?'],
 [14,176,'Le refus du soma','John jette les rations des travailleurs par la fenêtre. La police répand du soma dans l’air. Une colère collective disparaît en quelques instants.','Peut-on libérer des gens en décidant à leur place ?'],
 [35,189,'Qui choisit ce que l’on sait ?','Menier connaît les livres interdits. La recherche scientifique elle-même est limitée quand elle menace l’ordre établi. L’exil ouvre pourtant un autre avenir à Helmholtz.','Comment distinguer une connaissance utile d’une vérité dangereuse ?'],
 [36,199,'Le prix de la liberté','Menier défend la sécurité. John revendique la possibilité de souffrir, car les choix qu’il juge précieux comportent un risque.','Faut-il accepter le risque du malheur pour décider de sa vie ?'],
 [46,211,'La solitude devient spectacle','John cherche à s’isoler dans un phare. Caméras et spectateurs transforment sa pénitence en divertissement. Après la scène de foule, il se suicide.','Qui participe à la violence quand le public exige de voir ?']
]
const locations4=[
 [43,6,'Le Centre de Londres','Incubation et conditionnement','Un flacon porte un numéro avant que l’individu ait un nom. Du laboratoire au dortoir, le pouvoir organise d’abord le corps, puis les préférences.',[10,13,24,33]],
 [1,42,'Le vestiaire et les toits','Londres','Dans le vestiaire, une amie rappelle la règle du partage des partenaires. Sur le toit, l’appareil d’Henry attend Lenina. La pression du groupe suffit souvent à faire respecter la norme.',[43,50,53]],
 [10,69,'Au-dessus de la Manche','La parenthèse du silence','Le moteur s’arrête. Pour Bernard, le bruit de la mer rend sa voix intérieure audible. Pour Lenina, il ouvre un vide à remplir au plus vite.',[69,71,73,74]],
 [45,82,'La Réserve','Malpaís, Nouveau-Mexique','John y connaît la famille, les rituels et les récits anciens. Linda y subit le rejet des femmes du village. La Réserve possède ses propres interdits et ses propres violences.',[84,96,100,110]],
 [12,138,'Le cinéma sentant','Un spectacle pour tout le corps','Les spectateurs reçoivent des sensations tactiles en plus de l’image et du son. Compare ce plaisir guidé à l’imagination que Shakespeare suscite chez John.',[104,138,139]],
 [38,162,'Park Lane','L’hôpital des mourants','Le confort des derniers instants et les visites scolaires ont une même fonction. Soustraire la mort au scandale et rendre le deuil presque incompréhensible.',[164,167,171,176]],
 [35,181,'Le bureau de Menier','Le savoir sous clé','Les livres anciens que John voudrait partager restent dans le domaine privé du pouvoir. Celui qui les interdit est l’un des rares à pouvoir en discuter.',[183,189,193,201]],
 [46,204,'Le phare','La retraite de John','À portée des appareils et des caméras, le phare ne protège pas la solitude. La foule finit par consommer le refus du spectacle comme un spectacle de plus.',[205,208,211,216]]
]
const people4=[
 [31,90,'John','Celui qu’on appelle le Sauvage','Fils de Linda, il a grandi entre deux cultures. Il apprend à formuler ses désirs chez Shakespeare. Son idéal de pureté le conduit aussi à juger durement Lenina et à retourner sa colère contre lui-même.',[104,113,157,199],[1,3,5]],
 [2,42,'Lenina Crowne','Technicienne Bêta','Elle croit au bonheur promis par les slogans. Pourtant, quatre mois avec Henry, puis sa fixation sur John, disent déjà le désir de compter particulièrement pour quelqu’un.',[43,69,137,153],[0,2,7]],
 [3,51,'Bernard Marx','Psychologue Alpha Plus','Il réclame l’intimité et déteste les humiliations. Son succès auprès des gens qui le négligeaient le réconcilie vite avec les privilèges du système.',[57,74,131,144],[1,4,0]],
 [38,95,'Linda','La mère de John','Formée à Londres, rejetée à Malpaís pour les conduites qu’on lui avait apprises, elle transmet pourtant la lecture à John. Elle paie le prix des normes incompatibles des deux sociétés.',[96,103,127,167],[0,6]],
 [39,56,'Helmholtz Watson','Auteur de slogans','Il emploie son talent à fabriquer des formules. Il pressent qu’un poème pourrait mettre à nu une émotion que personne ne lui a commandée. Sa solitude est créatrice.',[58,148,150,192],[2,0]],
 [35,37,'Mustapha Menier','Administrateur mondial','Appelé Mustapha Mond en anglais. Il sait ce que son régime sacrifie. Son argument le plus fort est le souvenir des guerres. Comment lui répondre sans minimiser la souffrance que la stabilité évite ?',[44,146,183,199],[0,4]],
 [37,6,'Le Directeur','L’autorité du Centre','Il présente le système de production humaine avec fierté. Un souvenir de voyage à la Réserve révèle la vulnérabilité que cache son discours professionnel.',[13,76,78,124],[2,3]],
 [41,42,'Fanny Crowne','Amie et collègue de Lenina','Elle conseille à Lenina de multiplier les partenaires. En voulant l’aider à vivre normalement, elle devient le relais d’une règle politique.',[42,43,153],[1,8]],
 [40,19,'Henry Foster','Technicien Alpha','Il cite des records de production et fait l’éloge des équipements. Sa façon de parler des femmes rappelle parfois le langage des chiffres et du rendement.',[26,47,59,61],[1,7]]
]
const ideas4=[
 [10,70,'Bonheur et liberté','Une vie heureuse doit-elle être choisie ?','L’État prévient la frustration en apprenant à chacun à désirer ce qu’il aura. John Stuart Mill donne un autre critère du bien-être dans De la liberté, chapitre III. Le fait de choisir exerce nos facultés. Deux vies aussi agréables pourraient donc différer par la liberté de les conduire.',[35,70,199],'Quel choix garderais-tu même si tu risquais de le regretter ?'],
 [43,13,'Égalité et fabrication','Pourquoi faire des copies ?','Les Alphas et les Bêtas se développent individuellement. Les castes inférieures sont produites en groupes identiques dans la fiction. La chaîne de montage de Ford devient un modèle social. Même le mot « identité » hésite entre ce qui rend une personne unique et ce qui la rend interchangeable.',[13,17,45,133],'Pourquoi donner le même travail à des personnes façonnées pour se ressembler ?'],
 [2,43,'Désir et attachement','La liberté sexuelle peut-elle devenir une obligation ?','Le plaisir est encouragé. Ce qui inquiète les proches de Lenina, c’est le temps qu’elle consacre au même homme. Un attachement durable crée une loyauté que l’État ne contrôle plus. À l’inverse, la jalousie de John peut elle aussi enlever sa liberté à Lenina.',[40,43,74,158],'Où finit la sollicitude et où commence la possession ?'],
 [14,46,'Le soma et le pouvoir','Que perd-on quand toute peine disparaît ?','Le soma est une drogue fictive. Il soulage réellement les personnages. C’est précisément ce qui le rend efficace politiquement. La détresse peut disparaître avant que l’on cherche à changer sa cause. Dans son essai de 1958, Huxley reviendra sur la persuasion chimique.',[46,73,127,179],'Qui gagne à transformer une colère en problème individuel ?'],
 [12,33,'Conditionnement et vérité','Qui parle quand on répète une évidence ?','La peur des livres s’apprend par association. Le mépris d’une autre caste se mémorise pendant le sommeil. Une opinion sincère peut donc avoir une histoire que son auteur ignore. Bernard lui-même participe à ce travail de fabrication.',[29,33,35,58],'Comment vérifier une conviction qu’on n’a jamais eu à justifier ?'],
 [31,113,'L’art et le titre','Pourquoi Shakespeare revient-il sans cesse ?','Le titre anglais reprend les mots émerveillés de Miranda découvrant de nouveaux êtres humains dans La Tempête, acte V. John les reprend avant d’arriver à Londres. À l’usine, ils deviennent ironiques. Relire les mêmes mots dans deux décors change leur sens.',[104,113,134,150],'Les livres éclairent-ils la réalité ou imposent-ils à John un rôle à jouer ?'],
 [36,146,'Science et stabilité','Une société technique peut-elle craindre la science ?','L’État valorise la recherche qui sert ses objectifs de production. Une découverte capable de bouleverser l’organisation sociale peut être écartée, même si elle est exacte. Le savoir devient l’outil d’un choix politique.',[17,146,189],'Qui juge le prix d’une découverte ?']
]
const recap4=[
 ['Une dystopie du plaisir','Après des guerres destructrices, l’État mondial promet la stabilité. Son moyen le plus efficace est de rendre la conformité agréable. Le livre paraît en 1932, au temps de la production de masse.',1,6],
 ['Du flacon au slogan','La caste oriente le corps et le métier. Le conditionnement fabrique des goûts. Les leçons répétées pendant le sommeil finissent par ressembler à des pensées personnelles.',43,33],
 ['Une place pour quelqu’un','Bernard aimerait être choisi pour lui-même. Lenina tient à certaines personnes plus longtemps que prévu. Leur malaise révèle la limite d’un monde où chaque partenaire doit être remplaçable.',11,74],
 ['Le secours du soma','Le comprimé peut aider à supporter une émotion. Quand tout le monde l’utilise pour éviter une difficulté, la société peut continuer à produire cette difficulté sans jamais avoir à y répondre.',14,73],
 ['Le piège du héros','John ouvre une autre possibilité grâce aux livres. Il est aussi prisonnier d’une vision de la pureté qui blesse Lenina. Le lecteur doit juger ses actes autant que ceux de l’État.',31,157],
 ['Le choix impossible','Menier protège la stabilité au prix de la liberté. Quand John se retire au phare, son refus devient un divertissement public. Sa mort laisse ouverte la question d’une autre façon de vivre ensemble.',46,211]
]
let guideTab=0,guideIdx=0,spoilers=false
const unlocked=n=>spoilers||n<162
function showAnalysis(){
 const groups=[recap4,scenes,locations4,people4,ideas4],items=groups[guideTab]
 const selected=items[guideIdx],hero=guideTab===0?selected[2]:selected[0]
 const active=guideTab===1?chapters[guideIdx+3].title:selected[guideTab?2:0]
 const intro=guideTab===0?'L’idée en une minute':guideTab===1?selected[2]:selected[3]
 const story=guideTab===0?selected[1]:selected[guideTab===1?3:4]
 const sceneLinks=guideTab===0?[selected[3]]:guideTab===1?[chapters[guideIdx+3].start,selected[1]]:[selected[1],...selected[5]]
 const n=guideTab===0?selected[3]:selected[1]
 const question=guideTab===1?selected[4]:guideTab===4?selected[6]:''
 const trail=items.map((item,i)=>{
  const pg=guideTab===0?item[3]:item[1]
  const closed=!unlocked(pg)
  const name=closed?'Fin masquée':guideTab===1?chapters[i+3].title:item[guideTab?2:0]
  return '<button class="stop" data-station="'+i+'" aria-pressed="'+(i===guideIdx)+'" '+(closed?'disabled':'')+'>'+(guideTab===3?'<img src="'+artAt(cfg.s,item[0])+'" alt="">':'<small>'+pad(i+1)+'</small>')+'<span>'+name+'</span><i>'+(closed?'…':'→')+'</i></button>'
 }).join('')
 const linked=guideTab===3?'<div class="relatives"><b>Personnages liés</b>'+selected[6].map(k=>'<button class="rel" data-station="'+k+'"><img src="'+artAt(cfg.s,people4[k][0])+'" alt="">'+people4[k][2]+'</button>').join('')+'</div>':''
 const jump=[...new Set(sceneLinks.filter(unlocked))].map(pg=>'<button class="outline" data-go="'+pg+'">'+icon('play')+' Page '+pg+'</button>').join('')
 const title=guideTab===0?'Une lecture en six idées':guideParts[guideTab]
 hub.innerHTML='<div class="wrap analysis"><div class="analysisHead"><div><p class="eyebrow">ALDOUS HUXLEY &nbsp; / &nbsp; 1932</p><h1>Analyse de l’œuvre</h1></div><button id="spoiler" aria-pressed="'+spoilers+'" class="outline" data-spoil>'+(spoilers?'Masquer la fin':'Révéler la fin · chap. 14 à 18')+'</button></div><div class="tabs">'+guideParts.map((t,i)=>'<button data-guide="'+i+'" aria-pressed="'+(i===guideTab)+'">'+t+'</button>').join('')+'</div><div class="guideGrid"><div class="readingPanel trail"><h2>'+title+'</h2><div class="stations">'+trail+'</div></div><div class="readingPanel excerpt"><div class="guidePic"><img src="'+artAt(cfg.s,hero)+'" alt=""><div><p class="eyebrow">'+pad(guideIdx+1)+' / '+pad(items.length)+'</p><h2>'+active+'</h2></div></div><div class="guideBody"><h3>'+intro+'</h3><p>'+story+'</p>'+(question?'<blockquote>'+question+'</blockquote>':'')+linked+'<div class="readThese"><b>Voir et écouter dans la BD</b>'+jump+'</div></div></div></div><div class="readingPanel guideExtra"><details><summary>Zoom sur le chapitre VI · Quatre questions sur le silence, le désir et le soma</summary>'+NOTES.map((r,j)=>'<h3>'+r.q+'</h3><p>'+r.a.replace('pages 3 et 4','pages 69 et 70').replace('page 5','page 71')+'</p><button class="textLink" data-go="'+[69,71,73,74][j]+'">Voir la scène →</button>').join('')+'</details><details><summary>Lectures et repères pour aller plus loin</summary><p>Les numéros de page renvoient à cette adaptation. Les commentaires proposent une interprétation. Mill apporte un point de comparaison avec le roman et Huxley revient sur son projet dans son essai de 1958.</p>'+NOTES.map(r=>'<a href="'+r.url+'" target="_blank" rel="noopener">'+r.title+' →</a>').join('')+'</details></div></div>'
}
function analysisClick(el){
 const d=el.dataset
 if('guide'in d){guideTab=+d.guide;guideIdx=0}
 else if('station'in d){guideIdx=+d.station}
 else if('spoil'in d){spoilers=!spoilers;guideIdx=0}
 else return
 let top=studio.scrollTop,left=hub.querySelector('.stations').scrollLeft,v=hub.querySelector('.stations').scrollTop
 showAnalysis()
 if('station'in d){let s=hub.querySelector('.stations');s.scrollLeft=left;s.scrollTop=v;studio.scrollTop=top;s.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})}
 else studio.scrollTop=0
 hub.querySelector('.tabs [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})
}

