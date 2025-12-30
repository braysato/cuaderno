export function Reference() {
    const container = document.createElement('div');
    container.className = 'reference-container';
    container.innerHTML = /* html */ `
        <div class="reference">
            <h2>Referencias</h2>
        </div>
    `;
    return container;
}
