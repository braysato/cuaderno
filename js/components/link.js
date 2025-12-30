export function Link() {
    const container = document.createElement('div');
    container.className = 'link-container';
    container.innerHTML = /* html */ `
        <div class="link">
            <h2>Enlaces</h2>
        </div>
    `;
    return container;
}
