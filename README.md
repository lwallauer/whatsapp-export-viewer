# 💬 Visualizador de exportação do WhatsApp™

[![Wallauer.dev](https://img.shields.io/badge/Wallauer.dev-AI_Engineering-1f6b3a?style=for-the-badge&labelColor=111827)](#-autor)

[![Status](https://img.shields.io/badge/Status-v1.0-success)](#-funcionalidades)
[![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)](https://developer.mozilla.org/pt-BR/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript)
[![Privacidade](https://img.shields.io/badge/Privacidade-100%25_local-1f6b3a)](#-privacidade-e-lgpd)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-blue)](LICENSE)

Aplicação web que **abre, exibe e permite pesquisar conversas exportadas do WhatsApp™** (`.zip` ou `.txt`) com um layout inspirado no próprio aplicativo. Todo o processamento acontece **no navegador do usuário**: nenhum arquivo é enviado a servidores e nenhum dado é coletado.

🔗 **Demonstração:**  https://whats-appviewer.netlify.app/

---

## 📚 Sumário

- [🎯 Problema que resolve](#-problema-que-resolve)
- [✨ Funcionalidades](#-funcionalidades)
- [🗂️ Estrutura do Repositório](#️-estrutura-do-repositório)
- [⚙️ Tecnologias Utilizadas](#️-tecnologias-utilizadas)
- [🚀 Como Executar](#-como-executar)
- [📱 Como Exportar uma Conversa](#-como-exportar-uma-conversa)
- [🔄 Fluxo de Processamento](#-fluxo-de-processamento)
- [🔒 Privacidade e LGPD](#-privacidade-e-lgpd)
- [🌟 Boas Práticas](#-boas-práticas)
- [🔮 Próximos Passos](#-próximos-passos)
- [⚖️ Aviso Legal](#️-aviso-legal)
- [👤 Autor](#-autor)

---

## 🎯 Problema que resolve

O arquivo exportado pelo WhatsApp™ é um `.txt` cru (ou um `.zip` com dezenas de mídias soltas), difícil de ler, de pesquisar e de apresentar. Este projeto transforma essa exportação em uma **conversa navegável**, com mensagens, imagens, vídeos e figurinhas no lugar certo, sem exigir instalação e sem expor dados pessoais a terceiros.

**Casos de uso:** consulta e organização de históricos pessoais, apoio à documentação de conversas (por exemplo, para anexar a processos ou atendimentos) e geração de PDF a partir da conversa.

---

## ✨ Funcionalidades

- 📦 Leitura de exportações em **`.zip`** (com mídias) e **`.txt`** (somente texto).
- 🖼️ Suporte a mídias: **`.jpg`, `.png`, `.mp4`** e figurinhas **`.webp`**.
- 🔎 **Busca flutuante** centralizada, com contador de resultados em tempo real.
- 📄 **Gerar PDF** da conversa pela impressão do navegador (estilos próprios para `@media print`).
- 🧭 **Auto-scroll:** após o upload, a página foca no chat e oculta a seção inicial.
- 🔄 Botão **Novo arquivo**, com reset completo de estado e retorno ao topo.
- 🎨 Layout "Modern Classic", com cabeçalho compacto para ganhar espaço vertical.
- 📱 Interface responsiva (breakpoints em 768 px e 480 px).
- 🔐 Modal de **Política de Privacidade** em português, alinhada à LGPD.

---

## 🗂️ Estrutura do Repositório

```
whatsapp-export-viewer/
├── assets/
│   └── logo.png        # logotipo e favicon
├── css/
│   └── style.css       # estilos (layout, responsivo e impressão)
├── js/
│   ├── script.js       # leitura do .zip/.txt, renderização, busca, modais
│   └── vendor/
│       ├── jszip.min.js        # JSZip 3.10.1 (local, para funcionar offline)
│       └── JSZIP-LICENSE.md    # licença do JSZip (MIT / GPLv3)
├── index.html          # estrutura da página
├── .gitignore
├── LICENSE
└── README.md
```

---

## ⚙️ Tecnologias Utilizadas

| Tecnologia              | Finalidade                                                         |
| ----------------------- | ------------------------------------------------------------------ |
| HTML5                   | Estrutura semântica e acessível (`aria-*`)                         |
| CSS3                    | Layout, responsividade e estilos de impressão                      |
| JavaScript (ES6+)       | Lógica da aplicação, sem frameworks                                |
| [JSZip 3.10.1](https://stuk.github.io/jszip/) | Leitura do `.zip` no navegador (cópia local em `js/vendor/`) |
| File API / `FileReader` | Leitura local do arquivo selecionado                               |
| `URL.createObjectURL`   | Exibição das mídias sem enviá-las a nenhum servidor                |

---

## 🚀 Como Executar

Clone o repositório:

```
git clone https://github.com/lwallauer/whatsapp-export-viewer.git
cd whatsapp-export-viewer
```

Abra o `index.html` com um duplo clique no navegador. Não precisa de servidor, instalação nem internet.

> ⚠️ Mantenha as pastas `css/`, `js/` e `assets/` **junto** do `index.html`. Se você mover ou enviar só o `index.html`, a página perde o estilo e o comportamento.

Se preferir servir a pasta localmente:

```
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

---

## 📱 Como Exportar uma Conversa

1. No WhatsApp™, abra a conversa desejada.
2. Toque em **⋮ / nome do contato → Mais → Exportar conversa**.
3. Escolha **Incluir mídia** (gera `.zip`) ou **Sem mídia** (gera `.txt`).
4. Envie o arquivo para o computador e selecione-o na página inicial do visualizador.

---

## 🔄 Fluxo de Processamento

```
Usuário seleciona o arquivo (.zip ou .txt)
        ↓
FileReader lê o arquivo em memória (local)
        ↓
.zip → JSZip extrai o texto e as mídias   |   .txt → leitura direta
        ↓
Mídias viram URLs temporárias (createObjectURL)
        ↓
Mensagens são interpretadas e renderizadas no chat
        ↓
Busca em tempo real  •  Geração de PDF  •  Novo arquivo (reset)
```

---

## 🔒 Privacidade e LGPD

- **Processamento 100% local (client-side):** o arquivo nunca sai do dispositivo.
- **Funciona offline:** todas as dependências estão dentro do repositório, sem chamadas a CDNs.
- **Sem servidor, sem banco de dados, sem cookies de rastreamento.**
- Os dados existem apenas na memória da aba e desaparecem ao fechá-la ou ao usar **Novo arquivo**.
- A política completa, em 10 itens, está disponível no botão **Privacidade** da própria aplicação.

> ⚠️ **Atenção ao versionar:** o `.gitignore` já bloqueia `.zip` e arquivos de conversa, mas **nunca publique exportações reais** no repositório.

---

## 🌟 Boas Práticas

- **Separação de responsabilidades:** estrutura (`index.html`), apresentação (`css/style.css`) e comportamento (`js/script.js`) em arquivos distintos.
- **Sem dependências de build:** abre direto no navegador, sem Node, bundler ou framework.
- **Acessibilidade:** rótulos `aria-label`, `aria-hidden` e fechamento de modais por teclado (`Esc`).
- **Sem dependências externas:** a biblioteca JSZip é distribuída junto do projeto (`js/vendor/`), sem CDN.
- **Privacidade por padrão:** nenhuma requisição de dados do usuário.
- **Licenciamento:** projeto sob **MIT License** (ver [`LICENSE`](LICENSE)).

---

## 🔮 Próximos Passos

- Otimizar o `logo.png` (formato WebP e menor resolução) para reduzir o peso da página.
- Leitura em partes (streaming) para exportações muito grandes.
- Filtros por data e por participante.
- Tema escuro.

---

## ⚖️ Aviso Legal

Este é um projeto **independente** e **não é afiliado, patrocinado ou endossado** pela WhatsApp LLC ou pela Meta Platforms, Inc. *WhatsApp* é marca registrada de seus respectivos titulares, citada aqui apenas para identificar o formato de arquivo com o qual a ferramenta é compatível.

---

## 👨‍💻 Autor

**Leandro Wallauer** · [Wallauer.dev](https://wallauer.dev)

Empreendedor & Full Stack 💻 · Focado em IA e Tecnologia

*Criando soluções para facilitar propósitos e inspirar pessoas.*

🏢 [Informático Floripa](https://informaticofloripa.netlify.app) · 📍 Palhoça, SC

[![GitHub](https://img.shields.io/badge/GitHub-lwallauer-111827?logo=github)](https://github.com/lwallauer)
