import { dbService } from '../services/indexedDB.js';

export function Notebook(onNavigate, data = {}) {
    const { notebookId } = data;
    const container = document.createElement('div');
    container.className = 'notebook-container';
    container.innerHTML = /* html */ `
        <header id="notebook-header">
            <h1 id="notebook-title">Cuaderno</h1>
            <button id="back-to-list">
                <svg width="24" height="24"><use href="#icon-arrow-right"></use></svg>
            </button>
        </header>
        <div class="notebook">
            <div id="notebook-content" contenteditable="true" spellcheck="false">
            </div>
            <div id="notebook-toolbar">
                <button id="prev-page" class="tool-btn nav-arrow" title="Página anterior">
                    <svg width="20" height="20"><use href="#icon-arrow-left"></use></svg>
                </button>
                <div class="toolbar-center">
                    <button class="tool-btn" title="Cortar">
                        <svg width="20" height="20"><use href="#icon-cut"></use></svg>
                    </button>
                    <button class="tool-btn" title="Pegar">
                        <svg width="20" height="20"><use href="#icon-clipboard"></use></svg>
                    </button>
                    <button class="tool-btn" title="Centrar">
                        <svg width="20" height="20"><use href="#icon-align-center"></use></svg>
                    </button>
                    <button class="tool-btn" title="Negrita">
                        <svg width="20" height="20"><use href="#icon-bold"></use></svg>
                    </button>
                    <button class="tool-btn" title="Itálica">
                        <svg width="20" height="20"><use href="#icon-italic"></use></svg>
                    </button>
                </div>
                <button id="next-page" class="tool-btn nav-arrow" title="Página siguiente">
                    <svg width="20" height="20"><use href="#icon-arrow-right"></use></svg>
                </button>
            </div>
        </div>
    `;
    
    const notebookContent = container.querySelector('#notebook-content');
    const notebookTitle = container.querySelector('#notebook-title');
    const prevBtn = container.querySelector('#prev-page');
    const nextBtn = container.querySelector('#next-page');
    
    let currentPageIndex = 0;
    let pageIds = [];
    
    container.querySelector('#back-to-list').addEventListener('click', () => {
        onNavigate('list');
    });
    
    async function loadPage(index) {
        if (notebookId && pageIds.length > 0 && index >= 0 && index < pageIds.length) {
            const page = await dbService.get('pages', pageIds[index]);
            if (page && page.html) {
                notebookContent.innerHTML = page.html;
                currentPageIndex = index;
                updateNavButtons();
            }
        }
    }
    
    function updateNavButtons() {
        prevBtn.disabled = currentPageIndex === 0;
        nextBtn.disabled = currentPageIndex === pageIds.length - 1;
    }
    
    async function init() {
        if (notebookId) {
            const notebook = await dbService.get('notebooks', notebookId);
            if (notebook) {
                notebookTitle.textContent = notebook.title;
                if (notebook.pageIds && notebook.pageIds.length > 0) {
                    pageIds = notebook.pageIds;
                    await loadPage(0);
                }
            }
        }
    }
    
    prevBtn.addEventListener('click', () => {
        if (currentPageIndex > 0) {
            loadPage(currentPageIndex - 1);
        }
    });
    
    nextBtn.addEventListener('click', () => {
        if (currentPageIndex < pageIds.length - 1) {
            loadPage(currentPageIndex + 1);
        }
    });
    
    init();
    
    return container;
}
