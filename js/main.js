import { NotebookList } from './components/bookList.js';
import { Book } from './components/book.js';
import { dbService } from './services/indexedDB.js';
import { DataLoader } from './services/dataLoader.js';

const app = document.getElementById('app');
let currentView = 'list';

function navigate(view, data = {}) {
    app.innerHTML = '';
    currentView = view;
    
    if (view === 'list') {
        const notebookList = NotebookList(navigate);
        app.appendChild(notebookList);
    } else if (view === 'book') {
        const book = Book(navigate, data);
        app.appendChild(book);
    }
}

async function init() {
    console.log('🚀 Iniciando aplicación...');
    
    await dbService.init();
    console.log('✅ IndexedDB inicializado');
    
    const notebooks = await dbService.getAll('notebooks');
    
    if (notebooks.length === 0) {
        console.log('📁 Base de datos vacía, cargando desde data/...');
        const loaded = await DataLoader.loadFromFiles();
        if (!loaded) {
            console.log('⚠️ No se encontraron archivos en data/, base de datos vacía');
        }
    } else {
        console.log(`📚 ${notebooks.length} cuadernos encontrados en IndexedDB`);
    }
    
    window.addEventListener('beforeunload', async (e) => {
        console.log('💾 Exportando datos antes de cerrar...');
        await DataLoader.exportToFiles();
    });
    
    navigate('list');
}

init();

window.exportData = () => DataLoader.exportToFiles();
