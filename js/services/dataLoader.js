import { dbService } from './indexedDB.js';

export class DataLoader {
    static async loadFromFiles() {
        try {
            const booklistResponse = await fetch('data/booklist.json');
            if (!booklistResponse.ok) {
                console.log('No se encontró booklist.json');
                return false;
            }
            
            const booklist = await booklistResponse.json();
            console.log(`📚 Cargando ${booklist.length} cuadernos desde archivos...`);
            
            for (const bookMeta of booklist) {
                const bookResponse = await fetch(`data/${bookMeta.filename}`);
                if (bookResponse.ok) {
                    const bookData = await bookResponse.json();
                    
                    const notebook = {
                        id: bookData.id,
                        title: bookData.title,
                        created: bookData.created,
                        updated: bookData.updated,
                        pageIds: bookData.pages.map(p => p.id)
                    };
                    
                    await dbService.add('notebooks', notebook);
                    
                    for (const page of bookData.pages) {
                        const pageData = {
                            id: page.id,
                            notebookId: bookData.id,
                            title: page.title,
                            html: page.html,
                            plainText: page.plainText,
                            created: page.created,
                            updated: page.updated
                        };
                        await dbService.add('pages', pageData);
                    }
                    
                    console.log(`✅ Cargado: ${bookData.title} (${bookData.pages.length} páginas)`);
                }
            }
            
            return true;
        } catch (error) {
            console.error('Error cargando datos desde archivos:', error);
            return false;
        }
    }
    
    static async exportToFiles() {
        try {
            const notebooks = await dbService.getAll('notebooks');
            const booklist = [];
            
            for (const notebook of notebooks) {
                const bookMeta = {
                    id: notebook.id,
                    title: notebook.title,
                    filename: `${notebook.id}.json`,
                    created: notebook.created,
                    updated: notebook.updated
                };
                booklist.push(bookMeta);
                
                const pages = [];
                for (const pageId of notebook.pageIds) {
                    const page = await dbService.get('pages', pageId);
                    if (page) {
                        pages.push({
                            id: page.id,
                            title: page.title || 'Sin título',
                            html: page.html,
                            plainText: page.plainText || '',
                            created: page.created,
                            updated: page.updated,
                            images: []
                        });
                    }
                }
                
                const bookData = {
                    id: notebook.id,
                    title: notebook.title,
                    created: notebook.created,
                    updated: notebook.updated,
                    pages: pages
                };
                
                DataLoader.downloadJSON(bookData, `${notebook.id}.json`);
            }
            
            DataLoader.downloadJSON(booklist, 'booklist.json');
            
            console.log(`✅ Exportados ${notebooks.length} cuadernos`);
            return true;
        } catch (error) {
            console.error('Error exportando datos:', error);
            return false;
        }
    }
    
    static downloadJSON(data, filename) {
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
}
