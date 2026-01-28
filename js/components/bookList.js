import { dbService } from '../services/indexedDB.js';

export function NotebookList(onNavigate) {
    const container = document.createElement('div');
    container.className = 'book-list-container';
    container.innerHTML = /*html*/ `
        <div class="book-list">
            <h1>Cuadernos</h1>
            <ul id="notebooks-list">
                <li>Cargando...</li>
            </ul>
            <input type="text" id="name-new-book" placeholder="nombre del nuevo cuaderno"/>
            <button id="new-book">Nuevo Cuaderno</button>
        </div>
    `;
    
    const ul = container.querySelector('#notebooks-list');
    const input = container.querySelector('#name-new-book');
    
    async function loadNotebooks() {
        const notebooks = await dbService.getAll('notebooks');
        ul.innerHTML = '';
        if (notebooks.length === 0) {
            ul.innerHTML = '<li>No hay cuadernos</li>';
        } else {
            notebooks.forEach(notebook => {
                const li = document.createElement('li');
                
                const title = document.createElement('span');
                title.className = 'notebook-title';
                title.textContent = notebook.title;
                
                const date = document.createElement('span');
                date.className = 'notebook-date';
                const updated = new Date(notebook.updated);
                date.textContent = updated.toLocaleDateString('es-ES', { 
                    day: '2-digit', 
                    month: '2-digit', 
                    year: 'numeric' 
                });
                
                li.appendChild(title);
                li.appendChild(date);
                li.style.cursor = 'pointer';
                li.addEventListener('click', () => {
                    onNavigate('notebook', { notebookId: notebook.id });
                });
                ul.appendChild(li);
            });
        }
    }
    
    container.querySelector('#new-book').addEventListener('click', async () => {
        const name = input.value.trim();
        if (name) {
            const newNotebook = {
                id: Date.now().toString(),
                title: name,
                created: new Date().toISOString(),
                updated: new Date().toISOString(),
                pageIds: []
            };
            await dbService.add('notebooks', newNotebook);
            input.value = '';
            await loadNotebooks();
        }
    });
    
    loadNotebooks();
    
    return container;
}
