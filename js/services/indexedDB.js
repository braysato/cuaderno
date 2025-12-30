const DB_NAME = 'cuaderno-db';
const DB_VERSION = 1;

class IndexedDBService {
    constructor() {
        this.db = null;
    }

    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                if (!db.objectStoreNames.contains('notebooks')) {
                    db.createObjectStore('notebooks', { keyPath: 'id' });
                }

                if (!db.objectStoreNames.contains('pages')) {
                    db.createObjectStore('pages', { keyPath: 'id' });
                }

                if (!db.objectStoreNames.contains('images')) {
                    db.createObjectStore('images', { keyPath: 'id' });
                }
            };
        });
    }

    async add(storeName, data) {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.add(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async put(storeName, data) {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.put(data);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async get(storeName, id) {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.get(id);
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAll(storeName) {
        const transaction = this.db.transaction([storeName], 'readonly');
        const store = transaction.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async delete(storeName, id) {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.delete(id);
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async clear(storeName) {
        const transaction = this.db.transaction([storeName], 'readwrite');
        const store = transaction.objectStore(storeName);
        return new Promise((resolve, reject) => {
            const request = store.clear();
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async exportToJSON() {
        const notebooks = await this.getAll('notebooks');
        const pages = await this.getAll('pages');
        const images = await this.getAll('images');

        const imagesWithBase64 = await Promise.all(
            images.map(async (img) => {
                if (img.blob) {
                    const base64 = await this.blobToBase64(img.blob);
                    return { ...img, blob: base64 };
                }
                return img;
            })
        );

        return {
            version: '1.0',
            exportDate: new Date().toISOString(),
            data: {
                notebooks,
                pages,
                images: imagesWithBase64
            }
        };
    }

    async importFromJSON(jsonData) {
        const { notebooks, pages, images } = jsonData.data;

        await this.clear('notebooks');
        await this.clear('pages');
        await this.clear('images');

        for (const notebook of notebooks) {
            await this.put('notebooks', notebook);
        }

        for (const page of pages) {
            await this.put('pages', page);
        }

        for (const image of images) {
            if (typeof image.blob === 'string') {
                const blob = await this.base64ToBlob(image.blob);
                await this.put('images', { ...image, blob });
            } else {
                await this.put('images', image);
            }
        }
    }

    blobToBase64(blob) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
        });
    }

    async base64ToBlob(base64) {
        const response = await fetch(base64);
        return await response.blob();
    }
}

export const dbService = new IndexedDBService();
