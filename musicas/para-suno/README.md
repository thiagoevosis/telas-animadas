# Músicas para gravar no Suno

Cada capítulo tem uma hora da dança ("Agora vamos dançar!"). Enquanto a música do capítulo não existe, toca uma musiquinha de caixinha de 14 segundos. Quando você gravar a música no Suno e salvar com o nome certo, o capítulo toca ela inteira no lugar, com os bichinhos dançando.

## Como gravar cada uma

1. No Suno, abra **Create** e ligue o modo **Custom**.
2. Copie o **Estilo** do arquivo da música para o campo *Style of Music* (as palavras estão em inglês porque o Suno entende melhor o estilo assim; a letra continua em português).
3. Copie a **Letra** para o campo *Lyrics*. As marcas entre colchetes (`[Verse 1]`, `[Chorus]`, `[Outro]`) dizem ao Suno onde é verso, refrão e final: deixe-as.
4. Escreva o **Título** e gere. O Suno faz duas versões: escolha a que tiver a voz mais clara e o ritmo mais calmo.
5. Baixe o MP3 e salve em `musicas/suno/` com o nome do arquivo indicado (ex.: `musicas/suno/cap-01-fazendinha.mp3`).

Dica: músicas de 1 min 30 a 2 min deixam o capítulo num tamanho bom. Se sair longa demais, use *Crop* no próprio Suno.

## Letra aparecendo na tela (opcional)

Para a letra aparecer embaixo enquanto toca, gere os tempos de cada palavra:

```
tools/palavras.sh musicas/suno/cap-01-fazendinha.mp3
```

e monte `musicas/suno/cap-01-fazendinha.tempos.json` com um verso por linha, no formato `[[início, fim, "verso"], ...]` (em segundos). Ou é só me pedir: eu faço isso para todas de uma vez.

## As músicas

| Capítulo | Música | Arquivo para salvar |
|---|---|---|
| 1. A fazendinha | [Na fazendinha da Lili](cap-01-fazendinha.md) | `musicas/suno/cap-01-fazendinha.mp3` |
| 2. A lagoa | [Pula, sapinho](cap-02-lagoa.md) | `musicas/suno/cap-02-lagoa.mp3` |
| 3. O fundo do mar | [Lá no fundo do mar](cap-03-fundo-do-mar.md) | `musicas/suno/cap-03-fundo-do-mar.mp3` |
| 4. O safari | [Safari da Lili](cap-04-safari.md) | `musicas/suno/cap-04-safari.mp3` |
| 5. O jardim das cores | [Jardim das cores](cap-05-jardim.md) | `musicas/suno/cap-05-jardim.mp3` |
| 6. Esconde-esconde na floresta | [Cadê, cadê?](cap-06-esconde-esconde.md) | `musicas/suno/cap-06-esconde-esconde.mp3` |
| 7. A terra da neve | [Brrr, que frio!](cap-07-neve.md) | `musicas/suno/cap-07-neve.mp3` |
| 8. Um dia na praia | [Um dia na praia](cap-08-praia.md) | `musicas/suno/cap-08-praia.mp3` |
| 9. Bi-bi! A cidade | [Bi-bi, fom-fom](cap-09-cidade.md) | `musicas/suno/cap-09-cidade.mp3` |
| 10. Boa noite, Lili | usa a canção de ninar "Dorme, borboletinha" que já existe | (nenhum) |

## Regravar as músicas que já existem (opcional)

As quatro músicas do site (Borboleta colorida, ABC dos bichinhos, Contando borboletas e Dorme, borboletinha) foram feitas no Lyria. Se quiser a versão do Suno, a letra e o estilo estão em `musicas/<nome>.txt`. Salve o novo MP3 por cima de `musicas/<nome>.mp3` e me peça para acertar os tempos da letra (eles mudam com a gravação nova).
