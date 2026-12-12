# Telas Animadas

Site com um passeio sem fim da borboletinha Lili. O cenário se gera sozinho (campo florido → fazendinha → montanhas → terra da neve → floresta → bosque do outono → cidade → terra do arco-íris → praia → noite estrelada → de novo), em camadas como um jogo de corrida. De vez em quando a Lili vem para a frente, cresce e manda um beijinho; tocar nela também faz isso.

Modos (botões embaixo, ou teclas 1–5):
- **Passeio**: só a viagem, com música de caixinha gerada na hora.
- **Músicas**: quatro músicas originais com a letra na tela (karaokê).
- **ABC**: a música "ABC dos bichinhos" (um bichinho conhecido por verso) e depois as letras uma a uma: a Lili fala a letra e mostra 3 cartões (bichinhos e coisas do dia a dia), um de cada vez, com pausa. Sem doces, de propósito.
- **1 2 3**: a música de contar e depois de 1 a 10, com as borboletas chegando.

- **Historinhas** (tecla 5): 10 capítulos narrados em que a Lili apresenta bichinhos, cores, números e contrários (grande e pequeno, frio e quente), sempre devagar e com "Sua vez!" para a criança repetir.

Para gravar a tela: "Tela cheia" (F) e "Esconder botões" (H). Um toque na tela traz os botões de volta. M liga e desliga o som. L liga e desliga a legenda.

O desenho está em `index.html` (canvas, som pelo Web Audio). As historinhas ficam em `capitulos.js`. A página precisa ser aberta por um servidor (o link publicado ou `tools/abrir.sh`): aberta como arquivo solto, a narração e as músicas não carregam e entra a voz robótica do navegador.

## Historinhas (capítulos)

| | Capítulo | O que ensina |
|---|---|---|
| 1 | A fazendinha | vaca, porco, galinha, pintinhos, cavalo, ovelha e seus sons |
| 2 | A lagoa | sapo, pato, peixinhos, tartaruga, joaninha |
| 3 | O fundo do mar | cores com peixinhos, polvo, baleia, caranguejo, golfinho |
| 4 | O safari | leão, elefante, girafa, macaco, zebra; grande e pequeno |
| 5 | O jardim das cores | cores das flores, abelha, joaninha, caracol, contar até 5 |
| 6 | Esconde-esconde na floresta | cadê o coelho, esquilo, coruja, raposa, urso |
| 7 | A terra da neve | pinguim, urso polar, foca, boneco de neve; frio e quente |
| 8 | Um dia na praia | sol, caranguejo, tartaruga, conchinhas, balões coloridos |
| 9 | Bi-bi! A cidade | carro, ônibus, caminhão de bombeiro, bicicleta, cachorro |
| 10 | Boa noite, Lili | lua, estrelinhas, coruja, bichinhos dormindo, canção de ninar |

### Gravar um capítulo

1. `tools/abrir.sh 1` abre o Chrome já no capítulo 1 (o botão vira "Começar o capítulo 1").
2. Comece a gravar a tela, clique no botão, aperte F e H.
3. No fim aparece "Fim!" com o próximo capítulo e a Lili volta ao passeio: pare a gravação.

Esc interrompe um capítulo. A tecla 5 (ou o botão "Historinhas") abre a lista para escolher.

- Capas: `capas/capitulo-NN.png` (1280×720). Para refazer: `tools/abrir.sh capa 3` e um print da tela.
- Títulos, descrições e tags do YouTube: `youtube/capitulos.md`.

### Narração

Todas as falas são gravadas antes com as vozes do Mac (Sandra, premium, para a Lili e os bichinhos menores; Nando para os bichos grandes), com o tom ajustado no ffmpeg:

```
python3 tools/narrar.py
```

Ele roda todos os capítulos no Chrome sem tela para juntar as falas, grava só as que faltam em `narracao/` e apaga as que não são mais usadas. Rode de novo sempre que mudar um texto em `capitulos.js`. Os sons dos bichos estão escritos do jeito que a voz do Mac fala certo (ela soletra coisas como "Arf" e "Bi"): confira com o Whisper antes de trocar.

### Escrever um capítulo novo

Copie um capítulo em `capitulos.js` e troque os passos (a lista de passos possíveis está no começo do arquivo). Bichinho novo entra em `ANIMAIS`. Depois rode `python3 tools/narrar.py`.

### Músicas dos capítulos (Suno)

Cada capítulo tem uma hora da dança. As letras e os estilos para gravar no Suno estão em `musicas/para-suno/` (comece pelo `README.md` de lá). O MP3 vai para `musicas/suno/<nome>.mp3` e o capítulo passa a tocá-lo sozinho; com um `<nome>.tempos.json` ao lado, a letra aparece na tela.

## Músicas cantadas (Lyria 3 pela OpenRouter)

1. Escreva o pedido em `musicas/<nome>.txt` (estilo, voz e a letra).
2. `python3 tools/gerar_musica.py musicas/<nome>.txt` gera o `.mp3` (Lyria 3 Pro, US$ 0,08 por música; `--clip` faz 30 s por US$ 0,04).
3. Tempos de cada verso: `tools/palavras.sh musicas/<nome>.mp3` (Whisper local, tempo de cada palavra) é o mais confiável. A primeira palavra depois de um instrumental sai adiantada: confira esses pontos. O `tools/tempos_letra.py` (modelo pela OpenRouter) dá uma primeira ideia, mas vai atrasando ao longo da música. Os tempos finais ficam em `musicas/<nome>.tempos.json` e no `at:` da música.
4. No `index.html`, a música ganha `audio:` e `at:` (os tempos), e o site toca a gravação com a letra acompanhando.

A chave fica em `~/.config/openrouter/key`.
