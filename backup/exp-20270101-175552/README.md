# Snapshot de exp/ — como estava antes do "já rimou com…"

Cópia literal de `exp/` no commit `402a3f01141a29db915cbcecb770c24dd256b480` (2026-12-25), guardada em
2027-01-01 17:55:52 a pedido do usuário: um jeito de voltar atrás no uso nas letras
(linha "termina verso em X das 387 músicas", "em N músicas" nas cartas e o botão
"ver só essas"), que entrou pelo PR #66.

## Voltar atrás

**Desfazer só essa etapa** (o melhor caminho: mantém o que vier depois em `exp/`, o
experimento `en/` e o texto do `docs/VISAO.md`):

```bash
git revert 30802dd
```

Testado em 2027-01-01: `exp/` volta idêntico a esta cópia. Traz de volta também
`en/desgaste-pt.js`, a contagem antiga, que contava letras repetidas; pode ser apagado.

**Restaurar a cópia inteira** (perde qualquer mudança feita em `exp/index.html` depois dela):

```bash
cp backup/exp-20270101-175552/index.html exp/index.html
```

Nos dois casos as palavras salvas continuam: ficam no navegador, não no projeto.
