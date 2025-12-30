import { dbService } from '../services/indexedDB.js';

export function Sheet(notebookId) {
    const container = document.createElement('div');
    container.className = 'sheet-container';
    container.innerHTML = /* html */ `
        <div class="sheet">
            <div id="sheet-options">
                <div class="toolbar">
                    <button class="tool-btn" title="Cortar">✂️</button>
                    <button class="tool-btn" title="Pegar">📋</button>
                    <button class="tool-btn" title="Centrar">⬛</button>
                    <button class="tool-btn" title="Negrita"><strong>B</strong></button>
                    <button class="tool-btn" title="Itálica"><em>I</em></button>
                </div>
            </div>    
            <div id="sheet-content" contenteditable="true">
            </div>
        </div>
    `;
    
    const sheetContent = container.querySelector('#sheet-content');
    
    async function loadPages() {
        if (notebookId) {
            const notebook = await dbService.get('notebooks', notebookId);
            if (notebook && notebook.pageIds && notebook.pageIds.length > 0) {
                const firstPageId = notebook.pageIds[0];
                const page = await dbService.get('pages', firstPageId);
                if (page && page.html) {
                    sheetContent.innerHTML = page.html;
                }
            }
        }
    }
    
    loadPages();
    
    return container;
}
