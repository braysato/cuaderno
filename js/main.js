import { NotebookList } from './components/bookList.js';
import { Notebook } from './components/notebook.js';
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
    } else if (view === 'notebook') {
        const notebook = Notebook(navigate, data);
        app.appendChild(notebook);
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
    
    window.addEventListener('beforeunload', (e) => {
        console.log('💾 Guardando datos antes de cerrar...');
        DataLoader.exportToFiles();
    });
    
    navigate('list');
}

init();

window.exportData = () => {
    console.log('💾 Exportando datos manualmente...');
    DataLoader.exportToFiles();
};
