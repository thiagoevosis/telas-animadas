# Telas Animadas

Site com um passeio sem fim da borboletinha Lili. O cenário se gera sozinho (campo florido → montanhas → floresta → cidade → praia → noite estrelada → de novo), em camadas como um jogo de corrida.

Modos (botões embaixo, ou teclas 1–4):
- **Passeio**: só a viagem, com música de caixinha gerada na hora.
- **Músicas**: quatro músicas originais com a letra na tela (karaokê).
- **ABC**: a música do ABC e depois as letras uma a uma, com figura e voz.
- **1 2 3**: a música de contar e depois de 1 a 10, com as borboletas chegando.

Para gravar a tela: "Tela cheia" (F) e "Esconder botões" (H). Um toque na tela traz os botões de volta. M liga e desliga o som.

Tudo está em `index.html`: desenho em canvas, som pelo Web Audio e voz pela síntese de fala do navegador (pt-BR).

## Músicas cantadas (Lyria 3 pela OpenRouter)

1. Escreva o pedido em `musicas/<nome>.txt` (estilo, voz e a letra).
2. `python3 tools/gerar_musica.py musicas/<nome>.txt` gera o `.mp3` (Lyria 3 Pro, US$ 0,08 por música; `--clip` faz 30 s por US$ 0,04).
3. `python3 tools/tempos_letra.py musicas/<nome>.mp3` descobre em que segundo começa cada verso (`.tempos.json`).
4. No `index.html`, a música ganha `audio:` e `at:` (os tempos), e o site toca a gravação com a letra acompanhando.

A chave fica em `~/.config/openrouter/key`.
