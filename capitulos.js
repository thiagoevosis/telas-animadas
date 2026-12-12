/* Historinhas da Lili: os bichinhos e os capítulos.
   Para criança pequena que está aprendendo a falar: frases curtas, repetição, o nome dividido em sílabas,
   o som de cada bichinho e uma pausa ("Sua vez!") para ela repetir.

   Bichinho: e = figura, n = nome falado, g = 'a' (feminino) ou 'o', pl = plural, sil = sílabas na tela,
   som = o que aparece no balão, fala = como a voz faz o som, voz = G (bicho grande), M (médio) ou P (pequeno),
   s = tamanho (1 = normal), c = cor da palavra, alto = fica no céu (altura na tela, de 0 a 1),
   coisa = não é bicho (pergunta "O que é isso?" em vez de "Quem é esse?"), agua = conta dentro da água.

   Passos de um capítulo (o motor está em index.html, "historinhas"):
   ['fala', 'frase', ...]                        a Lili fala
   ['conhecer', id, {extra:[...], acao:{...}}]   o bichinho chega; quem é? nome, sílabas, som, sua vez
   ['acao', id, {v, p, f:[...], vez}]            o bichinho faz algo (pula, nada, voa, dorme, dança...)
   ['contar', id, n, {f}]                        aparecem um a um e a gente conta junto
   ['cores', 'balao'|'flor'|'peixe', [{p, sil, c, f}]]
   ['contraste', {a, b, sa, sb, pa, pb, sila, silb, fa:[...], fb:[...]}]   grande e pequeno, alto e baixo...
   ['cade', id, {f, extra}]                      esconde-esconde atrás da moita
   ['adivinha', [id | [id, 'pergunta']]]         quem faz esse som?
   ['viagem', bioma, {f, f2}]                    a paisagem muda
   ['danca']   ['musica', 'arquivo']   ['tchau', {f, f2, palavra}]
   Depois de mudar uma frase, rode tools/narrar.py para gravar a voz nova. */

window.ANIMAIS={
 vaca:{e:'🐮',n:'vaca',g:'a',pl:'vacas',sil:'VA-CA',som:'MUUU!',fala:'Múúú! Múúú!',voz:'G',vs:'Gs',c:'#8a5a3b'},
 porco:{e:'🐷',n:'porquinho',g:'o',pl:'porquinhos',sil:'POR-QUI-NHO',som:'ÓINC!',fala:'Óinc, óinc!',voz:'M',c:'#ff6fae'},
 galinha:{e:'🐔',n:'galinha',g:'a',pl:'galinhas',sil:'GA-LI-NHA',som:'CÓ-CÓ!',fala:'Có, có, có, có!',voz:'M',c:'#e0565b'},
 pintinho:{e:'🐤',n:'pintinho',g:'o',pl:'pintinhos',sil:'PIN-TI-NHO',som:'PIU-PIU!',fala:'Piu, piu, piu!',voz:'P',s:.75,c:'#e6a800'},
 cavalo:{e:'🐴',n:'cavalo',g:'o',pl:'cavalos',sil:'CA-VA-LO',som:'POCOTÓ!',fala:'Pocotó, pocotó, pocotó!',voz:'G',s:1.1,c:'#a0703f'},
 ovelha:{e:'🐑',n:'ovelha',g:'a',pl:'ovelhas',sil:'O-VE-LHA',som:'MÉÉÉ!',fala:'Mé! Mé! Mé!',voz:'M',vs:'Ms',c:'#8a6aa8'},
 cachorro:{e:'🐶',n:'cachorro',g:'o',pl:'cachorros',sil:'CA-CHOR-RO',som:'AU-AU!',fala:'Au, au! Au, au!',voz:'M',c:'#c07a3a'},
 gato:{e:'🐱',n:'gatinho',g:'o',pl:'gatinhos',sil:'GA-TI-NHO',som:'MIAU!',fala:'Miau! Miau!',voz:'P',c:'#ff9f1c'},
 pato:{e:'🦆',n:'pato',g:'o',pl:'patos',sil:'PA-TO',som:'QUÁ-QUÁ!',fala:'Quá, quá, quá!',voz:'M',c:'#2e9a5a'},
 sapo:{e:'🐸',n:'sapo',g:'o',pl:'sapos',sil:'SA-PO',som:'CROAC!',fala:'Croac! Croac!',voz:'G',c:'#3fa653'},
 peixe:{agua:1,e:'🐟',n:'peixinho',g:'o',pl:'peixinhos',sil:'PEI-XI-NHO',som:'BLUB!',fala:'Blub, blub, blub!',voz:'P',s:.85,c:'#4d9bff'},
 tartaruga:{e:'🐢',n:'tartaruga',g:'a',pl:'tartarugas',sil:'TAR-TA-RU-GA',voz:'M',c:'#3f9a3f'},
 joaninha:{e:'🐞',n:'joaninha',g:'a',pl:'joaninhas',sil:'JO-A-NI-NHA',voz:'P',s:.75,c:'#e0333a'},
 abelha:{e:'🐝',n:'abelha',g:'a',pl:'abelhas',sil:'A-BE-LHA',som:'ZUM-ZUM!',fala:'Zum, zum, zum!',voz:'P',s:.8,c:'#d9a400'},
 caracol:{e:'🐌',n:'caracol',g:'o',pl:'caracóis',sil:'CA-RA-COL',voz:'P',s:.8,c:'#b07a4a'},
 borboleta:{e:'🦋',n:'borboleta',g:'a',pl:'borboletas',sil:'BOR-BO-LE-TA',voz:'P',s:.75,alto:.55,c:'#4d9bff'},
 polvo:{e:'🐙',n:'polvo',g:'o',pl:'polvos',sil:'POL-VO',voz:'M',c:'#e0565b'},
 baleia:{e:'🐳',n:'baleia',g:'a',pl:'baleias',sil:'BA-LEI-A',som:'CHUÁ!',fala:'Chuá! Chuá!',voz:'G',s:1.5,c:'#2e7fd6'},
 caranguejo:{e:'🦀',n:'caranguejo',g:'o',pl:'caranguejos',sil:'CA-RAN-GUE-JO',som:'CLEC-CLEC!',fala:'Clec, clec, clec!',voz:'P',s:.85,c:'#e8452a'},
 golfinho:{e:'🐬',n:'golfinho',g:'o',pl:'golfinhos',sil:'GOL-FI-NHO',som:'IHI-IHI!',fala:'Ihi, ihi, ihi!',voz:'P',c:'#2e9ad6'},
 leao:{e:'🦁',n:'leão',g:'o',pl:'leões',sil:'LE-ÃO',som:'GRAAAU!',fala:'Grrraaau!',voz:'G',vs:'Gs',s:1.2,c:'#e08a10'},
 elefante:{e:'🐘',n:'elefante',g:'o',pl:'elefantes',sil:'E-LE-FAN-TE',som:'FUUU!',fala:'Fuuu!',voz:'G',vs:'Gs',s:1.3,c:'#7a8aa0'},
 rato:{e:'🐭',n:'ratinho',g:'o',pl:'ratinhos',sil:'RA-TI-NHO',som:'QUI-QUI!',fala:'Qui, qui, qui!',voz:'P',s:.7,c:'#8a8aa0'},
 girafa:{e:'🦒',n:'girafa',g:'a',pl:'girafas',sil:'GI-RA-FA',voz:'M',s:1.4,c:'#d98a10'},
 macaco:{e:'🐵',n:'macaco',g:'o',pl:'macacos',sil:'MA-CA-CO',som:'UH-UH-AH!',fala:'Uh, uh, ah, ah!',voz:'M',c:'#a0703f'},
 zebra:{e:'🦓',n:'zebra',g:'a',pl:'zebras',sil:'ZE-BRA',voz:'M',s:1.1,c:'#3a3a3a'},
 coelho:{e:'🐰',n:'coelho',g:'o',pl:'coelhos',sil:'CO-E-LHO',voz:'P',c:'#9a8ab8'},
 esquilo:{e:'🐿️',n:'esquilo',g:'o',pl:'esquilos',sil:'ES-QUI-LO',voz:'P',s:.85,c:'#c46e0a'},
 coruja:{e:'🦉',n:'coruja',g:'a',pl:'corujas',sil:'CO-RU-JA',som:'UH-UH!',fala:'Hu, hu, hu!',voz:'G',c:'#8a5a3b'},
 raposa:{e:'🦊',n:'raposa',g:'a',pl:'raposas',sil:'RA-PO-SA',voz:'M',c:'#f07a1a'},
 urso:{e:'🐻',n:'urso',g:'o',pl:'ursos',sil:'UR-SO',som:'HUMMM!',fala:'Hummm! Hummm!',voz:'G',s:1.2,c:'#8a5a3b'},
 pinguim:{e:'🐧',n:'pinguim',g:'o',pl:'pinguins',sil:'PIN-GUIM',voz:'P',c:'#3a4a6a'},
 ursopolar:{e:'🐻‍❄️',n:'urso polar',g:'o',pl:'ursos polares',sil:'UR-SO PO-LAR',voz:'G',s:1.2,c:'#5a8ab8'},
 foca:{e:'🦭',n:'foca',g:'a',pl:'focas',sil:'FO-CA',som:'ÔU-ÔU!',fala:'Ôu! Ôu! Ôu!',voz:'M',c:'#6a7a8a'},
 boneco:{e:'⛄',n:'boneco de neve',g:'o',pl:'bonecos de neve',sil:'BO-NE-CO DE NE-VE',coisa:1,voz:'M',s:1.2,c:'#4d9bff'},
 sol:{e:'☀️',n:'sol',g:'o',sil:'SOL',coisa:1,voz:'M',alto:.5,c:'#e69a00'},
 concha:{coisa:1,e:'🐚',n:'conchinha',g:'a',pl:'conchinhas',sil:'CON-CHI-NHA',voz:'P',s:.7,c:'#ff7e9a'},
 carro:{e:'🚗',n:'carro',g:'o',pl:'carros',sil:'CAR-RO',coisa:1,som:'BI-BI!',fala:'Bibe! Bibe!',voz:'M',c:'#e0333a'},
 onibus:{coisa:1,e:'🚌',n:'ônibus',g:'o',pl:'ônibus',sil:'Ô-NI-BUS',som:'FOM-FOM!',fala:'Fom, fom!',voz:'G',s:1.35,c:'#d9a400'},
 bombeiro:{e:'🚒',n:'caminhão de bombeiro',g:'o',pl:'caminhões',sil:'CA-MI-NHÃO DE BOM-BEI-RO',coisa:1,som:'UÓ-UÓ!',fala:'Uó, uó, uó, uó!',voz:'M',s:1.3,c:'#e0333a'},
 bicicleta:{coisa:1,e:'🚲',n:'bicicleta',g:'a',pl:'bicicletas',sil:'BI-CI-CLE-TA',som:'TRIM-TRIM!',fala:'Trim, trim!',voz:'P',c:'#2e9ad6'},
 passarinho:{e:'🐦',n:'passarinho',g:'o',pl:'passarinhos',sil:'PAS-SA-RI-NHO',som:'PIU-PIU!',fala:'Piu, piu! Piu, piu!',voz:'P',s:.75,c:'#2e7fd6'},
 lua:{e:'🌙',n:'lua',g:'a',sil:'LU-A',coisa:1,voz:'M',alto:.5,c:'#d9a400'},
 estrela:{coisa:1,e:'⭐',n:'estrelinha',g:'a',pl:'estrelinhas',sil:'ES-TRE-LI-NHA',voz:'P',s:.75,alto:.48,c:'#e6a800'},
 balao:{coisa:1,k:'balao',cor:'#ff5a5f',n:'balão',g:'o',pl:'balões',sil:'BA-LÃO',voz:'M',c:'#ff5a5f'},
};

window.CAPITULOS=[
 {n:1,e:'🐮',titulo:'A fazendinha',bioma:'fazenda',musica:'cap-01-fazendinha',cancao:'Na fazendinha da Lili',
  oi:'Oi! Eu sou a Lili, a borboletinha! Hoje nós vamos visitar a fazendinha! Vamos?',
  passos:[
   ['fala','Olha que fazendinha bonita! Quem será que mora aqui?'],
   ['conhecer','vaca',{extra:['A vaca come capim.','E ela dá leite!']}],
   ['conhecer','porco',{acao:{v:'pula',p:'PULA',f:['O porquinho adora brincar na lama!','Ele pula, pula, pula!'],vez:'Pula também!'}}],
   ['conhecer','galinha',{extra:['A galinha mora no galinheiro.']}],
   ['contar','pintinho',5,{f:'A galinha tem filhotinhos! Vamos contar os pintinhos?'}],
   ['conhecer','cavalo',{acao:{v:'pula',p:'CORRE',f:['O cavalo corre bem rápido!','Pocotó, pocotó!'],vez:'Faz pocotó também!'}}],
   ['conhecer','ovelha',{extra:['A ovelha é fofinha, fofinha!']}],
   ['adivinha',['vaca','ovelha','porco']],
   ['danca'],
   ['tchau',{f:'Foi muito legal visitar a fazendinha! Vamos dizer tchau?'}]],
  fim:'Fim! Amanhã tem mais! Tchau, tchau!'},

 {n:2,e:'🐸',titulo:'A lagoa',bioma:'lagoa',musica:'cap-02-lagoa',cancao:'Pula, sapinho',
  oi:'Oi! Eu sou a Lili! Hoje nós vamos passear na lagoa! Que água bonita!',
  passos:[
   ['fala','Na lagoa tem água, plantinhas e muitos amigos!'],
   ['conhecer','sapo',{acao:{v:'pula',p:'PULA',f:['O sapo pula!','Pula, pula, pula!'],vez:'Pula também!'}}],
   ['conhecer','pato',{acao:{v:'nada',p:'NADA',f:['O pato nada na água!','Nada, nada, patinho!']}}],
   ['contar','peixe',3,{f:'Olha dentro da água! Vamos contar os peixinhos?'}],
   ['conhecer','tartaruga',{acao:{v:'devagar',p:'DEVAGAR',f:['A tartaruga anda bem devagarinho...','De-va-ga-ri-nho!'],vez:'Anda devagar também!'}}],
   ['conhecer','joaninha',{extra:['A joaninha é vermelha!','E tem bolinhas pretas!']}],
   ['adivinha',['sapo','pato',['tartaruga','Quem anda bem devagarinho?']]],
   ['danca'],
   ['tchau',{f:'A lagoa é muito legal! Vamos dizer tchau?'}]],
  fim:'Fim! Até o próximo passeio! Tchau, tchau!'},

 {n:3,e:'🐠',titulo:'O fundo do mar',bioma:'praia',musica:'cap-03-fundo-do-mar',cancao:'Lá no fundo do mar',
  oi:'Oi! Eu sou a Lili! Hoje nós vamos mergulhar no fundo do mar!',
  passos:[
   ['fala','Eu vou entrar numa bolha mágica para respirar. Prontos?'],
   ['viagem','mar',{f:'Um, dois, três... Tchibum!',f2:'Uau! Olha o fundo do mar! Que lindo!'}],
   ['cores','peixe',[
     {p:'VERMELHO',sil:'VER-ME-LHO',c:'#ff4d4d',f:'Olha esse peixinho! Ele é vermelho!'},
     {p:'AMARELO',sil:'A-MA-RE-LO',c:'#ffc61a',f:'E esse peixinho é amarelo!'},
     {p:'AZUL',sil:'A-ZUL',c:'#3d8bff',f:'E esse aqui é azul!'}],{f:'Os peixinhos são coloridos!',fim:'Tchau, peixinhos!'}],
   ['conhecer','polvo',{acao:{v:'tchau',p:'TCHAU',f:['O polvo tem muitos bracinhos!','Ele dá tchau com todos eles!'],vez:'Dá tchau também!'}}],
   ['conhecer','baleia',{extra:['A baleia é grande! Muito grande!','Ela solta água pra cima!']}],
   ['conhecer','caranguejo',{acao:{v:'lado',p:'DE LADO',f:['O caranguejo anda de ladinho!','Pra lá e pra cá!']}}],
   ['conhecer','golfinho',{acao:{v:'pula',p:'PULA',f:['O golfinho pula bem alto!','Ele é muito brincalhão!']}}],
   ['adivinha',['baleia','golfinho','caranguejo']],
   ['danca'],
   ['tchau',{f:'Está na hora de voltar! Vamos dizer tchau?'}]],
  fim:'Fim! Até o próximo mergulho! Tchau, tchau!'},

 {n:4,e:'🦁',titulo:'O safari',bioma:'savana',musica:'cap-04-safari',cancao:'Safari da Lili',
  oi:'Oi! Eu sou a Lili! Hoje nós vamos fazer um safari! Vamos ver os bichos grandes!',
  passos:[
   ['conhecer','leao',{extra:['O leão tem uma juba bem bonita!','Ele é o rei dos animais!']}],
   ['conhecer','elefante',{extra:['O elefante tem uma tromba comprida!','Ele toma banho com a tromba!']}],
   ['contraste',{a:'elefante',b:'rato',sa:2,sb:.5,pa:'GRANDE',pb:'PEQUENO',sila:'GRAN-DE',silb:'PE-QUE-NO',
     fa:['O elefante é grande!','Grandão!'],fb:['E o ratinho é pequeno!','Pequenininho!']}],
   ['conhecer','girafa',{extra:['A girafa é alta, bem alta!','Ela tem um pescoço comprido!','E come folhinhas lá no alto!']}],
   ['conhecer','macaco',{acao:{v:'danca',p:'DANÇA',f:['O macaco adora dançar!','Ele pula de galho em galho!'],vez:'Dança também!'}}],
   ['conhecer','zebra',{extra:['A zebra tem listras!','Listras pretas e brancas!']}],
   ['adivinha',['leao','macaco','elefante']],
   ['danca'],
   ['tchau',{f:'Que safari legal! Vamos dizer tchau pros bichinhos?'}]],
  fim:'Fim! Até a próxima aventura! Tchau, tchau!'},

 {n:5,e:'🌻',titulo:'O jardim das cores',bioma:'campo',musica:'cap-05-jardim',cancao:'Jardim das cores',
  oi:'Oi! Eu sou a Lili! Hoje nós vamos brincar no jardim! Tem flor de todas as cores!',
  passos:[
   ['cores','flor',[
     {p:'VERMELHA',sil:'VER-ME-LHA',c:'#ff4d4d',f:'Olha essa flor! Ela é vermelha!'},
     {p:'AMARELA',sil:'A-MA-RE-LA',c:'#ffc61a',f:'Essa flor é amarela!'},
     {p:'AZUL',sil:'A-ZUL',c:'#3d8bff',f:'E essa flor é azul!'},
     {p:'ROSA',sil:'RO-SA',c:'#ff6fae',f:'E essa flor é rosa! A minha cor preferida!'}],{f:'Vamos aprender as cores das flores?',fim:'Que jardim colorido!'}],
   ['conhecer','abelha',{acao:{v:'voa',p:'VOA',f:['A abelha voa de flor em flor!','Zum, zum, zum!']}}],
   ['conhecer','joaninha',{extra:['A joaninha passeia nas folhinhas.']}],
   ['conhecer','caracol',{acao:{v:'devagar',p:'DEVAGAR',f:['O caracol anda devagarinho.','Ele leva a casinha nas costas!']}}],
   ['contar','borboleta',5,{f:'Olha! Minhas amigas borboletas chegaram! Vamos contar?'}],
   ['adivinha',[['abelha','Quem faz zum, zum, zum?'],['caracol','Quem leva a casinha nas costas?']]],
   ['danca'],
   ['tchau',{f:'Que jardim bonito! Vamos dizer tchau?'}]],
  fim:'Fim! Até amanhã, no jardim! Tchau, tchau!'},

 {n:6,e:'🐰',titulo:'Esconde-esconde na floresta',bioma:'floresta',musica:'cap-06-esconde-esconde',cancao:'Cadê, cadê?',
  oi:'Oi! Eu sou a Lili! Hoje é dia de brincar de esconde-esconde na floresta!',
  passos:[
   ['fala','Os bichinhos da floresta estão escondidos. Vamos achar?'],
   ['cade','coelho',{extra:['O coelho tem orelhas compridas!']}],
   ['cade','esquilo',{extra:['O esquilo adora comer nozes!']}],
   ['cade','coruja',{extra:['A coruja tem olhos grandes!']}],
   ['cade','raposa',{extra:['A raposa tem um rabo bem fofinho!']}],
   ['cade','urso'],
   ['contar','coelho',4,{f:'Olha! Os coelhinhos querem brincar! Vamos contar?'}],
   ['adivinha',['coruja','urso']],
   ['danca'],
   ['tchau',{f:'Achamos todo mundo! Vamos dizer tchau?'}]],
  fim:'Fim! Até a próxima brincadeira! Tchau, tchau!'},

 {n:7,e:'🐧',titulo:'A terra da neve',bioma:'inverno',musica:'cap-07-neve',cancao:'Brrr, que frio!',
  oi:'Oi! Eu sou a Lili! Brrr! Hoje nós vamos para a terra da neve!',
  passos:[
   ['fala','Olha a neve caindo! A neve é branquinha e geladinha!'],
   ['conhecer','pinguim',{acao:{v:'ginga',p:'ANDA',f:['O pinguim anda assim, balançando!','Pra lá e pra cá!'],vez:'Balança também!'}}],
   ['conhecer','ursopolar',{extra:['O urso polar é branquinho, igual à neve!']}],
   ['conhecer','foca',{acao:{v:'palma',p:'PALMA',f:['A foca bate palminha!','Clap, clap, clap!'],vez:'Bate palminha também!'}}],
   ['conhecer','boneco',{extra:['Olha o nariz de cenoura!','E o chapéu bonito!']}],
   ['contraste',{a:'boneco',b:'sol',sa:1.4,sb:1.1,pa:'FRIO',pb:'QUENTE',sila:'FRI-O',silb:'QUEN-TE',
     fa:['A neve é fria!','Brrr! Que frio!'],fb:['E o sol é quente!','Quentinho!']}],
   ['contar','pinguim',3,{f:'Chegaram mais pinguins! Vamos contar?'}],
   ['adivinha',[['pinguim','Quem anda balançando assim?'],'foca']],
   ['danca'],
   ['tchau',{f:'Que frio gostoso! Vamos dizer tchau?'}]],
  fim:'Fim! Até a próxima! Tchau, tchau!'},

 {n:8,e:'🦀',titulo:'Um dia na praia',bioma:'praia',musica:'cap-08-praia',cancao:'Um dia na praia',
  oi:'Oi! Eu sou a Lili! Hoje o sol está brilhando! Vamos pra praia!',
  passos:[
   ['conhecer','sol',{extra:['O sol é amarelo e quentinho!','Bom dia, sol!']}],
   ['conhecer','caranguejo',{acao:{v:'lado',p:'DE LADO',f:['O caranguejo anda de ladinho!','Pra lá e pra cá!'],vez:'Anda de lado também!'}}],
   ['conhecer','tartaruga',{extra:['A tartaruguinha vai nadar no mar!']}],
   ['contar','concha',5,{f:'Olha quantas conchinhas na areia! Vamos contar?'}],
   ['cores','balao',[
     {p:'VERMELHO',sil:'VER-ME-LHO',c:'#ff4d4d',f:'Olha o balão! Ele é vermelho!'},
     {p:'VERDE',sil:'VER-DE',c:'#3fbf5a',f:'Esse balão é verde!'},
     {p:'AMARELO',sil:'A-MA-RE-LO',c:'#ffc61a',f:'E esse balão é amarelo!'}],{f:'Chegaram uns balões coloridos!',fim:'Olha! Os balões vão voar! Tchau, balões!'}],
   ['adivinha',[['caranguejo','Quem anda de ladinho?'],['sol','Quem é amarelo e quentinho?']]],
   ['danca'],
   ['tchau',{f:'Que dia lindo na praia! Vamos dizer tchau?'}]],
  fim:'Fim! Até o próximo dia de sol! Tchau, tchau!'},

 {n:9,e:'🚒',titulo:'Bi-bi! A cidade',bioma:'cidade',musica:'cap-09-cidade',cancao:'Bi-bi, fom-fom',
  oi:'Oi! Eu sou a Lili! Hoje nós vamos passear na cidade! Quanta coisa legal!',
  passos:[
   ['conhecer','carro'],
   ['conhecer','onibus',{extra:['O ônibus é grandão!','Ele leva muita gente!']}],
   ['conhecer','bombeiro',{extra:['O bombeiro é muito corajoso!','Ele ajuda todo mundo!']}],
   ['conhecer','bicicleta'],
   ['conhecer','cachorro',{acao:{v:'pula',p:'PULA',f:['O cachorro está feliz!','Ele abana o rabinho!']}}],
   ['contar','carro',4,{f:'Olha quantos carrinhos na rua! Vamos contar?'}],
   ['adivinha',['carro','bombeiro','cachorro']],
   ['danca'],
   ['tchau',{f:'A cidade é muito divertida! Vamos dizer tchau?'}]],
  fim:'Fim! Até o próximo passeio! Tchau, tchau!'},

 {n:10,e:'🌙',titulo:'Boa noite, Lili',bioma:'noite',musica:'',
  oi:'Oi! Eu sou a Lili! Olha, já é de noite. Está ficando escurinho...',
  passos:[
   ['conhecer','lua',{extra:['A lua brilha no céu!','Boa noite, lua!']}],
   ['contar','estrela',5,{f:'Olha as estrelinhas no céu! Vamos contar?'}],
   ['conhecer','coruja',{extra:['A coruja fica acordada de noite.','Ela cuida da floresta!']}],
   ['acao','gato',{v:'dorme',p:'DORME',f:['O gatinho está com soninho...','Ele vai dormir. Shhh!'],fica:1}],
   ['acao','cachorro',{v:'dorme',p:'DORME',f:['O cachorro também está com sono.','Boa noite, cachorro!'],fica:1}],
   ['fala','Agora é hora de dormir.','Vamos cantar uma musiquinha bem baixinho?'],
   ['musica','dorme-borboletinha'],
   ['tchau',{f:'Vamos dizer boa noite pros amiguinhos?',palavra:'Boa noite',f2:'Boa noite, boa noite!',beijo:'Um beijinho de boa noite!'}]],
  fim:'Fim! Durma bem! Boa noite!'},
];
