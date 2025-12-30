import { dbService } from './indexedDB.js';

export class BackupService {
    static async exportData() {
        try {
            const data = await dbService.exportToJSON();
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `cuaderno-backup-${new Date().getTime()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            console.log('✅ Backup exportado exitosamente');
        } catch (error) {
            console.error('❌ Error al exportar:', error);
        }
    }

    static async importData() {
        return new Promise((resolve, reject) => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            
            input.onchange = async (e) => {
                const file = e.target.files[0];
                if (!file) {
                    reject('No se seleccionó archivo');
                    return;
                }

                try {
                    const text = await file.text();
                    const jsonData = JSON.parse(text);
                    await dbService.importFromJSON(jsonData);
                    console.log('✅ Backup importado exitosamente');
                    resolve(jsonData);
                } catch (error) {
                    console.error('❌ Error al importar:', error);
                    reject(error);
                }
            };

            input.click();
        });
    }

    static setupAutoExport() {
        window.addEventListener('beforeunload', async (e) => {
            const data = await dbService.exportToJSON();
            localStorage.setItem('last-backup', JSON.stringify(data));
            console.log('💾 Auto-backup guardado en localStorage');
        });
    }

    static async loadAutoBackup() {
        const backup = localStorage.getItem('last-backup');
        if (backup) {
            try {
                const jsonData = JSON.parse(backup);
                const notebooks = await dbService.getAll('notebooks');
                
                if (notebooks.length === 0) {
                    console.log('🔄 Cargando último backup...');
                    await dbService.importFromJSON(jsonData);
                    console.log('✅ Backup restaurado automáticamente');
                }
            } catch (error) {
                console.error('❌ Error al cargar backup automático:', error);
            }
        }
    }
}
