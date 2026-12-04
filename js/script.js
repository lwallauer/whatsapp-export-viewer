/**
 * Versão 1.0 - Release Notes:
 * 
 * 1. Implementação de leitura de arquivos .zip e .txt (WhatsApp Export).
 * 2. Suporte a mídias: .jpg, .png, .mp4 e .webp (Stickers).
 * 3. Barra de busca flutuante centralizada com contador de resultados em tempo real.
 * 4. UX de auto-scroll: a página foca no chat após o upload, ocultando a Hero Section.
 * 5. Botão 'Novo Upload' com reset completo de estado e rolagem para o topo.
 * 6. Layout 'Modern Classic' com otimização de espaço vertical (header compacto).
 * 7. Privacidade Total: processamento 100% local (Client-side).
 */
let imageMap = {};
let attachmentMap = {};
let attachmentNameMap = {};

document.getElementById('fileInput').addEventListener('change', processarChat);

const privacyToggle = document.getElementById('privacyToggle');
const pdfButton = document.getElementById('pdfButton');
const privacyModal = document.getElementById('privacyModal');
const privacyClose = document.getElementById('privacyClose');
const donateFab = document.getElementById('donateFab');
const donateModal = document.getElementById('donateModal');
const donateClose = document.getElementById('donateClose');

function openPrivacyModal() {
    privacyModal.classList.add('active');
    privacyModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closePrivacyModal() {
    privacyModal.classList.remove('active');
    privacyModal.setAttribute('aria-hidden', 'true');
    if (!donateModal.classList.contains('active')) document.body.style.overflow = '';
}

function openDonateModal() {
    donateModal.classList.add('active');
    donateModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeDonateModal() {
    donateModal.classList.remove('active');
    donateModal.setAttribute('aria-hidden', 'true');
    if (!privacyModal.classList.contains('active')) document.body.style.overflow = '';
}

privacyToggle.addEventListener('click', openPrivacyModal);
pdfButton.addEventListener('click', function () {
    window.print();
});
privacyClose.addEventListener('click', closePrivacyModal);
privacyModal.addEventListener('click', function (e) {
    if (e.target === privacyModal) closePrivacyModal();
});
donateFab.addEventListener('click', openDonateModal);
donateClose.addEventListener('click', closeDonateModal);
donateModal.addEventListener('click', function (e) {
    if (e.target === donateModal) closeDonateModal();
});

document.getElementById('copyPixBtn').addEventListener('click', function () {
    const pixValue = document.getElementById('pixValue').textContent;
    navigator.clipboard.writeText(pixValue).then(function () {
        const btn = document.getElementById('copyPixBtn');
        const originalTitle = btn.title;
        btn.title = 'Chave PIX copiada!';
        btn.style.background = '#0a7e1a';
        setTimeout(function () {
            btn.title = originalTitle;
            btn.style.background = '';
        }, 2000);
    }).catch(function (err) {
        console.error('Erro ao copiar:', err);
    });
});

document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
        if (donateModal.classList.contains('active')) closeDonateModal();
        if (privacyModal.classList.contains('active')) closePrivacyModal();
    }
});

function createAttachmentHtml(fileName, url) {
    const ext = fileName.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) {
        return `<img src="${url}">`;
    } else if (ext === 'mp4') {
        return `<video controls style="max-width: 100%;"><source src="${url}" type="video/mp4"></video>`;
    } else if (['opus', 'aac', 'mp3'].includes(ext)) {
        const mime =
            ext === 'opus' ? 'audio/ogg; codecs=opus' :
                ext === 'mp3' ? 'audio/mpeg' :
                    ext === 'aac' ? 'audio/aac' :
                        `audio/${ext}`;
        return `<audio controls style="width: 100%;"><source src="${url}" type="${mime}"></audio><div style="margin-top:6px;"><a href="${url}" download="${fileName}" style="color: var(--accent); text-decoration: underline;">Baixar ${fileName}</a></div>`;
    } else if (['pdf', 'docx'].includes(ext)) {
        return `<a href="${url}" download="${fileName}" style="color: var(--accent); text-decoration: underline;">${fileName}</a>`;
    }
    return `<a href="${url}" download="${fileName}" style="color: var(--accent); text-decoration: underline;">${fileName}</a>`;
}

/**
 * LEITURA DE ARQUIVO - Versão Simplificada com FileReader Confiável
 * ESTRATÉGIA: Forçar uso de arquivos LOCAIS (não da nuvem)
 * Nota: Evitamos o atributo 'capture' para priorizar o seletor de arquivos local
 * FileReader é simples, robusto e comprovadamente funciona com arquivos locais
 */
function processarChat() {
    const file = document.getElementById('fileInput').files[0];
    if (!file) return;

    console.log('Arquivo selecionado:', file.name, '- Tamanho:', file.size, 'bytes');

    // Verificacao simples: arquivo vazio = nao foi totalmente baixado da nuvem
    if (file.size === 0) {
        alert('Arquivo vazio detectado.\n\nEste arquivo pode estar ainda na nuvem.\n\n⚠️ SOLUÇÃO: Baixe o arquivo para o seu celular ANTES de abrir no visualizador.');
        return;
    }

    showLoadingIndicator(true);
    attachmentMap = {};
    attachmentNameMap = {};

    // FileReader simples e confiável para leitura de arquivos locais
    const reader = new FileReader();

    reader.onload = function (event) {
        try {
            if (file.name.endsWith('.zip')) {
                // Processa arquivo ZIP com JSZip
                const buffer = event.target.result;
                const zip = new JSZip();

                zip.loadAsync(buffer).then(function () {
                    let txtContent = '';
                    const promises = [];

                    zip.forEach(function (relativePath, zipEntry) {
                        if (zipEntry.dir) return;

                        if (relativePath.endsWith('.txt')) {
                            promises.push(zipEntry.async('text').then(function (content) {
                                txtContent = content;
                            }));
                        } else {
                            promises.push(zipEntry.async('blob').then(function (blob) {
                                const url = URL.createObjectURL(blob);
                                attachmentMap[relativePath] = url;
                                const baseName = relativePath.split('/').pop();
                                if (baseName) attachmentNameMap[baseName.toLowerCase()] = url;
                            }));
                        }
                    });

                    Promise.all(promises).then(function () {
                        processTxtContent(txtContent);
                        showLoadingIndicator(false);
                    });
                }).catch(function (error) {
                    console.error('Erro ao descompactar ZIP:', error);
                    alert('Erro: Não foi possível processar o arquivo ZIP.\n\nVerifique se o arquivo está corrompido ou tente novamente.');
                    showLoadingIndicator(false);
                });
            } else {
                // Processa arquivo TXT direto
                const content = event.target.result;
                processTxtContent(content);
                showLoadingIndicator(false);
            }
        } catch (error) {
            console.error('Erro ao processar arquivo:', error);
            alert('Erro ao processar arquivo: ' + error.message);
            showLoadingIndicator(false);
        }
    };

    reader.onerror = function () {
        console.error('Erro ao ler arquivo');
        alert('Erro ao ler o arquivo. Tente novamente.');
        showLoadingIndicator(false);
    };

    // Inicia leitura com FileReader
    if (file.name.endsWith('.zip')) {
        reader.readAsArrayBuffer(file);
    } else {
        reader.readAsText(file);
    }
}

/**
 * Gerencia o indicador visual de carregamento de arquivo
 * @param {boolean} show - Se true, mostra o loading; se false, oculta
 */
function showLoadingIndicator(show) {
    let loader = document.getElementById('fileLoadingIndicator');

    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'fileLoadingIndicator';
        loader.className = 'file-loading';
        loader.innerHTML = '<span class="spinner"></span><span class="loading-text">⏳ Processando arquivo...</span>';
        const chatDiv = document.getElementById('chat');
        if (chatDiv && chatDiv.parentNode) {
            chatDiv.parentNode.insertBefore(loader, chatDiv);
        }
    }

    if (show) {
        loader.classList.add('active');
        console.log('⏳ Indicador de carregamento exibido');
    } else {
        loader.classList.remove('active');
        console.log('✅ Indicador de carregamento ocultado');
    }
}

function processTxtContent(content) {
    const lines = content.split('\n');
    const chatDiv = document.getElementById('chat');
    chatDiv.innerHTML = '';
    let lastDateKey = null;

    const pattern = /^\[?(\d{2}\/\d{2}\/\d{2,4})[,\s](\d{2}:\d{2})(?::\d{2})?\]?\s?[\s-]\s?([^:]+):\s(.*)$/;

    lines.forEach(line => {
        const cleanLine = line.trim();
        if (!cleanLine) return;

        const match = cleanLine.match(pattern);

        if (match) {
            const [_, date, time, name, msg] = match;
            const dateKey = date;
            if (dateKey !== lastDateKey) {
                lastDateKey = dateKey;

                const parts = dateKey.split('/');
                const day = parseInt(parts[0], 10);
                const month = parseInt(parts[1], 10);
                const year = parts[2];
                const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
                const label = (day && month) ? `${day} de ${meses[(month - 1) || 0]} de ${year}` : dateKey;

                const divider = document.createElement('div');
                divider.className = 'date-divider';
                divider.textContent = label;
                chatDiv.appendChild(divider);
            }
            const isMe = name.includes("Você") || name.includes("Informático");
            const side = isMe ? "right" : "left";

            let msgHtml = `<span>${msg}</span>`;

            // Check imageMap first (for backward compatibility)
            for (let fileName in imageMap) {
                if (msg.includes(fileName)) {
                    msgHtml = `<img src="${imageMap[fileName]}"><span>${msg}</span>`;
                    break;
                }
            }

            // Check attachmentMap for other types (case-insensitive + extraction)
            const msgLower = msg.toLowerCase();
            const fileMatch = msgLower.match(/([\w\-(). ]+\.(?:jpg|jpeg|png|gif|mp4|opus|aac|mp3|pdf|docx))/i);
            if (fileMatch) {
                const hit = fileMatch[1].toLowerCase();
                if (attachmentNameMap[hit]) {
                    msgHtml = createAttachmentHtml(hit, attachmentNameMap[hit]) + `<span>${msg}</span>`;
                }
            }
            if (msgHtml === `<span>${msg}</span>`) {
                for (let fileNameLower in attachmentNameMap) {
                    if (msgLower.includes(fileNameLower)) {
                        msgHtml = createAttachmentHtml(fileNameLower, attachmentNameMap[fileNameLower]) + `<span>${msg}</span>`;
                        break;
                    }
                }
            }

            if (msg.includes("Eu selecionei certo") && Object.keys(imageMap).length > 0) {
                const firstImg = Object.values(imageMap)[0];
                msgHtml = `<img src="${firstImg}"><span>${msg}</span>`;
            }

            const div = document.createElement('div');
            div.className = `msg ${side}`;
            div.innerHTML = `${!isMe ? `<span class="name">${name}</span>` : ''}${msgHtml}<span class="time">${time}</span>`;
            chatDiv.appendChild(div);
        } else {
            const lastMsg = chatDiv.lastElementChild;
            if (lastMsg && !cleanLine.match(/^\d{2}\/\d{2}\//)) {
                const span = lastMsg.querySelector('span:not(.name):not(.time)');
                if (span) span.innerHTML += '<br>' + cleanLine;
            }
        }
    });
    // Auto-scroll: leva o chat para o foco do usuário
    scrollToChatView();
    // Mostra o botão 'Novo Arquivo'
    var btnNovo = document.getElementById('btnNovoArquivo');
    if (btnNovo) btnNovo.classList.add('visible');
}

/* ========== AUTO-SCROLL após carregar o chat ========== */
function scrollToChatView() {
    const header = document.querySelector('.chat-header');
    if (header) {
        window.scrollTo({ top: header.offsetTop, behavior: 'smooth' });
    }
}

/* ========== BOTÃO NOVO ARQUIVO ========== */
(function initNovoBotao() {
    var btn = document.getElementById('btnNovoArquivo');
    if (!btn) return;
    btn.addEventListener('click', function () {
        // 1. Limpar o chat
        var chatDiv = document.getElementById('chat');
        if (chatDiv) chatDiv.innerHTML = '';

        // 2. Resetar estado interno
        attachmentMap = {};
        attachmentNameMap = {};
        imageMap = {};

        // 3. Resetar busca
        var searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = '';
        var counter = document.getElementById('searchCounter');
        if (counter) { counter.textContent = ''; counter.classList.add('hidden'); }

        // 4. Resetar o input de arquivo
        var fileInput = document.getElementById('fileInput');
        if (fileInput) fileInput.value = '';

        // 5. Ocultar o botão e rolar suavemente para o topo (0px)
        btn.classList.remove('visible');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
})();

document.getElementById('searchInput').addEventListener('input', function () {
    const searchTerm = this.value.toLowerCase().trim();
    const messages = document.querySelectorAll('#chat .msg');
    let count = 0;

    messages.forEach(msg => {
        let originalHtml = msg.getAttribute('data-original-html');
        if (!originalHtml) {
            originalHtml = msg.innerHTML;
            msg.setAttribute('data-original-html', originalHtml);
        }

        const text = msg.textContent.toLowerCase();

        if (searchTerm === '') {
            msg.style.display = '';
            msg.innerHTML = originalHtml;
        } else if (text.includes(searchTerm)) {
            msg.style.display = '';
            count++;
            const escapedTerm = searchTerm.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\\\$&');
            // Lookahead garante que o termo só será destacado se estiver fora de tags HTML
            const regex = new RegExp('(' + escapedTerm + ')(?![^<]*>)', 'gi');
            msg.innerHTML = originalHtml.replace(regex, '<mark>$1</mark>');
        } else {
            msg.style.display = 'none';
        }
    });

    const counter = document.getElementById('searchCounter');
    if (searchTerm === '') {
        counter.classList.add('hidden');
    } else {
        counter.classList.remove('hidden');
        counter.textContent = count + (count === 1 ? ' resultado encontrado' : ' resultados encontrados');
    }
});
