// Locais mostrados no mapa oficial enviado pela equipe.
const lugares = [
    { id: 'boutique-prime', nome: 'Boutique Prime Restaurante', tipo: 'restaurante', categoria: 'Restaurantes' },
    { id: 'beit-al-zatar', nome: 'Beit Al Zatar Restaurante Árabe', tipo: 'restaurante', categoria: 'Restaurantes' },
    { id: 'dom-floripa', nome: 'Dom Floripa', tipo: 'restaurante', categoria: 'Restaurantes' },
    { id: 'seu-braganca', nome: 'Seu Bragança', tipo: 'bar', categoria: 'Bares e botecos' },
    { id: 'the-best-acai', nome: 'The Best Açaí', tipo: 'acai', categoria: 'Açaí' },
    { id: 'ori', nome: 'Boteco ORI', tipo: 'bar', categoria: 'Bares e botecos' },
    { id: 'mr-hoppy', nome: 'Mr. Hoppy', tipo: 'bar', categoria: 'Bares e botecos' },
    { id: 'dez55', nome: 'Dez 55 Bar', tipo: 'bar', categoria: 'Bares e botecos' },
    { id: 'afonso-burger', nome: 'Afonso Burger', tipo: 'restaurante', categoria: 'Restaurantes' },
    { id: 'restaurante-dubai', nome: 'Restaurante Dubai', tipo: 'restaurante', categoria: 'Restaurantes' },
    { id: 'forneria-catarina', nome: 'Forneria Catarina', tipo: 'restaurante', categoria: 'Restaurantes' },
    { id: 'eatsy', nome: 'Eatsy Restaurante Cafeteria', tipo: 'restaurante', categoria: 'Restaurantes' }
];

const cards = document.querySelector('#cards');
const filtros = document.querySelectorAll('[data-filter]');
const busca = document.querySelector('#busca');
let filtro = 'todos';
let visitas = new Set();

try {
    const dados = JSON.parse(localStorage.getItem('madre-visitas-v1') || '[]');
    if (Array.isArray(dados)) {
        visitas = new Set(dados.filter(id => lugares.some(lugar => lugar.id === id)));
    }
} catch (erro) {
    console.warn('Registros locais indisponíveis.', erro);
}

function salvar() {
    try {
        localStorage.setItem('madre-visitas-v1', JSON.stringify([...visitas]));
    } catch (erro) {
        console.warn('Não foi possível salvar os registros.', erro);
    }
}

function normalizar(texto) {
    return texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function simbolo(tipo) {
    if (tipo === 'restaurante') return '✳';
    if (tipo === 'bar') return '✦';
    return '❋';
}

function render() {
    const termo = busca.value.trim();
    const encontrados = lugares.filter(lugar =>
        (filtro === 'todos' || lugar.tipo === filtro) &&
        normalizar(lugar.nome).includes(normalizar(termo))
    );

    cards.innerHTML = encontrados.map(lugar => `
        <article class="place">
            <div class="place-art ${lugar.tipo}" aria-hidden="true">
                <span>${simbolo(lugar.tipo)}</span>
                <small>GUIA DA MADRE · ${lugar.categoria}</small>
            </div>
            <div class="place-body">
                <div>
                    <span class="tag">${lugar.categoria}</span>
                    <h3>${lugar.nome}</h3>
                    <button type="button" class="visit" data-visit="${lugar.id}" aria-pressed="${visitas.has(lugar.id)}">${visitas.has(lugar.id) ? '✓ Visitado' : '+ Marcar visita'}</button>
                </div>
                <a aria-label="Buscar localização de ${lugar.nome}" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lugar.nome + ' Florianópolis')}">↗</a>
            </div>
        </article>
    `).join('') || '<p>Nenhum local encontrado. Tente outro nome ou categoria.</p>';
}

function atualizarPassaporte() {
    document.querySelector('#progress-text').textContent = `${visitas.size} de ${lugares.length} visitas registradas`;
    const progress = document.querySelector('#progress');
    progress.max = lugares.length;
    progress.value = visitas.size;
    document.querySelector('#stamps').innerHTML = lugares.map(lugar => `
        <button type="button" class="stamp-button ${visitas.has(lugar.id) ? 'visited' : ''}" data-visit="${lugar.id}" aria-pressed="${visitas.has(lugar.id)}">
            <span>${visitas.has(lugar.id) ? '✓' : '✳'}</span>
            ${lugar.nome}
        </button>
    `).join('');
}

filtros.forEach(botao => {
    botao.addEventListener('click', () => {
        filtro = botao.dataset.filter;
        filtros.forEach(item => {
            item.classList.toggle('active', item === botao);
            item.setAttribute('aria-pressed', String(item === botao));
        });
        render();
    });
    botao.setAttribute('aria-pressed', String(botao.dataset.filter === filtro));
});

busca.addEventListener('input', render);
document.addEventListener('click', evento => {
    const botao = evento.target.closest('[data-visit]');
    if (!botao) return;
    const id = botao.dataset.visit;
    if (visitas.has(id)) visitas.delete(id);
    else visitas.add(id);
    salvar();
    render();
    atualizarPassaporte();
    const novo = [...document.querySelectorAll('[data-visit]')].find(item => item.dataset.visit === id && item.className === botao.className);
    if (novo) novo.focus();
});

document.querySelector('#reset').addEventListener('click', () => {
    if (!confirm('Limpar todas as visitas registradas neste navegador?')) return;
    visitas.clear();
    salvar();
    render();
    atualizarPassaporte();
});

render();
atualizarPassaporte();
