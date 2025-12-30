import { Reference } from './reference.js';
import { Sheet } from './sheet.js';
import { Link } from './link.js';
import { dbService } from '../services/indexedDB.js';

export function Book(onNavigate, data = {}) {
    const { notebookId } = data;
    const container = document.createElement('div');
    container.className = 'book-container';
    container.innerHTML = /* html */ `
        <div class="book">
            <div id="head-title">
                <h1>Cuaderno</h1>
                <button id="back-to-list">Volver</button>
            </div>
            <div id="link-section"></div>
            <div id="reference-section"></div>
            <div id="sheet-section"></div>
        </div>
    `;
    
    container.querySelector('#back-to-list').addEventListener('click', () => {
        onNavigate('list');
    });
    
    const linkSection = container.querySelector('#link-section');
    const referenceSection = container.querySelector('#reference-section');
    const sheetSection = container.querySelector('#sheet-section');
    
    linkSection.appendChild(Link());
    referenceSection.appendChild(Reference());
    sheetSection.appendChild(Sheet(notebookId));
    
    async function loadNotebook() {
        if (notebookId) {
            const notebook = await dbService.get('notebooks', notebookId);
            if (notebook) {
                container.querySelector('h1').textContent = notebook.title;
            }
        }
    }
    
    loadNotebook();
    
    return container;
}
